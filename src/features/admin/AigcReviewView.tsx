import { useState } from 'react';
import rubricCsv from '../../../visual-generation/evaluation-rubric.csv?raw';

interface RubricRow {
  assetId: string;
  identityPass: string;
  environmentPass: string;
  brandPass: string;
  factSeparationPass: string;
  riskPass: string;
  reviewer: string;
  reviewDate: string;
  notes: string;
}

function parseCsvLine(line: string) {
  const values: string[] = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') quoted = !quoted;
    else if (character === ',' && !quoted) {
      values.push(value);
      value = '';
    } else value += character;
  }
  values.push(value);
  return values;
}

const rubricRows: RubricRow[] = rubricCsv.trim().split(/\r?\n/).slice(1).map((line) => {
  const [assetId, identityPass, environmentPass, brandPass, factSeparationPass, riskPass, reviewer, reviewDate, notes] = parseCsvLine(line);
  return { assetId, identityPass, environmentPass, brandPass, factSeparationPass, riskPass, reviewer, reviewDate, notes };
});

const axisLabels: ReadonlyArray<[keyof Pick<RubricRow, 'identityPass' | 'environmentPass' | 'brandPass' | 'factSeparationPass' | 'riskPass'>, string]> = [
  ['identityPass', '身份一致'],
  ['environmentPass', '环境可信'],
  ['brandPass', '品牌一致'],
  ['factSeparationPass', '事实分离'],
  ['riskPass', '风险可控'],
];

export const aigcRejectedCount = rubricRows.filter((row) => axisLabels.some(([key]) => row[key] !== 'yes')).length;

export function AigcReviewView() {
  const [allowedIds, setAllowedIds] = useState<string[]>([]);

  return (
    <div className="admin-view">
      <header className="admin-view__heading">
        <div>
          <p className="admin-kicker">五轴门槛</p>
          <h2>AIGC 资产审核</h2>
        </div>
        <p>直接读取当前 evaluation-rubric.csv。五项全部为“是”才开放本地演示动作。</p>
      </header>

      <div className="admin-table-wrap" role="region" aria-label="AIGC 五轴审核横向滚动区域" tabIndex={0}>
        <table className="admin-table admin-table--rubric" aria-label="AIGC 五轴审核记录">
          <thead>
            <tr>
              <th scope="col">资产</th>
              {axisLabels.map(([, label]) => <th scope="col" key={label}>{label}</th>)}
              <th scope="col">审核人</th>
              <th scope="col">审核日期</th>
              <th scope="col">动作</th>
            </tr>
          </thead>
          <tbody>
            {rubricRows.map((row) => {
              const passes = axisLabels.every(([key]) => row[key] === 'yes');
              const allowed = allowedIds.includes(row.assetId);
              const explanationId = `rubric-gate-${row.assetId}`;
              return (
                <tr key={row.assetId}>
                  <td><strong>{row.assetId}</strong><small>{row.notes}</small></td>
                  {axisLabels.map(([key, label]) => (
                    <td key={key} data-axis={label}>
                      <span className="axis-result" data-pass={row[key]}><span aria-hidden="true" />{row[key] === 'yes' ? '是' : '否'}</span>
                    </td>
                  ))}
                  <td>{row.reviewer}</td>
                  <td className="numeric"><time dateTime={row.reviewDate}>{row.reviewDate}</time></td>
                  <td>
                    <button
                      aria-describedby={explanationId}
                      aria-label={`允许 ${row.assetId} 进入案例页`}
                      className="admin-row-action"
                      disabled={!passes || allowed}
                      onClick={() => setAllowedIds((current) => [...current, row.assetId])}
                      type="button"
                    >
                      {allowed ? '本地已允许' : '允许进入案例页'}
                    </button>
                    <small id={explanationId}>{passes ? '仅改变本页演示状态' : '五项全部为“是”后可操作'}</small>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <aside className="identity-drift-note" aria-label="保留的身份与行为淘汰证据">
        <strong>身份与行为漂移都会被淘汰</strong>
        <p>hotel-candidate-02 因白色前爪偏离身份锚点被淘汰；hotel-candidate-03 因重复机场的正面静卧动作，在跨场景复审后撤回。</p>
      </aside>
      <p className="admin-live" aria-live="polite">
        {allowedIds.length > 0 ? `${allowedIds.at(-1)} 已允许进入本地案例演示。此状态不会写入 CSV。` : '尚未执行本地允许动作。'}
      </p>
    </div>
  );
}
