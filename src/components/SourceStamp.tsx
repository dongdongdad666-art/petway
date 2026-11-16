import type { SourceRecord } from '../domain/types';

interface SourceStampProps {
  source: SourceRecord;
  effectiveLabel: string;
  appliesTo: string;
  accessibleLabel?: string;
}

export function SourceStamp({ source, effectiveLabel, appliesTo, accessibleLabel = '政策来源' }: SourceStampProps) {
  return (
    <aside className="source-stamp" aria-label={accessibleLabel}>
      <p>来源：{source.title}</p>
      <dl>
        <dt>发布机构</dt>
        <dd>{source.owner}</dd>
        <dt>来源网址</dt>
        <dd><a href={source.url} target="_blank" rel="noreferrer">{source.url}</a></dd>
        <dt>检索日期</dt>
        <dd><time dateTime={source.retrievedAt}>{source.retrievedAt}</time></dd>
        <dt>生效信息</dt>
        <dd>{effectiveLabel}</dd>
        <dt>适用范围</dt>
        <dd>{appliesTo}</dd>
      </dl>
    </aside>
  );
}
