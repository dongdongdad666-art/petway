import type { ReactNode } from 'react';
import type { EligibilityStatus } from '../domain/types';

const statusDetails: Record<EligibilityStatus, { label: string; mark: string }> = {
  eligible: { label: '初步符合', mark: '✓' },
  'missing-info': { label: '需要补充信息', mark: '+' },
  'human-review': { label: '需要人工确认', mark: '!' },
  ineligible: { label: '当前不符合', mark: '×' },
};

interface StatusMessageProps {
  status: EligibilityStatus;
  children: ReactNode;
}

export function StatusMessage({ status, children }: StatusMessageProps) {
  const detail = statusDetails[status];

  return (
    <section className="status-message motion-signal" data-status={status} aria-label={detail.label}>
      <span className="status-message__mark" aria-hidden="true">{detail.mark}</span>
      <div>
        <p className="status-message__label">{detail.label}</p>
        <p className="status-message__body">{children}</p>
      </div>
    </section>
  );
}
