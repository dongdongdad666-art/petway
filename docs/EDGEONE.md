# EdgeOne Pages 部署

本仓库保留原 PETWAY Vercel 线上版本。页面使用本地演示数据和预先生成的媒体，未新增真实AI、OCR或政策接口。

| 配置项 | 填写 |
| --- | --- |
| GitHub仓库 | dongdongdad666-art/petway |
| 生产分支 | codex/edgeone-migration |
| 框架 | Other / 其他 |
| 根目录 | 留空 |
| 安装命令 | npm ci --no-audit --no-fund |
| 构建命令 | npm run build:edgeone |
| 输出目录 | dist |
| Node.js | 22.21.1 |
| 加速区域 | 全球（不含中国大陆） |
| 环境变量 | 无需设置 |

公开图片、约11MB概念影片、字幕及声床已包含在仓库中，无需额外配置COS。保留原有Vercel配置供历史检查，EdgeOne使用edgeone.json。

预览部署后检查：
1. 首页案例文章、图片、影片播放与MP4/字幕下载。
2. 直接打开 /prototype 和 /admin?view=policy，刷新不应404。
3. 使用虚构的「米粒完整演示资料」，完成六步旅客流程、生成离线出发卡。
4. 检查 /admin?view=aigc 与 /admin?view=exceptions。

正常后可绑定 petway.szydym.com，按Pages给出的CNAME和HTTPS步骤配置。域名验收后再更新IJane作品集链接。

开发验证：npm run verify；npm run lint；npm run test:e2e（需要Playwright浏览器）。云构建只执行build:edgeone，不重新生成影片。现有政策内容是历史演示样例，迁移不代表已核实最新出行政策。
