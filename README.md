# Hono SAM GitHub Profile Lab

一个可以直接运行的中文学习项目：在 HTML 表单里输入你自己的 GitHub fine-grained PAT，Hono 调用 GitHub API 读取个人资料，Drizzle 负责保存、查询和删除，AWS SAM 定义 Lambda、RDS 与 VPC，GitHub Actions 使用 OIDC 自动部署。

> 当前状态：本地项目已创建并通过自动化校验，但没有部署到 AWS，也没有创建任何收费资源。

## 你会完成什么

- 一个由 Hono 同时提供 HTML 和 JSON API 的服务。
- 一个只在单次请求内使用 GitHub Token 的表单。
- 一套 Drizzle schema、PostgreSQL migration 和 Repository 分层。
- 一个包含 1 个公有子网、2 个私有子网、Lambda、RDS 和 NAT Gateway 的 SAM 模板。
- 一个不保存 AWS Access Key、通过 GitHub OIDC 获取短期凭证的部署工作流。

## 先在本地运行

环境要求：Node.js 22+、npm。SAM CLI 只在学习 AWS 部署阶段需要。

```bash
git clone https://github.com/Leon4868/hono-sam-github.git
cd hono-sam-github
npm install
npm run dev
```

打开 `http://localhost:3000`。本地默认使用内存仓库，所以不需要 PostgreSQL，也不会产生 AWS 费用；重启进程后资料会清空。

页面本身就是用户要求的 HTML 学习文档，包含：

- 可操作的 GitHub Token 表单和资料删除按钮；
- Browser、API Gateway、Lambda、RDS、NAT 与 GitHub 的边界图；
- 13 个技术名词的“是什么 / 在项目中做什么 / 能学到什么”；
- 建议学习顺序与 AWS 费用提醒。

### 关于 GitHub Token

只在你自己运行的本地页面或确认可信的 HTTPS 部署地址中输入 Token，不要在聊天、源码、`.env`、GitHub Secrets 或截图中发送真实值。

这个项目的 Token 流程是：

1. 浏览器通过 HTTPS JSON 请求体提交；
2. Hono 校验后只传给 GitHub `GET /user`；
3. GitHub 客户端只映射白名单资料字段；
4. Repository 类型没有 `token` 字段，因此不会保存它；
5. 页面在发出请求后立即清空输入框与变量。

这是个人学习 Demo。真正的多用户产品应使用 GitHub OAuth 或 GitHub App，不应让用户直接提交 PAT。

## API

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| `GET` | `/` | 返回完整 HTML 学习页面 |
| `GET` | `/api/health` | 检查服务与存储模式 |
| `GET` | `/api/profiles` | 查询最多 100 条已保存资料 |
| `POST` | `/api/profiles/import` | 调用 GitHub 并按 `github_user_id` 新增或更新 |
| `DELETE` | `/api/profiles/:id` | 按本项目 UUID 删除资料 |

导入请求只接受：

```json
{ "token": "只在你自己的页面输入，不要写进文件" }
```

## 核心技术名词

| 技术 | 能做什么 | 你能学到什么 |
| --- | --- | --- |
| Hono | 路由 HTML/JSON、校验输入、统一错误 | HTTP Request/Response 与中间件 |
| Lambda | 按请求执行 Hono handler | 无服务器运行时、冷启动、执行角色 |
| API Gateway | 提供公网 HTTPS 入口并转发给 Lambda | 公网入口与计算资源的区别 |
| Drizzle ORM | 类型安全地 upsert、查询和删除 PostgreSQL 数据 | TypeScript 类型如何对应表与 SQL |
| RDS PostgreSQL | 在私有子网持久保存资料 | 主键、唯一约束、索引、连接池 |
| VPC | 隔离 Lambda、RDS、子网、路由和安全组 | CIDR、路由边界与网络分区 |
| 公有/私有子网 | 决定资源是否具有直达互联网网关的路由 | “公有子网”与“公网 IP”不是同一概念 |
| NAT Gateway | 让私有 Lambda 主动访问 GitHub 公网 API | 出站访问、默认路由与持续费用 |
| AWS SAM | 用 YAML 定义并部署 Serverless 与相关资源 | 基础设施即代码、build/validate/deploy |
| Secrets Manager | 托管 RDS 自动生成的数据库密码 | 密钥不硬编码、运行时按权限读取 |
| IAM | 控制谁能扮演角色、能操作哪些资源 | 信任策略、权限策略、最小权限 |
| OIDC | 让 GitHub 身份换取 AWS 短期凭证 | `aud`、`sub`、临时凭证与分支限制 |
| GitHub Actions | 自动测试、构建、部署、迁移和冒烟测试 | CI/CD 的完整交付链路 |

## AWS 网络拓扑

```text
Browser
  │ HTTPS
  ▼
API Gateway HTTP API               AWS 托管入口，不在你的子网里
  │
  ▼
Lambda / Hono ───────────────▶ RDS PostgreSQL
  │  两个私有子网               两个私有子网组成 DB Subnet Group
  │
  ▼
Private Route Table → NAT Gateway → Internet Gateway → api.github.com
                       一个公有子网
```

安全组只允许：

- Lambda 向公网 `443` 出站，用于 GitHub API、Secrets Manager；
- Lambda 安全组向 RDS 安全组的 `5432` 出站；
- RDS `5432` 入站来源只能是 Lambda 安全组；
- RDS 不公开公网地址。

`template.yaml` 为学习和可清理性使用单 AZ RDS、20 GiB、无删除保护、删除栈时不保留快照。这不是生产配置。

## 本地 PostgreSQL 模式（可选）

准备一个你自己的本地 PostgreSQL，复制示例环境变量但不要提交真实连接信息：

```bash
cp .env.example .env
DATABASE_URL='postgresql://本地用户名:本地密码@localhost:5432/github_lab' npm run db:migrate
USE_IN_MEMORY_DB=false DATABASE_URL='postgresql://本地用户名:本地密码@localhost:5432/github_lab' npm run dev
```

Drizzle 的类型来源在 `src/db/schema.ts`，可审查 migration 在 `drizzle/0000_create_github_profiles.sql`。`drizzle/rollback/` 是会删除资料的手工回滚脚本，不应自动执行。

## 校验 SAM

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run sam:validate
npm run sam:build
```

本机没有 Docker 时仍可执行 `sam build`，但不能用 `sam local` 模拟完整 Lambda 容器；网络、RDS、Secrets Manager 和 NAT 连通性需要部署到你自己的 AWS 学习账户后验收。

## GitHub Actions + AWS OIDC

工作流在 `.github/workflows/deploy.yml`。它只申请：

```yaml
permissions:
  contents: read
  id-token: write
```

因此仓库中不需要保存长期 `AWS_ACCESS_KEY_ID` 或 `AWS_SECRET_ACCESS_KEY`。

### 1. 一次性准备 OIDC Provider

先用你自己的 AWS SSO/管理员会话确认账户身份：

```bash
aws sts get-caller-identity
```

如果账户尚未配置 GitHub OIDC Provider，可在 IAM 控制台创建 `https://token.actions.githubusercontent.com`，Audience 使用 `sts.amazonaws.com`。一个 AWS 账户通常只需一个 Provider，已有时直接复用其 ARN。

### 2. 部署最小化引导栈

把占位符替换为你自己的公开仓库信息和全局唯一 S3 名称；不要在命令中放任何密钥：

```bash
aws cloudformation deploy \
  --stack-name hono-github-lab-oidc \
  --template-file infrastructure/github-oidc-role.yaml \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides \
    GitHubOidcProviderArn='arn:aws:iam::AWS_ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com' \
    GitHubSubject='repo:OWNER/REPOSITORY:ref:refs/heads/main' \
    ArtifactBucketName='YOUR_GLOBALLY_UNIQUE_BUCKET_NAME'
```

这里把部署角色的 `sub` 精确限制到一个仓库的 `main` 分支。若工作流改用 GitHub Environment，`sub` 形式也会变化，必须同步修改信任策略。

### 3. 配置 GitHub Environment 变量

在仓库 `learning` Environment 中配置以下普通变量：

- `AWS_REGION`
- `AWS_DEPLOY_ROLE_ARN`
- `CLOUDFORMATION_EXECUTION_ROLE_ARN`
- `SAM_ARTIFACT_BUCKET`

这些值是区域、ARN 和桶名，不是长期访问密钥。工作流会依次执行测试、SAM 校验、部署、VPC 内 migration Lambda 和 `/api/health` 冒烟测试。

## 部署费用和清理

真正运行 `sam deploy` 会创建 RDS、NAT Gateway、弹性 IP、Secrets Manager Secret、Lambda、API Gateway 和日志资源。RDS 与 NAT Gateway 即使没有请求也可能持续收费；费用因 Region 和使用量而变，应在部署前查看当前 AWS 定价并设置预算告警。

学习结束后先删除应用栈：

```bash
aws cloudformation delete-stack --stack-name hono-github-lab
aws cloudformation wait stack-delete-complete --stack-name hono-github-lab
```

确认不再使用 OIDC 引导栈和 artifact bucket 后，再在 AWS 控制台清理它们。引导模板对 artifact bucket 使用 `Retain`，用于避免误删构建产物，因此删除引导栈不会自动删除该桶。

## 项目结构

```text
src/app.ts                              Hono API 与错误映射
src/ui/page.ts                          完整 HTML/CSS/JS 学习页面
src/services/github.ts                  GitHub REST API 白名单适配
src/profiles/                           内存与 PostgreSQL Repository
src/db/schema.ts                        Drizzle 表定义
src/migration-handler.ts                VPC 内幂等 migration Lambda
drizzle/                                上行 migration 与手工 rollback
template.yaml                           SAM、VPC、NAT、RDS、Lambda、API
infrastructure/github-oidc-role.yaml    GitHub OIDC 引导权限
.github/workflows/deploy.yml            校验、部署、迁移、冒烟测试
requirements.md                         需求与验收标准
design.md                               技术调用链与安全边界
```

## 建议学习顺序

1. 本地启动，访问 `/` 和 `/api/health`，理解路由。
2. 先读测试，再在自己的页面输入 PAT，观察成功、401 和 403。
3. 对照 `schema.ts`、Repository 和 migration，理解 upsert/delete。
4. 在纸上画出 SAM 的子网、路由、安全组与资源依赖。
5. 用 OIDC 引导栈配置 GitHub Actions，不配置长期 AWS Key。
6. 确认费用后短时部署，完成 smoke test，然后删除应用栈。
