type TechnologyCard = {
  category: '应用' | '数据' | '网络' | '安全' | '交付'
  name: string
  summary: string
  role: string
  learning: string
}

const technologies: TechnologyCard[] = [
  {
    category: '应用',
    name: 'Hono',
    summary: '轻量的 Web 框架，使用 Web 标准 Request/Response。',
    role: '负责页面路由、JSON API、输入校验和错误返回。',
    learning: '理解一次 HTTP 请求如何进入路由、执行业务并返回响应。',
  },
  {
    category: '应用',
    name: 'AWS Lambda',
    summary: '按请求运行代码的无服务器计算服务。',
    role: '运行 Hono handler，不需要自己维护一台长期在线服务器。',
    learning: '理解冷启动、执行角色、环境变量和按调用计费。',
  },
  {
    category: '应用',
    name: 'API Gateway',
    summary: 'AWS 托管的 HTTP 入口。',
    role: '接收浏览器 HTTPS 请求，再把事件转交给 Lambda。',
    learning: '区分公网入口和实际运行代码的计算资源。',
  },
  {
    category: '数据',
    name: 'Drizzle ORM',
    summary: 'TypeScript 类型安全的 SQL/ORM 工具。',
    role: '定义表结构，并完成 profile 的 upsert、查询和删除。',
    learning: '把 TypeScript 类型、SQL 表和参数化查询连接起来。',
  },
  {
    category: '数据',
    name: 'RDS PostgreSQL',
    summary: 'AWS 托管的关系型 PostgreSQL 数据库。',
    role: '在私有子网持久保存 GitHub 资料，数据库不直接暴露公网。',
    learning: '理解主键、唯一约束、索引、连接池和持久化。',
  },
  {
    category: '网络',
    name: 'VPC',
    summary: '你在 AWS 账户中的隔离虚拟网络。',
    role: '容纳 Lambda 网络接口、私有子网、路由和 RDS。',
    learning: '理解 CIDR、路由表、安全组和网络边界。',
  },
  {
    category: '网络',
    name: '公有 / 私有子网',
    summary: '是否具有直达 Internet Gateway 路由的网络分区。',
    role: '公有子网放 NAT；Lambda 与 RDS 使用两个私有子网。',
    learning: '明白“在公有子网”不等于 Lambda 自动拥有公网 IP。',
  },
  {
    category: '网络',
    name: 'NAT Gateway',
    summary: '让私有子网资源主动访问公网的托管出口。',
    role: '让 Lambda 调用 api.github.com，同时不接收入站公网连接。',
    learning: '理解出站流量、默认路由、单 AZ 风险和持续费用。',
  },
  {
    category: '交付',
    name: 'AWS SAM',
    summary: '基于 CloudFormation 的 Serverless 基础设施即代码工具。',
    role: '用 template.yaml 定义 Lambda、API、VPC、NAT 和 RDS。',
    learning: '通过 sam build / validate / deploy 管理整套云资源。',
  },
  {
    category: '安全',
    name: 'Secrets Manager',
    summary: '用于托管和轮换敏感配置的 AWS 服务。',
    role: '保存 RDS 自动生成的主密码，Lambda 运行时按权限读取。',
    learning: '理解为什么密钥不能硬编码或提交到 Git。',
  },
  {
    category: '安全',
    name: 'IAM',
    summary: 'AWS 的身份与权限控制系统。',
    role: '分别约束 Lambda 运行、GitHub 部署和 CloudFormation 创建资源。',
    learning: '区分信任策略、权限策略、角色和最小权限。',
  },
  {
    category: '安全',
    name: 'OIDC',
    summary: '在不同身份系统之间交换可验证身份声明的协议。',
    role: '让 GitHub Actions 换取短期 AWS 凭证，而不保存 Access Key。',
    learning: '理解 aud、sub、仓库/分支限制和临时凭证。',
  },
  {
    category: '交付',
    name: 'GitHub Actions',
    summary: '由仓库事件触发的自动化工作流。',
    role: '执行测试、SAM 校验、部署、migration 和 smoke test。',
    learning: '把代码检查、基础设施部署和验收串成 CI/CD。',
  },
]

function renderTechnologyCards(): string {
  return technologies
    .map(
      (item) => `
        <article class="term-card">
          <div class="term-card__head">
            <span class="category category--${item.category}">${item.category}</span>
            <h3>${item.name}</h3>
          </div>
          <dl>
            <div><dt>是什么</dt><dd>${item.summary}</dd></div>
            <div><dt>在本项目做什么</dt><dd>${item.role}</dd></div>
            <div><dt>你能学到什么</dt><dd>${item.learning}</dd></div>
          </dl>
        </article>`,
    )
    .join('')
}

export function renderPage(storageMode: 'memory' | 'postgres'): string {
  const storageLabel = storageMode === 'memory' ? '内存数据库 · 零成本' : 'RDS PostgreSQL'
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="通过 Hono、Drizzle、AWS SAM 和 GitHub Actions 学习完整 Serverless 项目。">
  <title>Hono SAM GitHub Profile Lab</title>
  <style>
    :root {
      color-scheme: light;
      --canvas: #f6f7fb;
      --surface: #ffffff;
      --text: #101828;
      --muted: #667085;
      --border: #dfe3eb;
      --primary: #5b5bd6;
      --primary-dark: #4747b8;
      --primary-soft: #eeeeff;
      --success: #087a4b;
      --success-soft: #e9f9f1;
      --warning: #9a5b00;
      --warning-soft: #fff5df;
      --danger: #c9364f;
      --danger-soft: #fff0f2;
      --shadow: 0 10px 30px rgba(16, 24, 40, .06);
      --radius: 14px;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      background: var(--canvas);
      color: var(--text);
      font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", sans-serif;
      line-height: 1.6;
    }
    button, input { font: inherit; }
    button, a { -webkit-tap-highlight-color: transparent; }
    a { color: var(--primary-dark); }
    code, .mono { font-family: "SFMono-Regular", Consolas, monospace; }
    .skip-link { position: fixed; left: 16px; top: -80px; z-index: 20; padding: 10px 14px; background: var(--text); color: white; border-radius: 8px; }
    .skip-link:focus { top: 16px; }
    .topbar {
      position: sticky; top: 0; z-index: 10;
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      min-height: 64px; padding: 12px max(20px, calc((100vw - 1400px) / 2));
      background: rgba(246, 247, 251, .94); border-bottom: 1px solid rgba(208, 213, 221, .75);
      backdrop-filter: blur(12px);
    }
    .brand { display: flex; align-items: center; gap: 12px; font-weight: 750; }
    .brand__mark { display: grid; place-items: center; width: 36px; height: 36px; color: white; background: var(--primary); border-radius: 10px; font-family: monospace; }
    .status-row { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
    .pill { display: inline-flex; align-items: center; gap: 7px; padding: 5px 10px; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); color: var(--muted); font-size: 13px; font-weight: 650; }
    .pill::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
    .pill--success { color: var(--success); background: var(--success-soft); border-color: #b8e8d1; }
    .pill--warning { color: var(--warning); background: var(--warning-soft); border-color: #f5d798; }
    main { width: min(1400px, calc(100% - 40px)); margin: 0 auto; padding: 48px 0 80px; }
    section { scroll-margin-top: 84px; margin-top: 56px; }
    .hero { display: grid; grid-template-columns: 1.35fr .65fr; gap: 24px; align-items: stretch; margin-top: 0; }
    .panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow); }
    .hero__copy { padding: 42px; }
    .eyebrow { margin: 0 0 10px; color: var(--primary-dark); font-size: 12px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
    h1, h2, h3 { line-height: 1.25; }
    h1 { margin: 0; max-width: 760px; font-size: clamp(32px, 4vw, 54px); letter-spacing: -.04em; }
    .hero__copy > p { max-width: 760px; margin: 20px 0 26px; color: var(--muted); font-size: 18px; }
    .chip-row { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { padding: 7px 11px; border-radius: 8px; background: var(--primary-soft); color: var(--primary-dark); font-size: 13px; font-weight: 700; }
    .hero__goal { padding: 28px; display: flex; flex-direction: column; justify-content: space-between; background: #121a2b; color: white; }
    .hero__goal h2 { margin: 0 0 12px; font-size: 20px; }
    .hero__goal p { color: #cbd2df; }
    .goal-list { display: grid; gap: 12px; padding: 0; margin: 24px 0 0; list-style: none; counter-reset: goal; }
    .goal-list li { display: flex; gap: 10px; align-items: flex-start; }
    .goal-list li::before { counter-increment: goal; content: counter(goal); display: grid; flex: 0 0 26px; height: 26px; place-items: center; border: 1px solid #46516a; border-radius: 50%; color: #bfc7ff; font-size: 12px; }
    .section-head { display: flex; justify-content: space-between; align-items: end; gap: 18px; margin-bottom: 20px; }
    .section-head h2 { margin: 0; font-size: 28px; letter-spacing: -.02em; }
    .section-head p { max-width: 640px; margin: 0; color: var(--muted); }
    .workbench { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(300px, .7fr); gap: 20px; }
    .form-panel, .security-panel { padding: 28px; }
    .form-panel h3, .security-panel h3 { margin-top: 0; }
    .field-label { display: block; margin-bottom: 8px; font-weight: 700; }
    .input-row { display: grid; grid-template-columns: 1fr auto; gap: 10px; }
    input { width: 100%; min-height: 48px; padding: 0 14px; border: 1px solid #cdd3dd; border-radius: 10px; color: var(--text); background: white; }
    input:focus, button:focus-visible, a:focus-visible { outline: 3px solid rgba(91, 91, 214, .25); outline-offset: 2px; }
    .button { min-height: 48px; padding: 0 18px; border: 0; border-radius: 10px; cursor: pointer; font-weight: 750; transition: transform .15s ease, background .15s ease; }
    .button:hover { transform: translateY(-1px); }
    .button:disabled { cursor: wait; opacity: .65; transform: none; }
    .button--primary { background: var(--primary); color: white; }
    .button--primary:hover { background: var(--primary-dark); }
    .button--danger { min-height: 40px; background: var(--danger-soft); color: var(--danger); border: 1px solid #f5c3cb; }
    .help { margin: 9px 0 0; color: var(--muted); font-size: 13px; }
    .notice { display: none; margin: 16px 0 0; padding: 12px 14px; border-radius: 10px; font-size: 14px; }
    .notice[data-state="success"] { display: block; color: var(--success); background: var(--success-soft); }
    .notice[data-state="error"] { display: block; color: var(--danger); background: var(--danger-soft); }
    .profiles { display: grid; gap: 12px; margin-top: 24px; }
    .profile { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; padding: 16px; border: 1px solid var(--border); border-radius: 12px; }
    .profile img, .avatar-fallback { width: 52px; height: 52px; border-radius: 50%; background: var(--primary-soft); object-fit: cover; }
    .avatar-fallback { display: grid; place-items: center; color: var(--primary-dark); font-weight: 850; }
    .profile h4 { margin: 0 0 3px; }
    .profile p { margin: 0; color: var(--muted); font-size: 13px; }
    .empty { padding: 24px; border: 1px dashed #c7cdd8; border-radius: 12px; color: var(--muted); text-align: center; }
    .check-list { display: grid; gap: 12px; padding: 0; list-style: none; }
    .check-list li { display: grid; grid-template-columns: 22px 1fr; gap: 10px; color: var(--muted); }
    .check-list li::before { content: "✓"; display: grid; width: 22px; height: 22px; place-items: center; border-radius: 50%; color: var(--success); background: var(--success-soft); font-weight: 800; }
    .request-flow { margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border); }
    .request-flow ol { display: grid; gap: 8px; margin: 12px 0 0; padding-left: 22px; color: var(--muted); font-size: 14px; }
    .architecture { padding: 28px; overflow-x: auto; }
    .boundary-grid { display: grid; grid-template-columns: .8fr .9fr 1.7fr .9fr; gap: 12px; min-width: 920px; }
    .boundary { padding: 12px; border: 1px dashed #b9c1ce; border-radius: 12px; background: #fbfcfe; }
    .boundary__label { display: block; margin-bottom: 10px; color: var(--muted); font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
    .node { min-height: 76px; display: grid; place-items: center; padding: 12px; border: 1px solid var(--border); border-radius: 10px; background: white; font-weight: 750; text-align: center; }
    .node--primary { color: var(--primary-dark); border-color: #bfc0f4; background: var(--primary-soft); }
    .node--success { color: var(--success); border-color: #b8e8d1; background: var(--success-soft); }
    .node--warning { color: var(--warning); border-color: #f5d798; background: var(--warning-soft); }
    .lambda-stack { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .arrow-line { display: flex; justify-content: space-around; min-width: 920px; margin: 10px 0; color: var(--muted); font-family: monospace; }
    .term-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .term-card { padding: 22px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; }
    .term-card__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .term-card h3 { margin: 0; font-size: 19px; }
    .category { padding: 4px 8px; border-radius: 999px; font-size: 11px; font-weight: 800; }
    .category--应用 { background: var(--primary-soft); color: var(--primary-dark); }
    .category--数据 { background: var(--success-soft); color: var(--success); }
    .category--网络 { background: #e7f4ff; color: #175b8b; }
    .category--安全 { background: var(--warning-soft); color: var(--warning); }
    .category--交付 { background: #f2ecff; color: #6a3bad; }
    dl { margin: 18px 0 0; }
    dl > div + div { margin-top: 14px; padding-top: 14px; border-top: 1px solid #edf0f5; }
    dt { margin-bottom: 3px; color: var(--muted); font-size: 11px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
    dd { margin: 0; font-size: 14px; }
    .roadmap { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; counter-reset: roadmap; }
    .step { position: relative; min-height: 180px; padding: 24px; background: white; border: 1px solid var(--border); border-radius: 12px; counter-increment: roadmap; }
    .step::before { content: "0" counter(roadmap); display: block; margin-bottom: 18px; color: var(--primary); font: 800 13px/1 monospace; }
    .step h3 { margin: 0 0 8px; font-size: 18px; }
    .step p { margin: 0; color: var(--muted); font-size: 14px; }
    .cost-warning { display: grid; grid-template-columns: auto 1fr; gap: 18px; padding: 24px; border: 1px solid #efcc83; border-radius: var(--radius); background: var(--warning-soft); }
    .cost-warning__icon { display: grid; width: 44px; height: 44px; place-items: center; border-radius: 12px; background: white; color: var(--warning); font-weight: 900; }
    .cost-warning h2 { margin: 0 0 6px; font-size: 20px; }
    .cost-warning p { margin: 0; color: #6c4a17; }
    footer { width: min(1400px, calc(100% - 40px)); margin: 0 auto; padding: 26px 0 44px; border-top: 1px solid var(--border); color: var(--muted); font-size: 13px; }
    @media (max-width: 980px) {
      .hero, .workbench { grid-template-columns: 1fr; }
      .term-grid, .roadmap { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .topbar { align-items: flex-start; }
      .brand span:last-child { display: none; }
      main { width: min(100% - 24px, 1400px); padding-top: 24px; }
      .hero__copy, .hero__goal, .form-panel, .security-panel, .architecture { padding: 20px; }
      .input-row, .term-grid, .roadmap { grid-template-columns: 1fr; }
      .profile { grid-template-columns: auto 1fr; }
      .profile .button { grid-column: 1 / -1; }
      .section-head { display: block; }
      .section-head p { margin-top: 8px; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main">跳到主要内容</a>
  <header class="topbar">
    <div class="brand"><span class="brand__mark">{ }</span><span>Hono SAM GitHub Profile Lab</span></div>
    <div class="status-row">
      <span class="pill pill--success">${storageLabel}</span>
      <span class="pill pill--warning">尚未部署 AWS</span>
    </div>
  </header>
  <main id="main">
    <section class="hero" aria-labelledby="page-title">
      <div class="panel hero__copy">
        <p class="eyebrow">Serverless learning lab · 学习版</p>
        <h1 id="page-title">从一个 GitHub 表单，学会完整的 AWS Serverless 链路</h1>
        <p>输入自己的 fine-grained PAT，由 Hono 调用 GitHub API；用 Drizzle 保存或删除资料；最后通过 SAM 与 GitHub Actions 把应用部署到 AWS。</p>
        <div class="chip-row"><span class="chip">Hono</span><span class="chip">Drizzle</span><span class="chip">PostgreSQL</span><span class="chip">AWS SAM</span><span class="chip">OIDC</span></div>
      </div>
      <aside class="panel hero__goal" aria-label="学习目标">
        <div><p class="eyebrow">What you will learn</p><h2>完成后你能说清楚</h2></div>
        <ol class="goal-list"><li>浏览器请求怎样到达 Lambda</li><li>私有 Lambda 如何同时访问 RDS 和 GitHub</li><li>Token、数据库密码和部署权限怎样隔离</li><li>代码如何被 GitHub Actions 安全部署</li></ol>
      </aside>
    </section>

    <section id="workbench" aria-labelledby="workbench-title">
      <div class="section-head"><div><p class="eyebrow">01 · Hands-on</p><h2 id="workbench-title">GitHub 资料工作台</h2></div><p>学习版默认把数据保存在进程内存；重启服务后会清空。部署 AWS 后改用私有 RDS。</p></div>
      <div class="workbench">
        <article class="panel form-panel">
          <h3>获取并保存个人账户资料</h3>
          <form id="profile-form">
            <label class="field-label" for="token">GitHub Fine-grained PAT</label>
            <div class="input-row"><input id="token" name="token" type="password" autocomplete="off" maxlength="255" placeholder="仅在这里粘贴你的 Token" required><button class="button button--primary" type="submit">获取并保存</button></div>
            <p class="help">Token 只用于这一次后端请求：不入库、不写日志、不进入 URL，也不会显示在页面中。</p>
          </form>
          <div id="notice" class="notice" role="status" aria-live="polite"></div>
          <div id="profiles" class="profiles" aria-live="polite"><div class="empty">正在读取已保存资料…</div></div>
        </article>
        <aside class="panel security-panel">
          <p class="eyebrow">Security boundary</p><h3>Token 安全边界</h3>
          <ul class="check-list"><li>浏览器只通过 HTTPS 请求体提交</li><li>Hono 只把 Token 转发给 GitHub API</li><li>Repository 类型里根本没有 token 字段</li><li>数据库只保存白名单资料</li><li>公开多人产品应改用 GitHub OAuth / App</li></ul>
          <div class="request-flow"><strong>单次请求发生了什么？</strong><ol><li>校验 JSON 和 Token 长度</li><li>调用 GitHub <span class="mono">GET /user</span></li><li>映射公开资料字段</li><li>按 GitHub user id 执行 upsert</li><li>清空输入并刷新资料卡片</li></ol></div>
        </aside>
      </div>
    </section>

    <section id="architecture" aria-labelledby="architecture-title">
      <div class="section-head"><div><p class="eyebrow">02 · Architecture</p><h2 id="architecture-title">谁在 VPC 里，谁不在？</h2></div><p>API Gateway 是 AWS 托管入口；Lambda 连接私有子网；RDS 位于 VPC；GitHub 是外部公网服务。</p></div>
      <div class="panel architecture" role="img" aria-label="Browser 到 API Gateway、Lambda、RDS 和 GitHub 的架构图">
        <div class="boundary-grid">
          <div class="boundary"><span class="boundary__label">Browser</span><div class="node">表单页面<br><span class="mono">HTTPS</span></div></div>
          <div class="boundary"><span class="boundary__label">AWS Managed Edge</span><div class="node node--primary">API Gateway<br>HTTP API</div></div>
          <div class="boundary"><span class="boundary__label">Customer VPC · 2 private subnets</span><div class="lambda-stack"><div class="node node--primary">Lambda<br>Hono</div><div class="node node--success">RDS<br>PostgreSQL</div><div class="node node--warning">NAT Gateway<br>public subnet</div><div class="node">Security Groups<br>Routes</div></div></div>
          <div class="boundary"><span class="boundary__label">External Service</span><div class="node">GitHub API<br><span class="mono">api.github.com</span></div></div>
        </div>
        <div class="arrow-line"><span>Browser ───────▶ API</span><span>API ───────▶ Lambda</span><span>Lambda ─▶ RDS / NAT ─▶ GitHub</span></div>
      </div>
    </section>

    <section id="technologies" aria-labelledby="technologies-title">
      <div class="section-head"><div><p class="eyebrow">03 · Technology map</p><h2 id="technologies-title">技术名词、作用与学习收获</h2></div><p>不要只记定义。每张卡都回答三个问题：它是什么、在本项目负责什么、你最终能理解什么。</p></div>
      <div class="term-grid">${renderTechnologyCards()}</div>
    </section>

    <section id="roadmap" aria-labelledby="roadmap-title">
      <div class="section-head"><div><p class="eyebrow">04 · Roadmap</p><h2 id="roadmap-title">建议学习顺序</h2></div><p>每一步先达到验收标准，再进入下一步，避免把应用、数据库、网络和权限问题混在一起。</p></div>
      <div class="roadmap">
        <article class="step"><h3>本地启动 Hono</h3><p>打开页面和 <span class="mono">/api/health</span>，理解路由、Request 和 Response。</p></article>
        <article class="step"><h3>替换 GitHub Mock</h3><p>只在本地页面输入 fine-grained PAT，观察 401、403 和成功响应。</p></article>
        <article class="step"><h3>学习 Drizzle CRUD</h3><p>观察唯一约束、upsert、带 where 的 delete，以及重启前后的数据差异。</p></article>
        <article class="step"><h3>阅读 SAM 模板</h3><p>画出子网、路由、安全组、NAT、Lambda 与 RDS 的依赖关系。</p></article>
        <article class="step"><h3>配置 OIDC</h3><p>让指定仓库和分支取得短期 AWS 凭证，不保存长期 Access Key。</p></article>
        <article class="step"><h3>部署、验收、清理</h3><p>执行 migration 和 smoke test；学习结束后删除应用栈以停止持续费用。</p></article>
      </div>
    </section>

    <section class="cost-warning" aria-labelledby="cost-title"><div class="cost-warning__icon">$</div><div><h2 id="cost-title">本地运行不创建 AWS 资源；SAM 部署会产生费用</h2><p>NAT Gateway 和 RDS 即使没有请求也可能持续计费。部署前先确认 Region 和预算，学习完成后按 README 清理应用栈。只停止 Lambda 请求不能停止 NAT/RDS 费用。</p></div></section>
  </main>
  <footer>学习边界：这是个人学习 Demo，不是多租户生产认证系统。任何真实 Token 都只应在你自己打开的本地或已确认可信的 HTTPS 页面中输入。</footer>
  <script>
    const form = document.querySelector('#profile-form');
    const tokenInput = document.querySelector('#token');
    const profilesRoot = document.querySelector('#profiles');
    const notice = document.querySelector('#notice');

    function showNotice(message, state) {
      notice.textContent = message;
      notice.dataset.state = state;
    }

    function avatarFor(profile) {
      if (profile.avatarUrl) {
        const image = document.createElement('img');
        image.src = profile.avatarUrl;
        image.alt = profile.login + ' 的 GitHub 头像';
        image.referrerPolicy = 'no-referrer';
        return image;
      }
      const fallback = document.createElement('span');
      fallback.className = 'avatar-fallback';
      fallback.textContent = profile.login.slice(0, 1).toUpperCase();
      return fallback;
    }

    function profileCard(profile) {
      const card = document.createElement('article');
      card.className = 'profile';
      card.appendChild(avatarFor(profile));

      const details = document.createElement('div');
      const title = document.createElement('h4');
      title.textContent = profile.name ? profile.name + ' · @' + profile.login : '@' + profile.login;
      const meta = document.createElement('p');
      meta.textContent = profile.publicRepos + ' 个公开仓库 · ' + profile.followers + ' followers · 更新于 ' + new Date(profile.updatedAt).toLocaleString('zh-CN');
      details.append(title, meta);

      const remove = document.createElement('button');
      remove.className = 'button button--danger';
      remove.type = 'button';
      remove.textContent = '删除资料';
      remove.addEventListener('click', async () => {
        if (!window.confirm('只删除本项目保存的资料，不会删除 GitHub 账户。继续吗？')) return;
        const response = await fetch('/api/profiles/' + encodeURIComponent(profile.id), { method: 'DELETE' });
        const payload = await response.json();
        if (!response.ok) return showNotice(payload.error?.message || '删除失败', 'error');
        showNotice('资料已删除', 'success');
        await loadProfiles();
      });

      card.append(details, remove);
      return card;
    }

    async function loadProfiles() {
      try {
        const response = await fetch('/api/profiles', { headers: { Accept: 'application/json' } });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error?.message || '读取失败');
        profilesRoot.replaceChildren();
        if (payload.data.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'empty';
          empty.textContent = '还没有保存资料。你可以先阅读技术地图，再在上方输入自己的 Token。';
          profilesRoot.appendChild(empty);
          return;
        }
        payload.data.forEach((profile) => profilesRoot.appendChild(profileCard(profile)));
      } catch (error) {
        profilesRoot.textContent = '读取资料失败：' + (error instanceof Error ? error.message : '未知错误');
      }
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      let token = tokenInput.value.trim();
      if (!token) return showNotice('请输入 Token', 'error');
      button.disabled = true;
      button.textContent = '请求 GitHub 中…';
      try {
        const pending = fetch('/api/profiles/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ token: token }),
        });
        tokenInput.value = '';
        token = '';
        const response = await pending;
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error?.message || '导入失败');
        showNotice('已保存 @' + payload.data.login + ' 的资料，Token 未被保存。', 'success');
        await loadProfiles();
      } catch (error) {
        showNotice(error instanceof Error ? error.message : '请求失败', 'error');
      } finally {
        token = '';
        button.disabled = false;
        button.textContent = '获取并保存';
      }
    });

    loadProfiles();
  </script>
</body>
</html>`
}
