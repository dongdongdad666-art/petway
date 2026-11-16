import { SourceStamp } from '../../components/SourceStamp';
import { StatusMessage } from '../../components/StatusMessage';
import type { EligibilityResult, SourceRecord } from '../../domain/types';

interface EligibilityStepProps {
  result: EligibilityResult;
  sourceRecords: SourceRecord[];
  carrier: string;
  demoLoaded: boolean;
  onUseDemo: () => void;
  onRecheck: () => void;
  onEdit: () => void;
  onBuildTimeline: () => void;
}

const statusSummary = {
  eligible: '已按当前演示中的已审核公开规则完成初步检查。出发前仍需向航司确认。',
  'missing-info': '目前无法形成完整结论。补充缺少的信息后，请重新检查。',
  'human-review': '当前来源不能支持自动结论。请联系航司或主管机构确认。',
  ineligible: '当前客舱条件不符合；可查看货舱运输、调整行程或联系航司确认。',
} as const;

export function EligibilityStep({ result, sourceRecords, carrier, demoLoaded, onUseDemo, onRecheck, onEdit, onBuildTimeline }: EligibilityStepProps) {
  return (
    <section className="journey-step" id="eligibility" tabIndex={-1} aria-labelledby="eligibility-title">
      <header className="journey-step__header">
        <p className="journey-step__kicker">匹配资格</p>
        <h1 id="eligibility-title">查看初步旅行条件</h1>
        <p>这是基于公开来源的准备提示，不是航司批准或兽医建议。</p>
      </header>

      <StatusMessage status={result.status}>{statusSummary[result.status]}</StatusMessage>

      {result.issues.length > 0 && (
        <div className="eligibility-issues" aria-labelledby="issue-title">
          <h2 id="issue-title">需要处理</h2>
          <ul>{result.issues.map((issue) => <li key={issue.code}>{issue.message}</li>)}</ul>
        </div>
      )}

      {demoLoaded && <p className="change-notice" role="status">已载入米粒完整演示资料。结论尚未更新，请选择重新检查。</p>}

      <div className="button-row">
        {result.status === 'missing-info' && <button className="button button--secondary" type="button" onClick={onUseDemo}>使用米粒完整演示资料</button>}
        <button className="button button--primary motion-confirm" type="button" onClick={onRecheck}>重新检查</button>
        <button className="button button--tertiary" type="button" onClick={onEdit}>修改旅行资料</button>
        {result.status === 'eligible' && <button className="button button--secondary" type="button" onClick={onBuildTimeline}>生成准备时间线</button>}
      </div>

      <section className="evidence" aria-labelledby="evidence-title">
        <h2 id="evidence-title">判断依据</h2>
        {sourceRecords.length > 0
          ? <p>来源记录于 2026-09-07 检索。政策可能更新，请在出发前再次核对。</p>
          : <p>当前没有适用于当前选择的已审核政策来源，因此未显示来源记录。请联系 {carrier} 确认运输条件，或返回修改旅行资料。</p>}
        {sourceRecords.map((source) => (
          <SourceStamp
            key={source.id}
            source={source}
            effectiveLabel="规则记录生效日期：2026-09-07；页面未列截止日期"
            appliesTo="汉莎航空客舱携带猫或犬，宠物与运输包合计重量及运输包尺寸"
          />
        ))}
      </section>
    </section>
  );
}
