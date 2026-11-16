import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { DepartureStep } from '../../src/features/journey/DepartureStep';

const card = {
  route: 'Shanghai → Frankfurt', departureDate: '2027-02-18', unresolvedCount: 2,
  originalDocuments: ['健康证明'], lastSyncedAt: '2026-09-08T04:00:00.000Z', sourceIds: ['ec-pet-entry'],
};

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('does not promise offline reopening without service worker and cache support', () => {
  vi.stubGlobal('navigator', { onLine: true });
  render(<DepartureStep card={card} sourceRecords={[]} />);
  expect(screen.getByRole('status')).toHaveTextContent('当前浏览器不支持离线页面');
  expect(screen.getByText('Shanghai → Frankfurt')).toBeInTheDocument();
});

it('waits for an active controller and cached shell, then reacts to connection events', async () => {
  const worker = new EventTarget();
  Object.assign(worker, { controller: null, ready: Promise.resolve({ active: { state: 'activated' } }) });
  vi.stubGlobal('navigator', { onLine: true, serviceWorker: worker });
  let cached = false;
  vi.stubGlobal('caches', { match: async () => cached ? new Response('shell') : undefined });
  render(<DepartureStep card={card} sourceRecords={[]} />);
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('离线页面尚未就绪'));
  await act(async () => {
    Object.assign(worker, { controller: { state: 'activated' } });
    worker.dispatchEvent(new Event('controllerchange'));
  });
  expect(screen.getByRole('status')).toHaveTextContent('离线页面尚未就绪');
  await act(async () => {
    cached = true;
    worker.dispatchEvent(new Event('controllerchange'));
  });
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('可离线查看'));
  act(() => { Object.assign(navigator, { onLine: false }); window.dispatchEvent(new Event('offline')); });
  expect(screen.getByRole('status')).toHaveTextContent('当前离线，正在显示最后同步的出发卡');
  expect(screen.getByText('Shanghai → Frankfurt')).toBeInTheDocument();
  act(() => { Object.assign(navigator, { onLine: true }); window.dispatchEvent(new Event('online')); });
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('可离线查看'));
});

it('keeps the card readable when cache access fails', async () => {
  const worker = new EventTarget();
  Object.assign(worker, { controller: { state: 'activated' }, ready: Promise.resolve({ active: { state: 'activated' } }) });
  vi.stubGlobal('navigator', { onLine: true, serviceWorker: worker });
  vi.stubGlobal('caches', { match: async () => { throw new Error('Cache blocked'); } });
  render(<DepartureStep card={card} sourceRecords={[]} />);
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('离线页面尚未就绪'));
  expect(screen.getByText('Shanghai → Frankfurt')).toBeInTheDocument();
});
