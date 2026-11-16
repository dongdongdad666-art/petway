import { useEffect, useState } from 'react';
import { SourceStamp } from '../../components/SourceStamp';
import type { DepartureCard, SourceRecord } from '../../domain/types';

export const DEPARTURE_CARD_STORAGE_KEY = 'petway-departure-card-v1';

const departureKeys = [
  'departureDate',
  'lastSyncedAt',
  'originalDocuments',
  'route',
  'sourceIds',
  'unresolvedCount',
] as const;

const nonemptyString = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const validDate = (value: unknown): value is string => typeof value === 'string'
  && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const validTimestamp = (value: unknown): value is string => typeof value === 'string'
  && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value)
  && Number.isFinite(Date.parse(value))
  && new Date(value).toISOString() === (value.includes('.') ? value : value.replace('Z', '.000Z'));

export function readDepartureCard(): DepartureCard | null {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(DEPARTURE_CARD_STORAGE_KEY) ?? 'null');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const record = value as Record<string, unknown>;
    if (Object.keys(record).sort().join('|') !== [...departureKeys].sort().join('|')) return null;
    if (
      !nonemptyString(record.route)
      || !validDate(record.departureDate)
      || !Number.isInteger(record.unresolvedCount) || (record.unresolvedCount as number) < 0
      || !validTimestamp(record.lastSyncedAt)
      || !Array.isArray(record.originalDocuments)
      || record.originalDocuments.length === 0 || !record.originalDocuments.every(nonemptyString)
      || !Array.isArray(record.sourceIds)
      || record.sourceIds.length === 0 || !record.sourceIds.every(nonemptyString)
    ) return null;
    return record as unknown as DepartureCard;
  } catch {
    return null;
  }
}

interface DepartureStepProps {
  card: DepartureCard;
  sourceRecords: readonly SourceRecord[];
  onEdit?: () => void;
}

export function DepartureStep({ card, sourceRecords, onEdit }: DepartureStepProps) {
  const [online, setOnline] = useState(navigator.onLine);
  const [offlineReady, setOfflineReady] = useState(false);
  const offlineSupported = 'serviceWorker' in navigator && 'caches' in globalThis;

  useEffect(() => {
    let mounted = true;
    const checkCache = async () => {
      try {
        const cached = offlineSupported && navigator.serviceWorker.controller?.state === 'activated'
          && await caches.match('/index.html', { ignoreSearch: true });
        if (mounted) setOfflineReady(Boolean(cached));
      } catch {
        if (mounted) setOfflineReady(false);
      }
    };
    const updateConnection = () => { setOnline(navigator.onLine); void checkCache(); };
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    if (offlineSupported) {
      navigator.serviceWorker.addEventListener('controllerchange', checkCache);
      void navigator.serviceWorker.ready.then(checkCache).catch(() => { if (mounted) setOfflineReady(false); });
    }
    void checkCache();
    return () => {
      mounted = false;
      window.removeEventListener('online', updateConnection);
      window.removeEventListener('offline', updateConnection);
      if (offlineSupported) navigator.serviceWorker.removeEventListener('controllerchange', checkCache);
    };
  }, [offlineSupported]);

  return (
    <section className="journey-step departure-step" id="departure-card" tabIndex={-1} aria-labelledby="departure-title">
      <header className="journey-step__header departure-step__header">
        <p className="journey-step__kicker">随身查看</p>
        <h1 id="departure-title">离线出发卡</h1>
        <p>保留最必要的行程与原件提醒。出发前请确认下方的离线可用状态。</p>
      </header>

      <p className="offline-state" role="status">
        {!online ? '当前离线，正在显示最后同步的出发卡。'
          : !offlineSupported ? '此卡已保存在本设备，但当前浏览器不支持离线页面。请在联网时查看。'
            : offlineReady ? '此卡已保存在本设备，可离线查看。'
              : '此卡已保存在本设备，离线页面尚未就绪。请保持联网，稍后再试。'}
      </p>

      <div className="departure-card">
        <div className="departure-card__route">
          <p>路线</p>
          <strong>{card.route}</strong>
          <time dateTime={card.departureDate}>{card.departureDate}</time>
        </div>

        <section aria-labelledby="arrival-action-title">
          <h2 id="arrival-action-title">到达建议</h2>
          <p>建议提前到达，并在柜台预留材料核验时间。</p>
        </section>

        <section aria-labelledby="originals-title">
          <h2 id="originals-title">随身原件</h2>
          <ul>{card.originalDocuments.map((document) => <li key={document}>{document}</li>)}</ul>
        </section>

        <div className="departure-card__summary" aria-label="未解决事项">
          <span>未解决事项</span>
          <strong>{card.unresolvedCount} 项</strong>
        </div>

        <p className="departure-card__sync">最后同步 <time dateTime={card.lastSyncedAt}>{card.lastSyncedAt}</time></p>
      </div>

      <section className="departure-sources" aria-labelledby="departure-sources-title">
        <h2 id="departure-sources-title">出发前核对来源</h2>
        {sourceRecords.map((source) => (
          <SourceStamp
            key={source.id}
            source={source}
            effectiveLabel="规则记录生效日期：2026-09-07；页面未列截止日期"
            appliesTo="当前演示路线的客舱宠物运输准备，仍需在出发前向发布机构确认"
          />
        ))}
      </section>

      <p className="document-disclaimer" role="note">该结果仅用于准备辅助，不代表官方审核或承运批准；出发时仍需携带有效原件。</p>
      {onEdit && <div>
        <p>修改后需重新检查并保存。新卡保存成功前，本设备保留当前出发卡。</p>
        <button className="button button--secondary" type="button" onClick={onEdit}>修改旅行资料</button>
      </div>}
    </section>
  );
}
