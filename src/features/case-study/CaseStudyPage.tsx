import { useEffect } from 'react';
import { caseStudyChapters, conceptDisclosure, readingDepths } from '../../data/caseStudy';
import { EvidenceGallery } from './EvidenceGallery';
import './case-study.css';

export function CaseStudyPage() {
  useEffect(() => { document.title = 'PETWAY 同行计划 | 有证据的 AIGC 体验设计'; }, []);
  return (
    <div className="case-page">
      <a className="skip-link" href="#case-main">跳到主要内容</a>
      <header className="case-header"><a className="brand" href="/case-study">PETWAY <span>同行计划</span></a><nav aria-label="案例导航"><a href="#chapters">阅读案例</a><a href="/pawmemo">同行留念</a></nav></header>
      <main id="case-main" tabIndex={-1}>
        <p className="case-disclosure">{conceptDisclosure}</p>
        <section className="case-hero" aria-labelledby="case-title">
          <div className="case-hero-copy"><div><h1 id="case-title">先感知，再出发。</h1><p>将带宠出行的不确定，变成有依据的下一步。</p></div><div className="case-actions"><a className="case-primary" href="/prototype">打开完整原型</a><a href="#evidence">查看项目证据</a></div></div>
          <figure className="case-hero-media"><img src="/media/generated/millet-airport-preview.webp" width="1920" height="1080" fetchPriority="high" alt="批准的米粒机场候机预演：宠物高度视角，深青运输包与完整环纹尾巴" /><figcaption>情境预演 · 非现场事实影像</figcaption></figure>
        </section>

        <section className="case-summary" id="summary" aria-label="项目摘要" tabIndex={-1}>
          <nav className="reading-depths" aria-label="三种阅读深度">{readingDepths.map((depth) => <a href={depth.href} key={depth.href}><strong>{depth.label}</strong><span>{depth.description}</span></a>)}</nav>
          <div className="summary-story"><p className="case-lead">出行准备需要的，<br />是下一步行动的依据。</p><div><p>问题：旅行条件与来源分散，缺一项信息就可能改变准备路径。PETWAY 用规则解释连接材料时间线，以宠物高度的预演，把陌生场景转成准备动作。</p><p>个人职责：产品定义、公开资料梳理、视觉系统、AIGC 候选生成与审核、原型实现及案例表达。Codex 辅助代码与检查；无客户委托或团队成果冒领。</p><p>原型主链：建立条件 → 匹配资格 → 准备时间线 → 感官预演 → 材料预检 → 离线出发卡。</p></div></div>
        </section>

        <section className="case-film" id="film" aria-labelledby="film-title">
          <header><p>78 秒产品交互概念影片</p><h2 id="film-title">一条可以被操作、解释与恢复的准备路径</h2><span>8 个交互节点 · 24 fps · 烧录字幕</span></header>
          <div className="case-film-frame">
            <video aria-label="PETWAY 78 秒概念影片" aria-describedby="film-disclosure" controls preload="metadata" poster="/media/film/petway-poster.webp">
              <source src="/media/film/petway-concept.mp4" type="video/mp4" />
              <track kind="captions" srcLang="zh-CN" label="简体中文" src="/media/film/petway-concept.zh-CN.vtt" />
              你的浏览器不支持视频播放。可以下载 MP4 查看。
            </video>
          </div>
          <div className="case-film-notes"><p id="film-disclosure">影片中的鼠标、扫描、状态反馈与后台联动均对应原型业务行为。机场与酒店片段为 <strong>情境预演 · 非现场事实影像</strong>，不是现场记录；资格、政策与材料文字均由代码界面排版，不由图像模型生成。</p><div><a href="/media/film/petway-concept.mp4" download>下载 MP4</a><a href="/media/film/petway-concept.zh-CN.vtt" download>下载字幕</a></div></div>
        </section>

        <div className="case-body" id="chapters" tabIndex={-1}>
          <nav className="case-spine" aria-label="十章证据路线"><p>十章证据路线</p><ol>{caseStudyChapters.map((chapter, index) => <li key={chapter.id}><a href={`#chapter-${chapter.id}`}><span className="numeric">{String(index + 1).padStart(2, '0')}</span>{chapter.title}</a></li>)}</ol><a className="spine-evidence" href="#evidence">证据附录</a></nav>
          <div className="case-chapters">{caseStudyChapters.map((chapter) => <section className={`case-chapter chapter-${chapter.id}`} id={`chapter-${chapter.id}`} key={chapter.id} data-chapter={chapter.id} tabIndex={-1}>
            <header><h2>{chapter.title}</h2><p className="chapter-thesis" data-commercial-claim={chapter.id === 'business' ? true : undefined}>{chapter.summary}</p></header>
            {chapter.id === 'premise' && <div className="premise-body"><p>虚构旅客林然带猫米粒从上海前往法兰克福。输入的是一趟旅行，系统整理的是承运条件、材料任务和需要确认的事项。</p><p>我将“降低不确定”拆成可演示的设计决策：缺失字段不替用户猜，解释必须带来源，准备尚未完成时仍保留恢复路径。</p><p>独立完成的范围是概念设计与可运行演示。真实用户理解度、焦虑变化及商业价值均尚未验证。</p></div>}
            {chapter.id === 'complexity' && <dl className="complexity-map"><div><dt>机构不同</dt><dd>承运方、目的地机构与通用行业指导分别登记，不合并为一个“权威答案”。</dd></div><div><dt>条件不同</dt><dd>动物类型、运输方式与运输包条件需要同时匹配；汉莎规则只用于其适用范围。</dd></div><div><dt>时间不同</dt><dd>检索日不等于生效日，演示版本不等于当前政策。每项结论保留核验入口。</dd></div></dl>}
            {chapter.id === 'research' && <div className="boundary-layout"><div><h3>可追溯的起点</h3><p>先登记 IATA、欧盟委员会与汉莎的公开页面。只把能够定位来源的条件写入样例矩阵，来源不足时让用户回到官方确认。</p><p>目前仅覆盖一个汉莎客舱演示组合。官方来源只支持对应条件，不支持推断其他航司或酒店政策。</p></div><aside><h3>明确的边界</h3><p>没有购票支付、实时政策抓取、真实 OCR 或证件签发。材料预检读取虚构字段；规则、期限与异常由 TypeScript 确定性逻辑处理。</p></aside></div>}
            {chapter.id === 'system' && <div className="service-map"><div><strong>旅客</strong><p>提交条件，查看原因，补充缺失项。</p><span>条件与未解决事项 ↓</span></div><div><strong>平台运营</strong><p>审核来源版本、核对生成资产、分配异常。</p><span>来源与责任边界 ↓</span></div><div><strong>专业人员 / 承运方</strong><p>设计角色，尚未接入。接管个案并完成最终确认。</p></div><p className="service-return">确认结果应回到准备路径；当前后台只演示本地状态，不代表真实发布。</p></div>}
            {chapter.id === 'loop' && <div className="loop-route"><ol>{[['建立条件', '只问影响匹配的信息'], ['匹配资格', '缺失、冲突、过期都能停下'], ['准备时间线', '从任务回看依据'], ['感官预演', '从画面回到准备动作'], ['材料预检', '识别结果保留不确定性'], ['离线出发卡', '缓存最少必要摘要']].map(([title, body]) => <li key={title}><strong>{title}</strong><p>{body}</p></li>)}</ol><p>没有已审核来源覆盖的航司，进入人工确认。材料不清晰时需要重拍；断网后显示缓存状态与最后同步时间。</p></div>}
            {chapter.id === 'ai' && <div className="ai-contract"><div><h3>已实现：视觉候选与筛选</h3><p>输入角色母版、环境构图与禁止项；内置图像工具输出候选。逐张检查五轴，保留淘汰图，再把批准图接入预演。</p></div><div><h3>确定性：资格、期限、预检</h3><p>输入已审核规则与演示字段；输出条件状态与原因。模型不负责裁定资格，不补写政策，不生成证件。</p></div><div><h3>设计假设：AI 抽取与真实 OCR</h3><p>尚未接入。未来候选抽取必须附来源定位；字段置信度不足或存在冲突时交人复核，不能直接发布。</p></div></div>}
            {chapter.id === 'visual' && <div className="visual-system"><div className="visual-color" aria-label="Signal Calm 色彩角色"><span>Transit Teal<br />路线与主要动作</span><span>Night Ink<br />正文与信息</span><span>Warm Cream<br />阅读底色</span></div><p>延续 Signal Calm 的青绿、暖白与无衬线字体系。珊瑚与琥珀仅在产品中表达注意和待确认状态，状态同时有文字标签。</p><ol className="image-layers"><li><strong>真实层</strong> 核验来源、文字与条件。</li><li><strong>感知层</strong> 在界面中编写刺激提示，标明示意值。</li><li><strong>预演层</strong> 生成无文字场景，保留性质说明。</li></ol><p>身份母版从“描述一只猫”收紧为固定暖灰前爪与完整环纹尾巴；酒店白爪候选因此撤回。界面文字在代码中排版，不让模型生成导视与政策小字。</p></div>}
            {chapter.id === 'prototype' && <div className="prototype-preview"><a href="/media/case-study/eligibility-ui.png"><img src="/media/case-study/eligibility-ui.png" width="1440" height="1079" alt="真实生产原型资格结果截图，条件与来源一起展示" loading="lazy" /></a><div id="interview" tabIndex={-1}><h3>面试演示入口</h3><p>从缺失运输包尺寸开始，补全资料并推进六步。再修改承运航司，观察解释和证据如何变化。</p><a href="/prototype">演示六步准备流程</a><a href="/admin?view=exceptions">查看异常队列</a><a href="/admin?view=aigc">查看生成评测</a><p>全部为可操作的本地演示。后台审核不写入政策台账，不代表生产环境发布。</p></div></div>}
            {chapter.id === 'validation' && <div className="validation-layout"><div><h3>测试尚未执行</h3><p>用户任务测试与专家评审尚未开展，受访者与专家样本均为 0。这里没有虚构的完成率、引语或专家认可。</p><p>拟议测试：请有带宠旅行经历的人独立判断一条结论的适用范围、处理尺寸缺失，并在断网后找到未解决事项。记录理解错误与任务路径。</p></div><div><h3>已经发生的自动化回归</h3><p>Other Air 无规则却被判为 eligible；修复后进入 human-review。材料低置信与身份不符也不能变成“官方审核通过”。</p><p>这些记录证明指定场景的代码行为，不能代替用户可用性研究或政策专业评审。</p></div></div>}
            {chapter.id === 'business' && <div className="business-plan"><ol><li><strong>试点边界</strong><p>设计假设：选择一个承运场景，先接入规则解释、准备时间线与人工咨询。需获得数据使用与运营协作条件。</p></li><li><strong>先衡量理解</strong><p>拟议指标：找到正确官方信息所需时间、关键步骤遗漏率、规则与人工审核一致率。尚未采集，没有目标值或改善比例。</p></li><li><strong>再判断扩展</strong><p>设计假设：记录来源维护、人审与生成返工成本，再决定是否增加航线和内容触点。减少重复咨询与提升转化均尚未验证。</p></li></ol><p>下一阶段的投入应优先用于真实任务测试、专业政策复核和信息维护责任的建立。生成图数量本身不代表服务价值。</p></div>}
            <nav className="chapter-evidence" aria-label={`${chapter.title}的证据`}>{chapter.evidenceIds.map((id) => <a href={`#evidence-${id}`} key={id}>证据 / {id}</a>)}{chapter.sourceIds.map((id) => <a data-source-id={id} href="#evidence-sources" key={id}>来源 / {id}</a>)}{chapter.prototypeHref && <a href={chapter.prototypeHref}>进入对应产品界面</a>}</nav>
          </section>)}</div>
        </div>
        <aside className="case-keepsake" aria-labelledby="keepsake-title">
          <img src="/media/pawmemo/10.png" loading="lazy" alt="打开的 PAWMEMO 纪念盒，里面有爪印和相册" width="1920" height="1088" />
          <div>
            <small>衍生概念　 /　 PAWMEMO</small>
            <h2 id="keepsake-title">旅行结束了，留下什么？</h2>
            <p>出发卡上写着目的地。回家以后，你可能更想记得，它第一次在陌生房间里安心睡着的样子。</p>
            <a href="/pawmemo">打开同行纪念盒</a>
          </div>
        </aside>
        <EvidenceGallery />
      </main>
      <footer className="case-footer"><p>所有结论保留条件，所有预演保留边界。</p><a href="#case-main">返回项目开场</a><p>政策样例仅用于设计演示。实际旅行须以官方最新要求与专业判断为准，不构成官方批准、兽医建议或已签发文件。</p></footer>
    </div>
  );
}
