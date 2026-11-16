import { routes } from '../app/routes';

export interface CaseStudyChapter {
  id: string;
  title: string;
  summary: string;
  evidenceIds: string[];
  sourceIds: string[];
  prototypeHref?: string;
}

export const conceptDisclosure = 'PETWAY 是基于公开政策信息构建的独立概念项目，未与文中航空公司、酒店或公共机构合作。';
export const caseStudyChapters: CaseStudyChapter[] = [
  { id: 'premise', title: '开场命题', summary: '如果出发前的不确定，可以被看见、被核对、被接管。', evidenceIds: ['scope'], sourceIds: [] },
  { id: 'complexity', title: '真实复杂性', summary: '一个“可以带上飞机吗”，背后是不同机构、条件和时间。', evidenceIds: ['sources', 'rules'], sourceIds: ['iata-2026-guidance', 'ec-pet-entry', 'lufthansa-cabin-pet'] },
  { id: 'research', title: '研究与边界', summary: '先收窄一个可追溯的样例，再讨论覆盖更多航线。', evidenceIds: ['scope', 'early'], sourceIds: [] },
  { id: 'system', title: '业务系统', summary: '旅客看到下一步，运营看到下一步由谁负责。', evidenceIds: ['admin'], sourceIds: [], prototypeHref: `${routes.admin}?view=policy` },
  { id: 'loop', title: '核心闭环', summary: '六步完成一次准备，异常随条件一起流动。', evidenceIds: ['product', 'failure'], sourceIds: [], prototypeHref: routes.prototype },
  { id: 'ai', title: 'AI 能力', summary: '让生成模型负责预演，让确定性规则负责判断。', evidenceIds: ['rubric', 'rejected'], sourceIds: [], prototypeHref: `${routes.admin}?view=aigc` },
  { id: 'visual', title: '视觉系统', summary: '安静的信号，既有宠物的视角，也有事实的边界。', evidenceIds: ['identity', 'rejected', 'product'], sourceIds: [] },
  { id: 'prototype', title: '可运行原型', summary: '打开界面，现场改变条件，观察系统如何回应。', evidenceIds: ['product', 'admin'], sourceIds: [], prototypeHref: routes.prototype },
  { id: 'validation', title: '验证与迭代', summary: '保留错误，才能说明下一版为什么值得相信。', evidenceIds: ['failure', 'early', 'rubric'], sourceIds: [] },
  { id: 'business', title: '商业落点', summary: '设计假设：把准备服务嵌入 OTA 行前流程，先验证理解，再谈转化。', evidenceIds: ['scope', 'failure'], sourceIds: [] },
];

export const evidenceRecords = [
  { id: 'scope', title: '项目范围与职责', provenance: '批准设计规格 §4、§13、§16；本地实现记录 Task 1 至 Task 8。' },
  { id: 'sources', title: '官方来源登记', provenance: 'research/source-log.md 与 src/data/sources.ts，检索记录 2026-09-07。' },
  { id: 'rules', title: '规则矩阵样例', provenance: 'research/rule-matrix.csv 与 src/data/policies.ts。仅为演示规则，不是实时承运结论。' },
  { id: 'early', title: '早期结构迭代', provenance: 'Git d106c7a，Task 1 原始 App.tsx。使用原组件重新渲染，非当时拍摄的截图。' },
  { id: 'admin', title: '治理工作台实录', provenance: 'Task 8 生产构建 /admin?view=exceptions，Playwright 截图，2026-09-08。' },
  { id: 'product', title: '旅客端实录', provenance: 'Task 8 后当前生产构建 /prototype，Playwright 截图，2026-09-08。演示资料，无真实个人信息。' },
  { id: 'failure', title: '未覆盖航司的真实回归', provenance: 'Task 5 report / Fix Round 1；修复提交 9267d92；自动化任务测试，非用户研究。' },
  { id: 'rubric', title: '五轴发布门槛', provenance: 'visual-generation/evaluation-rubric.csv，审核者 Codex visual review，2026-09-08。非专家评审。' },
  { id: 'rejected', title: '保留的淘汰输出', provenance: 'visual-generation/rejected 原文件，逐字节复制；原因来自 rejected-examples.md。' },
  { id: 'identity', title: '米粒身份母版', provenance: 'visual-generation/character-bible.md；以 airport-candidate-02 为批准身份锚点。' },
] as const;

export const readingDepths = [
  { label: '30-60 秒', description: '项目摘要', href: '#summary' },
  { label: '6-8 分钟', description: '十章案例', href: '#chapters' },
  { label: '15-25 分钟', description: '面试演示', href: '#interview' },
] as const;
