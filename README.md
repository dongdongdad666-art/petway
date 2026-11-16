# PETWAY 同行计划

## EdgeOne Pages 迁移

当前发布目标为 `dongdongdad666-art/petway`，生产分支 `codex/edgeone-migration`。详见 [部署说明](docs/EDGEONE.md)。执行 `npm run build:edgeone`，输出 `dist`；无需环境变量或COS。源码按现有Vercel部署的文件散列核对，未混入本地未发布的页面改动。

PETWAY 是一个面向大型 OTA 业务语境的企业级 AIGC 作品集项目。它把跨境带宠出行中分散、会变化且需要人工负责的条件，整理为可追溯的旅客准备路径、运营治理工作区和宠物视角情境预演。

## 公网预览

[https://petway-portfolio.vercel.app](https://petway-portfolio.vercel.app)

2026-09-09 通过 Vercel Production 部署。当前使用 Vercel 默认域名，未绑定自定义域名。

## 项目真实性声明

这是基于公开政策页面与虚构演示资料构建的独立概念项目，不是客户委托，也未与汉莎航空、IATA、欧盟委员会、机场、酒店或其他机构合作。界面中的政策样例不是实时信息，不能替代承运方、主管机构或兽医的最终确认。没有虚构用户完成率、商业提升比例、专家认可或上线数据。

## 本地运行

需要 Node.js 24 或兼容版本。

```powershell
npm install
npm run dev
```

生产构建与本地预览：

```powershell
npm run build
npm run preview
```

## 路由

- `/case-study`：十章证据型案例、概念影片与证据附录；`/` 显示相同入口。
- `/prototype`：六步旅客准备流程。
- `/admin?view=policy`：政策版本审核。
- `/admin?view=aigc`：AIGC 五轴审核。
- `/admin?view=exceptions`：七类异常中的六条演示队列与处置证据栏。

## 面试演示场景

虚构旅客林然计划带猫米粒从 Shanghai 前往 Frankfurt，承运方为 Lufthansa，宠物与运输包合计 6.8 kg。

1. 在 `/prototype` 保持运输包尺寸缺失，选择“检查旅行条件”，观察系统如何停止结论。
2. 载入米粒完整演示资料并重新检查，查看规则、适用范围、检索日期和官方链接。
3. 依次进入准备时间线、感官预演、模拟材料预检和离线出发卡。
4. 把承运方改为 Other Air，验证无已审核规则覆盖时进入人工确认且不借用 Lufthansa 证据。
5. 在 `/admin?view=exceptions` 查看政策过期、规则冲突、低置信材料、重量不符、身份漂移与离线状态的责任分配。

所有旅客、宠物、证件和材料字段均为虚构夹具。不要在演示中输入真实个人信息。

## 更新政策来源

1. 在 `research/source-log.md` 登记官方主体、页面标题、URL、检索日期、适用范围和可见的生效信息。
2. 在 `research/rule-matrix.csv` 记录可定位到来源的条件，不从摘要或二手文章补写规则。
3. 同步更新 `src/data/sources.ts` 与 `src/data/policies.ts`。没有已审核覆盖、来源过期或规则冲突时必须返回人工确认。
4. 增补 `validation/scenario-cases.csv` 对应情形，并运行来源与场景验证。

```powershell
npm run validate:sources
npm run validate:scenarios
```

## 替换 AIGC 情境资产

1. 先读取 `visual-generation/character-bible.md`，以批准的米粒身份锚点和深青运输包作为参照。
2. 把候选原图保存到 `visual-generation`，并在 `prompt-log.csv` 登记模型、参照、任务 ID、路径与判断理由。
3. 在 `evaluation-rubric.csv` 完成身份一致、环境可信、品牌一致、事实分离、风险可控五轴检查。任一项为 `no` 都不能进入公开预演目录。
4. 被淘汰或撤回的输出保留到 `visual-generation/rejected` 并写入 `rejected-examples.md`，不能用覆盖文件的方式抹去失败记录。
5. 只有五轴全部通过后才替换 `public/media/generated` 中的对应资产。所有生成场景必须在界面和影片中显示“情境预演 · 非现场事实影像”。
6. 若影片引用资产，更新 `film/shot-list.csv`，重新导出并运行影片校验。

## 概念影片

Remotion 工程在 `film/remotion`。环境声床由本地确定性脚本生成；旁白作为烧录字幕和 VTT 字幕轨提供。

```powershell
npm run film:audio
npm run film:poster
npm run film:render
npm run validate:film
```

最终输出是 78 秒、1920 × 1080、24 fps 的 H.264 MP4。镜头来源与情境标签状态记录在 `film/shot-list.csv`。

## 验证

```powershell
npm run verify
npm run lint
npm run test:e2e
```

`verify` 会执行 3 条官方来源检查、20 条业务场景矩阵、影片格式与镜头台账验证、单元及组件测试和生产构建。E2E 另覆盖无障碍、键盘焦点、320/390/768/1440 px 响应式、六步流程、三个后台工作区与离线恢复。

## 已知限制

- 政策资料是 2026-09-07 检索的设计样例，没有实时抓取或自动发布能力。
- 自动资格匹配只覆盖演示中的 Lufthansa 猫犬客舱组合；其他承运方、动物类型和运输方式转人工确认。
- 材料预检读取虚构结构化字段，没有真实 OCR、上传、证件签发或医疗判断。
- 离线出发卡只写入浏览器本地的六项最少摘要，不包含跨设备同步、账号权限或生产级加密方案。
- AIGC 机场与酒店图是情境预演，不是现场照片、实时测量或机构认可素材。
- 可用性测试和兽医、旅行行业专家评审尚未执行；模板保持空白，不把自动化回归当作真实研究。
- 商业指标仅是拟议测量方向，尚无真实流量、成本、转化或咨询减少数据。
- 本仓库是部署候选，不包含公开托管地址；发布属于单独授权动作。
