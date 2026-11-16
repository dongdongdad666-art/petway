# Task 5 自动化任务测试公开摘录

性质：来自既有 Task 5 report / Fix Round 1 的真实开发回归记录。本页是公开摘录，去除了本机路径、安装记录和其他操作细节，不是用户访谈或专家评审。

原记录：项目内 task-5-report.md，Fix Round 1: Unsupported carrier coverage。
对应修复：9267d92，fix: require review for unsupported carriers。

## 观察到的失败

输入 Other Air 后，没有已审核规则覆盖当前承运方，但系统仍返回 eligible；界面显示“初步符合”并附上不适用的 Lufthansa 来源。

组件与领域检查：

    npx vitest run tests/unit/eligibility.test.ts tests/component/journey-first-half.test.tsx

RED：2 failed, 12 passed。期望 human-review，实际 eligible。

浏览器检查：

    npm run test:e2e -- tests/e2e/journey-first-half.spec.ts --grep "unsupported carrier"

RED：桌面和移动 Chromium 共 2 项失败，因为“需要人工确认”没有出现。

## 修复

零条已审核适用规则产生 unsupported-coverage 异常，状态转为 human-review。来源区域只展示适用规则或问题实际引用的来源，没有覆盖时显示无适用来源，并建议联系所选承运方或修改资料。

## 当时的复测结果

- 组件与领域检查：2 files passed，14 tests passed。
- 全部当时的单元与组件检查：9 files passed，29 tests passed。
- 当时的旅客前半程浏览器检查：6 tests passed，覆盖桌面与移动 Chromium。

这些结果只证明指定代码版本的自动化场景行为，不能证明真实旅客任务完成率、最新政策准确性或商业收益。
