# Hono SAM GitHub Profile Lab — 学习版需求

## 目标

构建一个可本地运行、可由 AWS SAM 部署的学习项目。学习者通过一次性提交自己的 GitHub fine-grained PAT，调用 GitHub API 获取账户资料，并使用 Drizzle ORM 保存、查询和删除资料。

## 功能范围

- `GET /`：展示中文学习页面、Token 表单、资料列表和技术名词解释。
- `GET /api/health`：返回运行模式，不访问数据库凭证。
- `GET /api/profiles`：查询已保存的 GitHub 资料。
- `POST /api/profiles/import`：校验输入、调用 GitHub `GET /user`、白名单映射字段并 upsert。
- `DELETE /api/profiles/:id`：按 UUID 删除一条资料。
- 本地默认使用内存仓库，重启后数据清空；AWS 使用私有 RDS PostgreSQL。
- GitHub PAT 只存在于单次请求内存，不入库、不进 URL、不回显、不记录日志。

## 非目标

- 不是多用户生产认证系统。
- 不保存 GitHub PAT，不读取私有仓库内容。
- 不在普通请求或 Lambda 冷启动时自动执行数据库 migration。
- 本轮不部署 AWS，不创建 NAT Gateway、RDS 或 IAM 角色。

## 验收标准

- [x] AC-001 首页能解释项目链路和所有核心技术名词。
- [x] AC-002 有效的模拟 GitHub 响应可以新增资料。
- [x] AC-003 同一 `github_user_id` 再次导入时更新原记录。
- [x] AC-004 无效请求返回 400；无效 Token 返回 401；限流返回 403。
- [x] AC-005 删除存在的 UUID 返回成功，删除不存在记录返回 404。
- [x] AC-006 自动化测试证明 Token 没有进入持久化模型。
- [x] AC-007 `npm run lint`、`npm run typecheck`、`npm test`、`npm run build` 通过。
- [x] AC-008 `sam validate --lint` 与 `sam build` 通过；真实 VPC/RDS/NAT 连通性仍需部署后手动验收。

## 当前验收边界

- 已完成：源代码、本地运行、Mock GitHub API、内存 CRUD、SAM 静态校验与构建、桌面/移动端页面验收。
- 未执行：真实 GitHub Token 请求、AWS 资源创建、RDS migration 实际执行、GitHub Actions 云端运行。
- 原因：本轮只创建学习项目，不接收真实密钥，也不主动产生 AWS 费用。
