# 技术设计

## 调用链

```text
Browser
  -> API Gateway HTTP API
  -> Lambda / Hono
      -> RDS PostgreSQL (Drizzle)
      -> NAT Gateway -> api.github.com
```

API Gateway 是 AWS 托管入口，不在用户子网中。Lambda 通过两个私有子网连接 VPC；RDS 使用同两个私有子网组成 DB Subnet Group；GitHub 是公网服务，因此 Lambda 通过公有子网中的 NAT Gateway 出网。

## 分层

- `src/app.ts`：Hono 路由、校验和 HTTP 错误映射。
- `src/services/github.ts`：GitHub REST API 适配器，只返回白名单字段。
- `src/profiles/`：Repository 接口、内存实现、PostgreSQL 实现。
- `src/db/`：Drizzle schema、连接配置、migration SQL。
- `src/ui/page.ts`：服务端返回的完整 HTML 学习页面。
- `template.yaml`：Lambda、HTTP API、VPC、子网、NAT、RDS、Secrets Manager 权限。
- `infrastructure/github-oidc-role.yaml`：GitHub Actions OIDC 引导栈。

## 安全边界

- 输入通过 Zod 校验。
- Token 只传给 GitHub 客户端，不传给 Repository。
- 数据库只保存 GitHub 资料白名单字段。
- Lambda 运行角色、GitHub 部署角色、CloudFormation 执行角色分开。
- 学习版删除接口没有多用户权限模型，禁止直接作为公开生产服务。

## Migration

Drizzle schema 是类型来源；`drizzle/` 保存可审查 SQL。GitHub-hosted Runner 无法直连私有 RDS，因此部署后由 VPC 内的 Migration Lambda 执行幂等建表 SQL。
