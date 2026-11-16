import { useState } from 'react';
import { sources } from '../../data/sources';

interface ExceptionItem {
  id: string;
  title: string;
  context: string;
  sourceSnapshot: string;
  systemAction: string;
  owner: string;
  nextAction: string;
  sourceId?: string;
  effectiveLabel?: string;
  appliesTo?: string;
}

const exceptionItems: ExceptionItem[] = [
  {
    id: 'expired-policy',
    title: '政策来源已过期',
    context: 'Lufthansa 客舱重量规则的演示有效期止于 2026-09-06。当前日期为 2026-09-07。',
    sourceSnapshot: 'lh-cabin-weight，8 kg，reviewed，演示过期日 2026-09-06',
    systemAction: '停止自动结论并转入人工处理。',
    owner: '政策运营',
    nextAction: '重新核对官方页面，或把问题交给专业人员。',
    sourceId: 'lufthansa-cabin-pet',
    effectiveLabel: '演示有效期止于 2026-09-06',
    appliesTo: 'Lufthansa 猫犬客舱运输合计重量演示规则',
  },
  {
    id: 'rule-conflict',
    title: '规则互相冲突',
    context: '同一客舱合计重量条件同时出现 8 kg 与 7 kg 两个已审核演示值。',
    sourceSnapshot: 'lh-cabin-weight: 8 kg；lh-cabin-weight-conflict: 7 kg',
    systemAction: '不选择任一规则，不生成自动资格结论。',
    owner: '政策运营',
    nextAction: '核对官方来源并撤销冲突夹具。',
    sourceId: 'lufthansa-cabin-pet',
    effectiveLabel: '规则夹具日期 2026-09-07',
    appliesTo: 'Lufthansa 猫犬客舱运输合计重量演示规则',
  },
  {
    id: 'low-ocr-confidence',
    title: '材料识别置信度低',
    context: '米粒的虚构疫苗记录识别置信度为 62%。安全阈值为 75%。',
    sourceSnapshot: 'tests/fixtures/documents.ts，lowConfidenceRabiesDocument，confidence 0.62',
    systemAction: '标记“需要重新拍摄”，不形成文件批准。',
    owner: '材料复核员',
    nextAction: '请使用清晰、完整、无反光的演示图片重新检查。',
  },
  {
    id: 'cabin-weight-ineligible',
    title: '客舱合计重量不符合',
    context: '虚构档案的动物与运输包合计 8.1 kg，高于当前 8 kg 演示规则。',
    sourceSnapshot: 'cabinIneligible: 8.1 kg；lh-cabin-weight: 8 kg',
    systemAction: '标记“当前不符合”，不显示客舱批准。',
    owner: '出行条件复核员',
    nextAction: '联系承运方确认其他运输方式与最新限制。',
    sourceId: 'lufthansa-cabin-pet',
    effectiveLabel: '页面未提供单独生效日期',
    appliesTo: 'Lufthansa 猫犬客舱运输合计重量演示规则',
  },
  {
    id: 'rejected-generated-asset',
    title: '生成资产身份漂移',
    context: 'hotel-candidate-02 的白色前爪与机场身份锚点中的暖灰色前爪冲突。',
    sourceSnapshot: 'evaluation-rubric.csv，hotel-candidate-02，identity_pass=no',
    systemAction: '保留淘汰证据，并阻止资产进入案例页。',
    owner: 'AIGC 审核员',
    nextAction: '继续使用五项全部通过且行为与机场不同的 hotel-candidate-04。',
  },
  {
    id: 'offline-mode',
    title: '机场离线模式',
    context: '设备当前无法联网，只能读取最后一次成功保存的六字段离线出发卡。',
    sourceSnapshot: 'petway-departure-card-v1，本地缓存快照，不含材料图片与宠物姓名',
    systemAction: '保持出发卡可读，停止需要连接的更新动作。',
    owner: '现场支持',
    nextAction: '恢复网络后重新核对来源与未解决事项。',
  },
];

export function ExceptionQueueView() {
  const [selectedId, setSelectedId] = useState(exceptionItems[0].id);
  const [resolution, setResolution] = useState<string>();
  const selected = exceptionItems.find((item) => item.id === selectedId)!;
  const source = sources.find((record) => record.id === selected.sourceId);

  const selectItem = (id: string) => {
    setSelectedId(id);
    setResolution(undefined);
  };

  return (
    <div className="admin-view">
      <header className="admin-view__heading">
        <div>
          <p className="admin-kicker">需人工判断</p>
          <h2>异常处理队列</h2>
        </div>
        <p>选择一行时，右侧证据轨保留来源、系统动作、负责人和下一步。</p>
      </header>

      <div className="exception-workspace">
        <div className="admin-table-wrap exception-queue">
          <table className="admin-table" aria-label="异常处理队列">
            <thead>
              <tr>
                <th scope="col">异常</th>
                <th scope="col">系统动作</th>
                <th scope="col">负责人</th>
                <th scope="col">查看</th>
              </tr>
            </thead>
            <tbody>
              {exceptionItems.map((item) => (
                <tr data-selected={item.id === selectedId} key={item.id}>
                  <td><span className="admin-status admin-status--attention"><span aria-hidden="true" />{item.title}</span></td>
                  <td>{item.systemAction}</td>
                  <td>{item.owner}</td>
                  <td>
                    <button
                      aria-pressed={item.id === selectedId}
                      className="admin-row-action"
                      onClick={() => selectItem(item.id)}
                      type="button"
                    >
                      查看{item.title}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="evidence-rail" aria-label="异常证据与处置">
          <header>
            <p className="admin-kicker">已选择</p>
            <h3>{selected.title}</h3>
          </header>
          <dl>
            <div><dt>上下文</dt><dd>{selected.context}</dd></div>
            <div>
              <dt>来源快照</dt>
              <dd>{selected.sourceSnapshot}</dd>
            </div>
            {source && (
              <div className="evidence-source">
                <dt>政策依据</dt>
                <dd>
                  <strong>{source.owner}</strong>
                  <a href={source.url} target="_blank" rel="noreferrer">{source.url}</a>
                  <span>检索日期：<time dateTime={source.retrievedAt}>{source.retrievedAt}</time></span>
                  <span>生效信息：{selected.effectiveLabel}</span>
                  <span>适用范围：{selected.appliesTo}</span>
                </dd>
              </div>
            )}
            <div><dt>系统动作</dt><dd>{selected.systemAction}</dd></div>
            <div><dt>负责人</dt><dd>{selected.owner}</dd></div>
            <div><dt>下一步</dt><dd>{selected.nextAction}</dd></div>
          </dl>

          {selected.id === 'expired-policy' && (
            <div className="resolution-actions" aria-label="过期政策处理方式">
              <button className="button button--primary" onClick={() => setResolution('更新来源')} type="button">更新来源</button>
              <button className="button button--secondary" onClick={() => setResolution('转专业人员')} type="button">转专业人员</button>
            </div>
          )}
          <p className="admin-live" aria-live="polite">
            {resolution ? `已在本页选择“${resolution}”。尚未连接外部工单。` : '尚未选择下一步处理方式。'}
          </p>
        </aside>
      </div>
    </div>
  );
}
