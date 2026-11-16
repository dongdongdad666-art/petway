import { SourceStamp } from '../../components/SourceStamp';
import { evidenceRecords } from '../../data/caseStudy';
import { policies } from '../../data/policies';
import { sources } from '../../data/sources';
import rubricCsv from '../../../visual-generation/evaluation-rubric.csv?raw';

export function EvidenceGallery() {
  const record = (id: string) => evidenceRecords.find((item) => item.id === id)!;
  return (
    <section className="case-evidence" id="evidence" aria-labelledby="evidence-title" tabIndex={-1}>
      <header><h3 id="evidence-title">查看项目证据</h3><p>每个判断都保留回去的路。展开记录，可核对原始来源与修改依据。</p></header>
      <div id="evidence-scope" className="evidence-entry" tabIndex={-1}>
        <h4>{record('scope').title}</h4>
        <p>独立概念探索。个人负责产品定义、规则与内容梳理、视觉系统、AIGC 提示与筛选、原型实现和案例表达；使用 Codex 辅助实现与自动化检查，使用 OpenAI 内置图像工具生成候选。</p>
        <p>本轮实现记录为 2026-09-07 至 2026-09-08。仅使用公开信息与虚构演示资料，无真实业务上线、合作接入或用户数据。</p>
        <small>{record('scope').provenance}</small>
      </div>
      <div id="evidence-sources" className="evidence-entry" tabIndex={-1}>
        <h4>{record('sources').title}</h4>
        <p>资料登记用于背景研究与样例设计。抓取、规则审核与生效日期是不同概念；这里保留登记日期，不宣称已经完成最新政策核验。</p>
        {sources.map((source, index) => <details key={source.id} data-source-id={source.id} open={index === 2}>
          <summary>{source.owner}<span>{source.id}</span></summary>
          <SourceStamp accessibleLabel={`${source.owner} 来源登记`} source={source} effectiveLabel="官方生效日期未在本次登记中单独确认" appliesTo={index === 0 ? '客舱宠物运输通用指导，作为研究背景' : index === 1 ? '非欧盟国家进入欧盟的犬、猫、雪貂；需逐案核实来源地与目的地条件' : '汉莎小型犬猫客舱运输公开说明；仍需航司最终确认'} />
        </details>)}
        <small>{record('sources').provenance}</small>
      </div>
      <div id="evidence-rules" className="evidence-entry" tabIndex={-1} data-source-id="lufthansa-cabin-pet">
        <h4>{record('rules').title}</h4>
        <p>把重量、长、宽、高拆成独立条件。任一字段缺失都应请求补充，来源未覆盖时交给人工确认。</p>
        <div className="case-table-wrap" role="region" aria-label="规则矩阵，可横向滚动" tabIndex={0}>
          <table><caption>Lufthansa 客舱犬猫演示规则</caption><thead><tr><th scope="col">规则 ID</th><th scope="col">条件</th><th scope="col">上限</th></tr></thead>
            <tbody>{policies.map((rule) => <tr key={rule.id}><th scope="row">{rule.id}</th><td>{rule.condition}</td><td>{rule.value} {rule.condition === 'max-weight-kg' ? 'kg' : 'cm'}</td></tr>)}</tbody>
          </table>
        </div>
        <SourceStamp source={sources[2]} effectiveLabel="官方生效日期未单独确认；矩阵 2026-09-07 是演示版本起点" appliesTo="汉莎犬猫客舱运输样例；运输包还须满足类型、动物活动空间与承运方确认等条件" />
        <a href="/media/case-study/rule-matrix.csv" download>下载原始规则矩阵</a>
      </div>
      <figure id="evidence-early" className="evidence-entry evidence-early" tabIndex={-1}>
        <figcaption><h4>早期低保真结构</h4><p>Task 1 只有品牌、命题与性质声明。随后增加带来源的判断和六步路线，解决“知道理念，但不知道下一步”的结构空缺。</p></figcaption>
        <img src="/media/case-study/early-structure.png" width="960" height="360" alt="Task 1 原始组件重新渲染：品牌、先感知再出发标题和独立概念说明" loading="lazy" />
        <small>{record('early').provenance} 这是结构比较，不是用户测试结论。</small>
      </figure>
      <div id="evidence-failure" className="evidence-entry evidence-failure" tabIndex={-1}>
        <h4>{record('failure').title}</h4>
        <p>Other Air 曾被错误显示为“初步符合”，还附上不适用的汉莎来源。Task 5 的自动化回归测试真实发现了这一问题。</p>
        <dl className="case-comparison"><div><dt>发现的错误</dt><dd>无匹配规则 → eligible</dd></div><div><dt>修复后的行为</dt><dd>无已审核覆盖 → human-review</dd></div></dl>
        <p>修复把“零条规则”设为明确异常，隐藏不适用来源，并提示联系所选承运方。自动化任务测试在桌面与移动浏览器验证恢复路径。</p>
        <small>{record('failure').provenance}</small><a href="/media/case-study/task-5-regression.md">阅读原始回归记录的公开摘录</a>
      </div>
      <div id="evidence-rejected" className="evidence-entry" tabIndex={-1}>
        <h4>{record('rejected').title}</h4>
        <p>以失败证明治理。以下两张只作为淘汰证据展示，未进入旅客端批准资产集。</p>
        <div className="rejected-pair">
          <figure data-rejected="true"><img src="/media/case-study/airport-rejected.png" width="1672" height="941" alt="已淘汰的机场候选：运输包门帘延伸到前景地面，猫有白色前爪" loading="lazy" /><figcaption><strong>已淘汰：airport-candidate-01</strong><span>情境预演 · 非现场事实影像</span><p>门帘伸到前景地面，裸露边缘形成潜在阻挡；白色前爪另与身份锚点冲突。未见文字幻觉。</p></figcaption></figure>
          <figure data-rejected="true"><img src="/media/case-study/hotel-rejected.webp" width="1920" height="1080" alt="已淘汰的酒店候选：白色前爪与机场批准身份锚点不同" loading="lazy" /><figcaption><strong>已淘汰：hotel-candidate-02</strong><span>情境预演 · 非现场事实影像</span><p>白色前爪与机场身份锚点的暖灰前爪不一致。曾批准，跨图复核后撤回，再以身份锚点编辑修正。</p></figcaption></figure>
        </div><small>{record('rejected').provenance}</small>
      </div>
      <div id="evidence-rubric" className="evidence-entry" tabIndex={-1}>
        <h4>{record('rubric').title}</h4><p>身份、环境、品牌、事实分离、风险五项全部通过才进入批准资产集。此表直接读取当前台账，失败项没有被平均分掩盖。</p>
        <div className="case-table-wrap" role="region" aria-label="五轴评测，可横向滚动" tabIndex={0}><table><caption>全部五张真实候选的最终记录</caption><thead><tr><th scope="col">候选 ID</th>{['身份', '环境', '品牌', '事实分离', '风险'].map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{rubricCsv.trim().split(/\r?\n/).slice(1).map((line) => { const [id, ...axes] = line.split(','); return <tr key={id}><th scope="row">{id}</th>{axes.slice(0, 5).map((axis, index) => <td key={index}>{axis === 'yes' ? '通过' : '未通过'}</td>)}</tr>; })}</tbody></table></div>
        <small>{record('rubric').provenance}</small><a href="/media/case-study/evaluation-rubric.csv" download>下载原始五轴评测表</a>
      </div>
      <div id="evidence-identity" className="evidence-entry" tabIndex={-1}><h4>{record('identity').title}</h4><p>暖灰前爪、白色下巴与胸前、额头 M 纹、琥珀绿眼、完整长环纹尾巴；运输包保持深青软质与珊瑚拉链。跨场景核对固定特征，再评估环境。</p><small>{record('identity').provenance}</small><a href="/media/case-study/character-bible.md">阅读身份母版与不可变特征</a></div>
      <figure id="evidence-product" className="evidence-entry evidence-product" tabIndex={-1}><figcaption><h4>{record('product').title}</h4><p>真实界面截图：情境预演 · 非现场事实影像。声光、人流都是编写的示意信息，不是现场测量。</p></figcaption><a href="/media/case-study/sensory-ui.png"><img src="/media/case-study/sensory-ui.png" width="1440" height="1788" loading="lazy" alt="真实生产原型中的感官预演界面，包含性质说明、机场预演、刺激提示和酒店抵达建议" /></a><small>{record('product').provenance}</small></figure>
      <figure id="evidence-admin" className="evidence-entry evidence-admin" tabIndex={-1}><figcaption><h4>{record('admin').title}</h4><p>真实异常队列截图。演示记录与本地操作范围均在界面中可见。</p></figcaption><a href="/media/case-study/admin-ui.png"><img src="/media/case-study/admin-ui.png" width="1440" height="1384" loading="lazy" alt="真实企业后台异常队列，左侧选择异常，右侧查看上下文与负责角色" /></a><small>{record('admin').provenance}</small></figure>
    </section>
  );
}
