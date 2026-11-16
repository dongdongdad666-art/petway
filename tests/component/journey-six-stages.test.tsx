import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { missingCarrierSize } from '../../src/data/scenarios';
import { DEPARTURE_CARD_STORAGE_KEY, readDepartureCard } from '../../src/features/journey/DepartureStep';
import { JourneyPage } from '../../src/features/journey/JourneyPage';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

async function reachDocuments() {
  const user = await reachTimeline();
  await user.click(screen.getByRole('button', { name: '进入感官预演' }));
  await user.click(screen.getByRole('button', { name: '检查演示材料' }));
  return user;
}

const savedCard = {
  route: 'Shanghai → Frankfurt', departureDate: '2027-02-18', unresolvedCount: 2,
  originalDocuments: ['健康证明'], lastSyncedAt: '2026-09-08T04:00:00.000Z', sourceIds: ['ec-pet-entry'],
};

async function reachTimeline() {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: '检查旅行条件' }));
  await user.click(screen.getByRole('button', { name: '使用米粒完整演示资料' }));
  await user.click(screen.getByRole('button', { name: '重新检查' }));
  await user.click(screen.getByRole('button', { name: '生成准备时间线' }));
  return user;
}

describe('six-stage preparation journey', () => {
  it('retains each selected document issue across back navigation without double counting', async () => {
    render(<JourneyPage initialProfile={missingCarrierSize} />);
    const user = await reachDocuments();
    await user.click(screen.getByRole('button', { name: /疫苗记录/ }));
    await user.click(screen.getByRole('button', { name: '返回感官预演' }));
    await user.click(screen.getByRole('button', { name: '检查演示材料' }));
    await user.click(screen.getByRole('button', { name: /疫苗记录/ }));
    await user.click(screen.getByRole('button', { name: /健康证明/ }));
    await user.click(screen.getByRole('button', { name: /芯片记录/ }));
    await user.click(screen.getByRole('button', { name: '生成离线出发卡' }));
    expect(screen.getByLabelText('未解决事项')).toHaveTextContent('2 项');
    expect(readDepartureCard()?.unresolvedCount).toBe(2);
  });

  it.each(['QuotaExceededError', 'SecurityError'])('keeps the document step and permits retry after %s', async (name) => {
    render(<JourneyPage initialProfile={missingCarrierSize} />);
    const user = await reachDocuments();
    await user.click(screen.getByRole('button', { name: /疫苗记录/ }));
    const storage = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Blocked', name); });
    await user.click(screen.getByRole('button', { name: '生成离线出发卡' }));
    expect(screen.getByRole('alert')).toHaveTextContent(name === 'QuotaExceededError' ? '存储空间不足' : '浏览器未能保存');
    expect(screen.getByText('需要重新拍摄')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '离线出发卡' })).not.toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
    storage.mockRestore();
    await user.click(screen.getByRole('button', { name: '重试保存出发卡' }));
    expect(screen.getByRole('heading', { name: '离线出发卡' })).toBeInTheDocument();
    expect(readDepartureCard()?.unresolvedCount).toBe(1);
  });

  it.each([
    { route: ' ' }, { departureDate: 'tomorrow' }, { departureDate: '2027-02-30' },
    { lastSyncedAt: 'yesterday' }, { lastSyncedAt: '2026-02-30T04:00:00.000Z' },
    { unresolvedCount: -1 }, { unresolvedCount: 1.5 }, { originalDocuments: [] },
    { originalDocuments: [' '] }, { sourceIds: [] }, { sourceIds: [''] },
  ])('rejects semantically invalid stored card %j', (invalid) => {
    window.localStorage.setItem(DEPARTURE_CARD_STORAGE_KEY, JSON.stringify({ ...savedCard, ...invalid }));
    render(<JourneyPage initialProfile={missingCarrierSize} />);
    expect(screen.getByRole('button', { name: '检查旅行条件' })).toBeInTheDocument();
    expect(readDepartureCard()).toBeNull();
  });

  it('keeps the saved card while restarting and replaces it only after a successful save', async () => {
    const original = JSON.stringify(savedCard);
    window.localStorage.setItem(DEPARTURE_CARD_STORAGE_KEY, original);
    render(<JourneyPage initialProfile={missingCarrierSize} />);
    await userEvent.click(screen.getByRole('button', { name: '修改旅行资料' }));
    expect(window.localStorage.getItem(DEPARTURE_CARD_STORAGE_KEY)).toBe(original);
    const user = await reachDocuments();
    const storage = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage unavailable'); });
    await user.click(screen.getByRole('button', { name: '生成离线出发卡' }));
    expect(window.localStorage.getItem(DEPARTURE_CARD_STORAGE_KEY)).toBe(original);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    storage.mockRestore();
    await user.click(screen.getByRole('button', { name: '重试保存出发卡' }));
    expect(readDepartureCard()?.unresolvedCount).toBe(0);
    expect(window.localStorage.length).toBe(1);
  });
  it('ignores malformed or expanded offline payloads', () => {
    window.localStorage.setItem(DEPARTURE_CARD_STORAGE_KEY, '{broken');
    expect(readDepartureCard()).toBeNull();

    window.localStorage.setItem(DEPARTURE_CARD_STORAGE_KEY, JSON.stringify({
      route: 'Shanghai → Frankfurt',
      departureDate: '2027-02-18',
      unresolvedCount: 0,
      originalDocuments: [],
      lastSyncedAt: '2026-09-08T04:00:00.000Z',
      sourceIds: [],
      petName: '米粒',
    }));
    expect(readDepartureCard()).toBeNull();
  });

  it('integrates the final stages while exposing only the mounted rail destination', async () => {
    render(<JourneyPage initialProfile={missingCarrierSize} />);
    const user = await reachTimeline();

    await user.click(screen.getByRole('button', { name: '进入感官预演' }));
    expect(screen.getByRole('heading', { name: '先从米粒的高度看一遍' })).toBeInTheDocument();
    expect(screen.queryByRole('listitem', { name: '感官预演，已完成' })).not.toBeInTheDocument();
    expect(document.querySelector('#sensory-preview')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '检查演示材料' }));
    expect(screen.getAllByText('虚构演示文件')).toHaveLength(3);
    expect(screen.getByRole('listitem', { name: '感官预演，已完成' })).toBeInTheDocument();

    const rail = screen.getByRole('navigation', { name: '出行准备进度' });
    expect(within(rail).getAllByRole('link')).toHaveLength(1);
    expect(within(rail).getByRole('link')).toHaveAttribute('href', '#document-precheck');
  });

  it('stores only the departure card and restores it on reload', async () => {
    const firstRender = render(<JourneyPage initialProfile={missingCarrierSize} />);
    const user = await reachTimeline();
    await user.click(screen.getByRole('button', { name: '进入感官预演' }));
    await user.click(screen.getByRole('button', { name: '检查演示材料' }));
    await user.click(screen.getByRole('button', { name: '生成离线出发卡' }));

    expect(screen.getByRole('heading', { name: '离线出发卡' })).toBeInTheDocument();
    expect(screen.getByText('Shanghai → Frankfurt')).toBeInTheDocument();
    expect(screen.getByText('建议提前到达，并在柜台预留材料核验时间。')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /lufthansa\.com/ })).toHaveAttribute('href', 'https://www.lufthansa.com/de/de/tiere-als-handgepaeck');

    const stored = JSON.parse(window.localStorage.getItem(DEPARTURE_CARD_STORAGE_KEY) ?? '{}');
    expect(window.localStorage.length).toBe(1);
    expect(Object.keys(stored).sort()).toEqual([
      'departureDate',
      'lastSyncedAt',
      'originalDocuments',
      'route',
      'sourceIds',
      'unresolvedCount',
    ]);
    expect(JSON.stringify(stored)).not.toContain('米粒');
    expect(JSON.stringify(stored)).not.toContain('confidence');

    firstRender.unmount();
    render(<JourneyPage initialProfile={missingCarrierSize} />);
    expect(screen.getByRole('heading', { name: '离线出发卡' })).toBeInTheDocument();
    expect(screen.getByText('Shanghai → Frankfurt')).toBeInTheDocument();
  });
});
