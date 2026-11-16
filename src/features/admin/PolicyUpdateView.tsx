import { SourceStamp } from '../../components/SourceStamp';
import { policies } from '../../data/policies';
import { sources } from '../../data/sources';

interface PolicyUpdateViewProps {
  approved: boolean;
  onApprove: () => void;
}

export function PolicyUpdateView({ approved, onApprove }: PolicyUpdateViewProps) {
  const policy = policies.find((rule) => rule.id === 'lh-cabin-weight')!;
  const source = sources.find((record) => record.id === policy.sourceId)!;

  return (
    <div className="admin-view">
      <header className="admin-view__heading">
        <div>
          <p className="admin-kicker">版本比较</p>
          <h2>政策更新中心</h2>
        </div>
        <p>先核对来源与受影响规则，再批准本页中的演示版本。</p>
      </header>

      <div className="policy-layout">
        <div>
          <div className="admin-table-wrap" role="region" aria-label="政策版本比较横向滚动区域" tabIndex={0}>
            <table className="admin-table" aria-label="政策版本比较">
              <thead>
                <tr>
                  <th scope="col">来源</th>
                  <th scope="col">上一版本</th>
                  <th scope="col">当前版本</th>
                  <th scope="col">检索日期</th>
                  <th scope="col">生效信息</th>
                  <th scope="col">受影响规则</th>
                  <th scope="col">状态</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>{policy.carrier}</strong><small>虚构比较记录</small></td>
                  <td className="numeric">7 kg（演示旧值）</td>
                  <td className="numeric">8 kg（当前规则夹具）</td>
                  <td className="numeric"><time dateTime={source.retrievedAt}>{source.retrievedAt}</time></td>
                  <td>页面未提供单独生效日期</td>
                  <td><code>{policy.id}</code></td>
                  <td><span className="admin-status"><span aria-hidden="true" />{approved ? '本地演示已批准' : '等待运营审核'}</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="admin-action-bar">
            <p>此动作不会写入来源登记、发布到平台或形成真实运营批准。</p>
            <button className="button button--primary" disabled={approved} onClick={onApprove} type="button">
              {approved ? '已批准此演示版本' : '批准此演示版本'}
            </button>
          </div>
          <p className="admin-live" role="status">
            {approved ? '已批准此演示版本，仅影响当前页面。刷新后会恢复等待状态。' : '等待运营审核。'}
          </p>
        </div>

        <SourceStamp
          appliesTo="Lufthansa 猫犬客舱运输合计重量演示规则"
          effectiveLabel="页面未提供单独生效日期"
          source={source}
        />
      </div>
    </div>
  );
}
