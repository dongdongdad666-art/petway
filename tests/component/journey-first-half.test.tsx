import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { milletReady, missingCarrierSize } from '../../src/data/scenarios';
import { JourneyPage } from '../../src/features/journey/JourneyPage';
import { TimelineStep } from '../../src/features/journey/TimelineStep';
import { sources } from '../../src/data/sources';
import { buildTimeline } from '../../src/domain/timeline';

afterEach(cleanup);

describe('traveler preparation flow', () => {
  it('renders the status carried by each timeline task', () => {
    const [firstTask, ...remainingTasks] = buildTimeline(milletReady);
    render(
      <TimelineStep
        profile={milletReady}
        tasks={[{ ...firstTask, status: 'complete' }, ...remainingTasks]}
        sourceRecords={sources}
        onBack={() => undefined}
      />,
    );

    const chipTask = screen.getByRole('listitem', { name: /核验芯片/ });
    expect(within(chipTask).getByText('已完成')).toBeInTheDocument();
  });

  it('keeps a partly entered carrier size and explains how to fix it', async () => {
    const user = userEvent.setup();
    render(<JourneyPage initialProfile={missingCarrierSize} />);

    await user.type(screen.getByLabelText('运输包长度（厘米）'), '50');
    await user.click(screen.getByRole('button', { name: '检查旅行条件' }));

    expect(screen.getByText('运输包尺寸还不完整。请填写长度、宽度和高度，或将 3 项全部留空。')).toBeInTheDocument();
    expect(screen.getByLabelText('运输包长度（厘米）')).toHaveValue(50);
    expect(screen.getByLabelText('运输包宽度（厘米）')).toHaveFocus();
    expect(screen.getByLabelText('运输包宽度（厘米）')).toHaveAttribute('aria-describedby', 'carrier-size-hint carrier-size-error');
    expect(screen.queryByText('需要补充信息')).not.toBeInTheDocument();
  });

  it('rechecks eligibility only after the traveler asks for a new decision', async () => {
    const user = userEvent.setup();
    render(<JourneyPage initialProfile={missingCarrierSize} />);

    await user.click(screen.getByRole('button', { name: '检查旅行条件' }));

    expect(screen.getByText('需要补充信息')).toBeInTheDocument();
    expect(screen.getByText(/运输包长、宽、高/)).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: '政策来源' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '使用米粒完整演示资料' }));
    expect(screen.getByText('需要补充信息')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '重新检查' }));
    expect(screen.getByText('初步符合')).toBeInTheDocument();
  });

  it('builds an explainable timeline and keeps policy applicability conditional', async () => {
    const user = userEvent.setup();
    render(<JourneyPage initialProfile={missingCarrierSize} />);

    await user.click(screen.getByRole('button', { name: '检查旅行条件' }));
    await user.click(screen.getByRole('button', { name: '使用米粒完整演示资料' }));
    await user.click(screen.getByRole('button', { name: '重新检查' }));
    await user.click(screen.getByRole('button', { name: '生成准备时间线' }));

    const chipTask = screen.getByRole('listitem', { name: /核验芯片/ });
    expect(within(chipTask).getByText('出发前 120 天')).toBeInTheDocument();
    expect(within(chipTask).getByText('为何需要')).toBeInTheDocument();
    expect(screen.getByText('整理原件文件')).toBeInTheDocument();

    await user.click(screen.getAllByText('为何需要')[1]);
    expect(screen.getByText(/抗体检测.*确认是否适用/)).toBeInTheDocument();
    expect(screen.queryByText('准备完成')).not.toBeInTheDocument();
  });

  it('requires review without unrelated evidence when the selected carrier is unsupported', async () => {
    const user = userEvent.setup();
    render(<JourneyPage initialProfile={milletReady} />);

    await user.clear(screen.getByLabelText('承运航司'));
    await user.type(screen.getByLabelText('承运航司'), 'Other Air');
    await user.click(screen.getByRole('button', { name: '检查旅行条件' }));

    expect(screen.getByText('需要人工确认')).toBeInTheDocument();
    expect(screen.queryByText('初步符合')).not.toBeInTheDocument();
    expect(screen.getByText('当前没有已审核规则覆盖 Other Air 的所选动物类型与运输方式。请联系 Other Air 确认运输条件。')).toBeInTheDocument();
    expect(screen.getByText(/没有适用于当前选择的已审核政策来源/)).toBeInTheDocument();
    expect(screen.queryByRole('complementary', { name: '政策来源' })).not.toBeInTheDocument();
    expect(screen.queryByText(/lufthansa\.com/)).not.toBeInTheDocument();
  });
});
