import { useState } from 'react';
import { evaluateDocument } from '../../domain/documents';
import type { DemoDocument, DocumentEvaluation, TravelProfile } from '../../domain/types';

interface DocumentsStepProps {
  currentProfile: TravelProfile;
  demoDocuments: readonly DemoDocument[];
  onBack?: () => void;
  onContinue?: () => void;
  onEvaluate?: (index: number, evaluation: DocumentEvaluation) => void;
  saveError?: string | null;
}

const kindLabel: Record<DemoDocument['kind'], string> = {
  microchip: '芯片记录',
  'rabies-vaccine': '疫苗记录',
  'health-certificate': '健康证明',
};

const statusLabel: Record<DocumentEvaluation['status'], string> = {
  recognized: '已识别',
  'needs-retake': '需要重新拍摄',
  'needs-review': '需要人工复核',
};

export function DocumentsStep({ currentProfile, demoDocuments, onBack, onContinue, onEvaluate, saveError }: DocumentsStepProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected = selectedIndex === null ? null : demoDocuments[selectedIndex];
  const evaluation = selected ? evaluateDocument(selected, currentProfile.petName) : null;

  return (
    <section className="journey-step documents-step" id="document-precheck" tabIndex={-1} aria-labelledby="documents-title">
      <header className="journey-step__header">
        <p className="journey-step__kicker">模拟材料预检</p>
        <h1 id="documents-title">用虚构文件检查准备状态</h1>
        <p>请选择演示文件查看识别结果。这里不接收真实材料或个人信息。</p>
      </header>

      <div className="document-picker" aria-label="虚构演示文件">
        {demoDocuments.map((document, index) => (
          <button
            className="document-picker__button"
            type="button"
            key={`${document.kind}-${index}`}
            aria-pressed={selectedIndex === index}
            onClick={() => {
              setSelectedIndex(index);
              onEvaluate?.(index, evaluateDocument(document, currentProfile.petName));
            }}
          >
            <span>{kindLabel[document.kind]}</span>
            <small>虚构演示文件</small>
          </button>
        ))}
      </div>

      {selected && evaluation && (
        <section className="document-result" aria-live="polite" aria-labelledby="document-result-title">
          <div className="document-result__heading">
            <div>
              <p>识别结果</p>
              <h2 id="document-result-title">{kindLabel[selected.kind]}</h2>
            </div>
            <strong data-document-status={evaluation.status}>{statusLabel[evaluation.status]}</strong>
          </div>
          <dl>
            <div><dt>宠物姓名</dt><dd>{selected.petName || '未识别'}</dd></div>
            {selected.microchipId && <div><dt>芯片编号</dt><dd>{selected.microchipId}</dd></div>}
            {selected.issuedAt && <div><dt>记录日期</dt><dd>{selected.issuedAt}</dd></div>}
            <div><dt>识别置信度</dt><dd>{Math.round(selected.confidence * 100)}%</dd></div>
          </dl>
          {evaluation.reasons.length > 0 && <ul>{evaluation.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>}
        </section>
      )}

      <p className="document-disclaimer" role="note">该结果仅用于准备辅助，不代表官方审核或承运批准；出发时仍需携带有效原件。</p>
      {saveError && <p className="document-disclaimer" role="alert" id="departure-save-error">{saveError}</p>}

      {(onBack || onContinue) && (
        <div className="button-row">
          {onBack && <button className="button button--tertiary" type="button" onClick={onBack}>返回感官预演</button>}
          {onContinue && <button className="button button--primary motion-confirm" type="button" aria-describedby={saveError ? 'departure-save-error' : undefined} onClick={onContinue}>{saveError ? '重试保存出发卡' : '生成离线出发卡'}</button>}
        </div>
      )}
    </section>
  );
}
