import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { AdminPage } from '../../src/features/admin/AdminPage';

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

describe('enterprise governance workspaces', () => {
  it('exposes exactly three workspaces and the complete policy review record', () => {
    render(<AdminPage initialView="policy" />);

    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: '政策更新' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'AIGC 审核' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '异常队列' })).toBeInTheDocument();
    const rejectedSummary = screen.getByText('AIGC 已淘汰').closest('div')!;
    expect(within(rejectedSummary).getByText('4')).toBeInTheDocument();
    const comparison = screen.getByRole('table', { name: '政策版本比较' });
    expect(within(comparison).getByText('Lufthansa')).toBeInTheDocument();
    expect(within(comparison).getByText('7 kg（演示旧值）')).toBeInTheDocument();
    expect(within(comparison).getByText('8 kg（当前规则夹具）')).toBeInTheDocument();
    expect(within(comparison).getByText('2026-09-07')).toBeInTheDocument();
    expect(within(comparison).getByText('页面未提供单独生效日期')).toBeInTheDocument();
    expect(within(comparison).getByText('lh-cabin-weight')).toBeInTheDocument();
    expect(within(comparison).getByText('等待运营审核')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /lufthansa\.com/ })).toHaveAttribute(
      'href',
      'https://www.lufthansa.com/de/de/tiere-als-handgepaeck',
    );
  });

  it('changes policy approval only in local demo state', async () => {
    const user = userEvent.setup();
    render(<AdminPage initialView="policy" />);
    const pendingSummary = screen.getByText('政策待审核').closest('div')!;

    expect(within(pendingSummary).getByText('1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '批准此演示版本' }));

    expect(screen.getByRole('status')).toHaveTextContent('已批准此演示版本，仅影响当前页面');
    expect(within(pendingSummary).getByText('0')).toBeInTheDocument();
    expect(screen.queryByText('已发布')).not.toBeInTheDocument();
  });

  it('derives the active workspace from browser traversal and normalizes invalid views', () => {
    window.history.replaceState({}, '', '/admin?view=aigc');
    render(<AdminPage initialView="aigc" />);

    act(() => {
      window.history.pushState({}, '', '/admin?view=not-a-workspace#admin-content');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(screen.getByRole('tab', { name: '政策更新' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('table', { name: '政策版本比较' })).toBeInTheDocument();
    expect(window.location.search).toBe('?view=policy');
    expect(window.location.hash).toBe('#admin-content');
  });

  it('moves tabs with arrows, Home and End while reflecting the active view in the URL', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/admin?view=policy');
    render(<AdminPage initialView="policy" />);
    const policy = screen.getByRole('tab', { name: '政策更新' });

    policy.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'AIGC 审核' })).toHaveFocus();
    expect(window.location.search).toBe('?view=aigc');

    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: '异常队列' })).toHaveFocus();
    expect(window.location.search).toBe('?view=exceptions');

    await user.keyboard('{Home}');
    expect(policy).toHaveFocus();
    expect(window.location.search).toBe('?view=policy');

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: '异常队列' })).toHaveFocus();
  });

  it('represents every current rubric row and gates local case-page admission on five yes values', async () => {
    const user = userEvent.setup();
    render(<AdminPage initialView="aigc" />);

    for (const heading of ['身份一致', '环境可信', '品牌一致', '事实分离', '风险可控']) {
      expect(screen.getByRole('columnheader', { name: heading })).toBeInTheDocument();
    }
    for (const id of [
      'airport-candidate-01',
      'hotel-candidate-01',
      'airport-candidate-02',
      'hotel-candidate-02',
      'hotel-candidate-03',
      'hotel-candidate-04',
    ]) {
      expect(screen.getByRole('row', { name: new RegExp(id) })).toBeInTheDocument();
    }

    expect(screen.getByText(/白色前爪.*身份锚点/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '允许 hotel-candidate-02 进入案例页' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '允许 hotel-candidate-03 进入案例页' })).toBeDisabled();
    const allowApproved = screen.getByRole('button', { name: '允许 airport-candidate-02 进入案例页' });
    expect(allowApproved).toBeEnabled();
    await user.click(allowApproved);
    expect(screen.getByText(/airport-candidate-02 已允许进入本地案例演示/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '允许 hotel-candidate-04 进入案例页' }));
    expect(screen.getByText(/hotel-candidate-04 已允许进入本地案例演示/)).toBeInTheDocument();
    const rubricRegion = screen.getByRole('region', { name: 'AIGC 五轴审核横向滚动区域' });
    rubricRegion.focus();
    expect(rubricRegion).toHaveFocus();
  });

  it('keeps six exception scenarios and changes the evidence rail with the selected row', async () => {
    const user = userEvent.setup();
    render(<AdminPage initialView="exceptions" />);

    const queue = screen.getByRole('table', { name: '异常处理队列' });
    expect(within(queue).getAllByRole('row')).toHaveLength(7);
    for (const scenario of ['政策来源已过期', '规则互相冲突', '材料识别置信度低', '客舱合计重量不符合', '生成资产身份漂移', '机场离线模式']) {
      expect(within(queue).getByText(scenario)).toBeInTheDocument();
    }

    await user.click(within(queue).getByRole('button', { name: '查看政策来源已过期' }));
    const detail = screen.getByRole('complementary', { name: '异常证据与处置' });
    expect(within(detail).getByText('政策来源已过期')).toBeInTheDocument();
    expect(within(detail).getByText('上下文')).toBeInTheDocument();
    expect(within(detail).getByText('来源快照')).toBeInTheDocument();
    expect(within(detail).getByText('系统动作')).toBeInTheDocument();
    expect(within(detail).getByText('负责人')).toBeInTheDocument();
    expect(within(detail).getByText('下一步')).toBeInTheDocument();
    expect(within(detail).getByRole('button', { name: '更新来源' })).toBeInTheDocument();
    expect(within(detail).getByRole('button', { name: '转专业人员' })).toBeInTheDocument();
    expect(screen.queryByText('忽略并通过')).not.toBeInTheDocument();

    await user.click(within(queue).getByRole('button', { name: '查看生成资产身份漂移' }));
    expect(within(detail).getByText('生成资产身份漂移')).toBeInTheDocument();
    expect(within(detail).getByText('AIGC 审核员')).toBeInTheDocument();
    expect(within(detail).getAllByText(/hotel-candidate-02/)).toHaveLength(2);
  });
});
