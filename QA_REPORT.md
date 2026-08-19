# QA 报告

验证日期：2026-08-19

## 自动化结果

| 项目 | 结果 |
| --- | --- |
| ESLint | 通过 |
| TypeScript `tsc --noEmit` | 通过 |
| Vitest | 2 个测试文件、5 个测试全部通过 |
| esbuild | App 与 Migration 两个入口构建通过 |
| `sam validate --lint` | 模板有效 |
| `sam build` | AppFunction 与 MigrationFunction 构建通过 |

## 功能覆盖

- 首页返回完整中文 HTML 学习页面。
- 健康检查返回 `memory` 存储模式。
- 模拟 GitHub 成功响应可以新增资料。
- 相同 `github_user_id` 再导入会更新原 UUID，不产生重复记录。
- 输入错误、401、403 均映射为对应 HTTP 状态。
- 删除存在记录成功；再次删除同 UUID 返回 404。
- 测试确认 Token 不出现在 API 响应和持久化对象中。

## 视觉验收

- 桌面端：主标题、工作台、13 张技术卡均可见；控制台无 warning/error。
- 390 × 844 移动端：无横向溢出，标题和提交按钮可见。

## 未覆盖的云端验收

- 未创建 AWS VPC、NAT Gateway、RDS、Lambda 或 IAM 角色。
- 未使用真实 GitHub PAT。
- 未执行真实 RDS 连接、migration Lambda 或 GitHub Actions 工作流。

以上项目只有在用户确认 AWS 账户、Region、费用和公开仓库信息后才能安全执行。
