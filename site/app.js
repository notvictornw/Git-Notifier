/* Git Notifier — demo site (static)
 * - Loads real data from local API (/api/overview, /api/digest) when available
 * - Falls back to ./data/sample.json (export-shaped) for GitHub Pages
 * - i18n (pt-BR / en), tabs, copy, lightbox, guided tour
 */
(() => {
  'use strict';

  const I18N = {
    'pt-BR': {
      'skip':'Pular para o conteúdo','nav.demo':'Demo','nav.flow':'Fluxo','nav.features':'Recursos','nav.setup':'Começar','nav.tour':'Tour guiado','nav.github':'GitHub',
      'hero.eyebrow':'Webhooks + GitHub API + operações',
      'hero.title.a':'Notificações do GitHub com ','hero.title.b':'contexto de verdade.',
      'hero.lead':'O Git Notifier recebe eventos do GitHub, valida a assinatura, enriquece o payload com dados da API e entrega alertas, digest diário e um dashboard de saúde para Discord e Telegram. Menos ruído. Mais sinal para o time.',
      'hero.cta.demo':'Ver demonstração','hero.cta.setup':'Como rodar','hero.cta.docs':'Documentação',
      'hero.meta.hmac':'HMAC SHA-256','hero.meta.api':'REST / GraphQL / GitHub App','hero.meta.stack':'Node.js + Docker + Worker',
      'hero.quick':'Instalação rápida',
      'hero.quick.note':'Depois: copie <span class="mono">.env.example</span> + <span class="mono">config.yml.example</span>, rode <span class="mono">npm run setup</span> e aponte o webhook do GitHub para <span class="mono">/github</span>.',
      'hero.stat.channels':'canais','hero.stat.channels.desc':'Discord e Telegram com roteamento por repositório.',
      'hero.stat.score.desc':'Saúde do repo: PRs velhos, issues e falhas de Actions.','hero.stat.endpoint.desc':'para receber e validar webhooks.',
      'demo.tag':'Demonstração interativa','demo.title':'O produto, do evento ao insight.',
      'demo.lead':'Uma prévia fiel do que o Git Notifier entrega: dashboard de saúde, digest operacional, saída no terminal e notificações ricas. A demo carrega um export JSON de exemplo (mesmo formato do serviço real) e pode consumir a API local quando disponível.',
      'demo.source.mock':'Dados: export de exemplo','demo.source.live':'Dados: API local ao vivo','demo.source.sample':'Dados: export de exemplo (API local indisponível)','demo.tab.notif':'Notificação','demo.tab.overview':'Visão geral','demo.tab.digest':'Digest','demo.tab.prs':'PRs',
      'dash.title':'Git Notifier — Repo Health Dashboard','dash.subtitle':'PRs velhos, issues sem label, falhas de Actions, digest e status da API GitHub.',
      'dash.repo.label':'Selecionar repositório','dash.repo.all':'Todos os repositórios','dash.refresh':'Atualizar','dash.send':'Enviar digest',
      'dash.kpi.score':'Health score','dash.kpi.prs':'PRs abertos','dash.kpi.issues':'Issues abertas','dash.kpi.actions':'Falhas (Actions)',
      'dash.kpi.stale':'stale','dash.kpi.unlabeled':'sem label','dash.kpi.failing':'workflows falhando',
      'dash.stalePrs':'Stale PRs','dash.issues':'Stale / Unlabeled Issues','dash.failing':'Failing GitHub Actions','dash.runs':'Recent Workflow Runs',
      'th.pr':'PR','th.title':'Título','th.author':'Autor','th.idle':'Parado','th.labels':'Labels','th.issue':'Issue','th.why':'Motivo','th.workflow':'Workflow','th.branch':'Branch','th.when':'Quando','th.status':'Status',
      'digest.stalePrs':'Stale PRs','digest.staleIssues':'Stale Issues','digest.failing':'Failing Actions','digest.unlabeled':'Unlabeled Issues',
      'digest.preview':'Preview no Discord','digest.overview':'Overview','digest.stalePrsField':'⏳ Stale PRs','digest.failingField':'⚠️ Failing Actions',
      'digest.note':'O mesmo digest pode ser enviado para Telegram ou gerado em Markdown/JSON pela CLI e API.',
      'notif.time':'Hoje às 14:32','notif.pr.title':'Pull Request aberto — acme/api #143','notif.pr.ready':'pronto para review','notif.field.changes':'Alterações','notif.field.result':'Resultado',
      'notif.ci.title':'GitHub Actions falhou — acme/api','notif.ci.action':'Ação sugerida: verificar logs do workflow.','notif.note':'Exemplo ilustrativo: o formato real varia por evento/canal e é configurável por regras e roteamento.',
      'flow.tag':'Como funciona','flow.title':'Do webhook ao insight.','flow.lead':'Um fluxo simples: o GitHub envia o evento, o Git Notifier valida, enriquece e entrega — em tempo real ou em digest.',
      'flow.github':'webhooks / API','flow.core':'HMAC • enrich • rules • dedupe','flow.dest':'Seu time','flow.dest.sub':'alertas + digest + dashboard',
      'flow.s1.t':'Recebe','flow.s1.d':'Webhook assinado (HMAC) chega em <span class="mono">/github</span>.','flow.s2.t':'Entende','flow.s2.d':'Busca contexto na GitHub API (checks, reviews, labels, CI).','flow.s3.t':'Entrega','flow.s3.d':'Roteia por repo/regra e envia no canal certo, sem duplicar.',
      'gallery.title':'Telas reais do produto','gallery.lead':'Capturas geradas a partir da própria interface do Git Notifier (dashboard/CLI) — sem mock de marketing.',
      'gallery.dash':'Dashboard real do produto — KPIs, PRs velhos, issues e falhas de Actions.','gallery.digest':'Demo interativa — visão geral, digest e preview por repositório.','gallery.cli':'Preview do Discord — embed formatado com contexto e próximos passos.',
      'feat.tag':'Recursos','feat.title':'Feito para operação, não só para demo.','feat.lead':'O valor não é "mandar webhook pro Discord". É transformar evento em contexto acionável, com segurança e pouco ruído.',
      'feat.hmac.t':'Webhook seguro','feat.hmac.d':'Validação HMAC SHA-256 no <span class="mono">/github</span>, rate limit e dedupe por delivery id.',
      'feat.enrich.t':'Enriquecimento real','feat.enrich.d':'Consulta a GitHub API (REST/GraphQL/App) para trazer checks, reviews, labels e estado do CI.',
      'feat.health.t':'Saúde do repo','feat.health.d':'Score 0–100, PRs/issues parados, sem label/assignee e falhas de GitHub Actions.',
      'feat.digest.t':'Digest agendado','feat.digest.d':'Resumo diário/por cron com o que precisa de atenção — no Discord, Telegram ou CLI.',
      'feat.rules.t':'Regras e roteamento','feat.rules.d':'Ignore/route por repo, evento, autor, label ou branch. Menos spam, mais sinal.',
      'feat.ship.t':'Self-hosted e simples','feat.ship.d':'Node.js, Docker/compose, worker separado e endpoints prontos para health/dashboard.',
      'setup.tag':'Começar','setup.title':'Suba em minutos.','setup.lead':'Self-hosted, sem dependência de SaaS. Você controla o endpoint, os segredos e o roteamento.','setup.commands':'comandos',
      'setup.s1.t':'Configure','setup.s1.d':'Defina o secret, o canal (Discord/Telegram) e o token ou GitHub App.','setup.s2.t':'Aponte o webhook','setup.s2.d':'No GitHub: Settings → Webhooks → <span class="mono">https://seu-host/github</span> (content type JSON).','setup.s3.t':'Receba contexto','setup.s3.d':'Alertas em tempo real + digest + dashboard em <span class="mono">/dashboard</span>.',
      'api.title':'Endpoints prontos para operar.','api.lead':'Além do webhook, o serviço expõe rotas de saúde, digest e dashboard — úteis para automações e monitoramento.',
      'api.github':'Recebe webhooks do GitHub (HMAC).','api.health':'Status do serviço e configuração.','api.overview':'Saúde agregada dos repositórios.','api.digest':'Digest JSON (opcional <span class="mono">&amp;send=true</span>).','api.send':'Gera e envia o digest agora.','api.dash':'UI local de saúde (quando habilitado).',
      'cta.title':'Pronto para parar de caçar update no GitHub?','cta.lead':'Clone, configure o webhook e receba o que importa no canal do time — com contexto, não só ping.','cta.repo':'Ver repositório','cta.docs':'Ler o guia',
      'footer.tag':'Gateway de webhooks GitHub → Discord/Telegram. Open source (MIT).','footer.docs':'Docs','footer.config':'Configuração','footer.note':'Esta página é uma demo estática. O dashboard real roda junto com o serviço.',
      'tour.skip':'Pular','tour.next':'Próximo','tour.done':'Concluir','copy':'Copiar','copied':'Copiado!',
      'tour.1.t':'1. Evento chega','tour.1.d':'O GitHub dispara um webhook (PR, issue, CI, push…). O Git Notifier recebe em /github e valida a assinatura HMAC.',
      'tour.2.t':'2. Contexto é buscado','tour.2.d':'Em vez de só repassar o payload, ele consulta a API do GitHub para enriquecer: checks, reviewers, labels, estado do CI.',
      'tour.3.t':'3. Entrega sem ruído','tour.3.d':'Regras decidem o destino (Discord/Telegram), e o dedupe evita alertas repetidos. O que chega é acionável.',
      'tour.4.t':'4. Visão operacional','tour.4.d':'O dashboard e o digest mostram saúde do repo: PRs velhos, issues sem dono/label e falhas de Actions. Este é o coração do produto.',
      'status.live':'Ao vivo','status.sample':'Amostra','status.updated':'Atualizado'
    },
    'en': {
      'skip':'Skip to content','nav.demo':'Demo','nav.flow':'Flow','nav.features':'Features','nav.setup':'Setup','nav.tour':'Guided tour','nav.github':'GitHub',
      'hero.eyebrow':'Webhooks + GitHub API + operations',
      'hero.title.a':'GitHub notifications with ','hero.title.b':'real context.',
      'hero.lead':'Git Notifier receives GitHub events, verifies the signature, enriches the payload with API data, and delivers alerts, a daily digest, and a repo health dashboard to Discord and Telegram. Less noise. More signal for your team.',
      'hero.cta.demo':'See the demo','hero.cta.setup':'How to run','hero.cta.docs':'Documentation',
      'hero.meta.hmac':'HMAC SHA-256','hero.meta.api':'REST / GraphQL / GitHub App','hero.meta.stack':'Node.js + Docker + Worker',
      'hero.quick':'Quick install',
      'hero.quick.note':'Then: copy <span class="mono">.env.example</span> + <span class="mono">config.yml.example</span>, run <span class="mono">npm run setup</span> and point your GitHub webhook to <span class="mono">/github</span>.',
      'hero.stat.channels':'channels','hero.stat.channels.desc':'Discord and Telegram with per-repo routing.',
      'hero.stat.score.desc':'Repo health: stale PRs, issues and Actions failures.','hero.stat.endpoint.desc':'to receive and verify webhooks.',
      'demo.tag':'Interactive demo','demo.title':'The product, from event to insight.',
      'demo.lead':'A faithful preview of what Git Notifier delivers: health dashboard, ops digest, terminal output and rich notifications. The demo loads a sample JSON export (same shape as the real service) and can consume the local API when available.',
      'demo.source.mock':'Data: sample export','demo.source.live':'Data: live local API','demo.source.sample':'Data: sample export (local API unavailable)','demo.tab.notif':'Notification','demo.tab.overview':'Overview','demo.tab.digest':'Digest','demo.tab.prs':'PRs',
      'dash.title':'Git Notifier — Repo Health Dashboard','dash.subtitle':'Stale PRs, unlabeled issues, Actions failures, digest and GitHub API status.',
      'dash.repo.label':'Select repository','dash.repo.all':'All repositories','dash.refresh':'Refresh','dash.send':'Send digest',
      'dash.kpi.score':'Health score','dash.kpi.prs':'Open PRs','dash.kpi.issues':'Open issues','dash.kpi.actions':'Failures (Actions)',
      'dash.kpi.stale':'stale','dash.kpi.unlabeled':'unlabeled','dash.kpi.failing':'failing workflows',
      'dash.stalePrs':'Stale PRs','dash.issues':'Stale / Unlabeled Issues','dash.failing':'Failing GitHub Actions','dash.runs':'Recent Workflow Runs',
      'th.pr':'PR','th.title':'Title','th.author':'Author','th.idle':'Idle','th.labels':'Labels','th.issue':'Issue','th.why':'Reason','th.workflow':'Workflow','th.branch':'Branch','th.when':'When','th.status':'Status',
      'digest.stalePrs':'Stale PRs','digest.staleIssues':'Stale Issues','digest.failing':'Failing Actions','digest.unlabeled':'Unlabeled Issues',
      'digest.preview':'Discord preview','digest.overview':'Overview','digest.stalePrsField':'⏳ Stale PRs','digest.failingField':'⚠️ Failing Actions',
      'digest.note':'The same digest can be sent to Telegram or generated as Markdown/JSON via CLI and API.',
      'notif.time':'Today at 14:32','notif.pr.title':'Pull Request opened — acme/api #143','notif.pr.ready':'ready for review','notif.field.changes':'Changes','notif.field.result':'Result',
      'notif.ci.title':'GitHub Actions failed — acme/api','notif.ci.action':'Suggested action: check the workflow logs.','notif.note':'Illustrative example: the real format varies by event/channel and is configurable via rules and routing.',
      'flow.tag':'How it works','flow.title':'From webhook to insight.','flow.lead':'A simple flow: GitHub sends the event, Git Notifier verifies, enriches and delivers — in real time or as a digest.',
      'flow.github':'webhooks / API','flow.core':'HMAC • enrich • rules • dedupe','flow.dest':'Your team','flow.dest.sub':'alerts + digest + dashboard',
      'flow.s1.t':'Receives','flow.s1.d':'A signed webhook (HMAC) hits <span class="mono">/github</span>.','flow.s2.t':'Understands','flow.s2.d':'Fetches context from the GitHub API (checks, reviews, labels, CI).','flow.s3.t':'Delivers','flow.s3.d':'Routes by repo/rule and sends to the right channel, no duplicates.',
      'gallery.title':'Real product screens','gallery.lead':'Captures generated from Git Notifier’s own interface (dashboard/CLI) — not marketing mockups.',
      'gallery.dash':'Real product dashboard — KPIs, stale PRs, issues and failing Actions.','gallery.digest':'Interactive demo — overview, digest and per-repo preview.','gallery.cli':'Discord preview — formatted embed with context and next steps.',
      'feat.tag':'Features','feat.title':'Built for operations, not just demos.','feat.lead':'The value isn’t “forward a webhook to Discord”. It’s turning events into actionable context, securely and with low noise.',
      'feat.hmac.t':'Secure webhooks','feat.hmac.d':'HMAC SHA-256 validation on <span class="mono">/github</span>, rate limiting and delivery-id dedupe.',
      'feat.enrich.t':'Real enrichment','feat.enrich.d':'Queries the GitHub API (REST/GraphQL/App) to pull checks, reviews, labels and CI state.',
      'feat.health.t':'Repo health','feat.health.d':'0–100 score, stale PRs/issues, missing labels/assignees and GitHub Actions failures.',
      'feat.digest.t':'Scheduled digest','feat.digest.d':'Daily/cron summary of what needs attention — to Discord, Telegram or CLI.',
      'feat.rules.t':'Rules & routing','feat.rules.d':'Ignore/route by repo, event, author, label or branch. Less spam, more signal.',
      'feat.ship.t':'Self-hosted & simple','feat.ship.d':'Node.js, Docker/compose, separate worker and ready-to-use health/dashboard endpoints.',
      'setup.tag':'Get started','setup.title':'Up in minutes.','setup.lead':'Self-hosted, no SaaS dependency. You control the endpoint, the secrets and the routing.','setup.commands':'commands',
      'setup.s1.t':'Configure','setup.s1.d':'Set the secret, the channel (Discord/Telegram) and a token or GitHub App.','setup.s2.t':'Point the webhook','setup.s2.d':'In GitHub: Settings → Webhooks → <span class="mono">https://your-host/github</span> (JSON content type).','setup.s3.t':'Get context','setup.s3.d':'Real-time alerts + digest + dashboard at <span class="mono">/dashboard</span>.',
      'api.title':'Endpoints ready to operate.','api.lead':'Beyond the webhook, the service exposes health, digest and dashboard routes — handy for automation and monitoring.',
      'api.github':'Receives GitHub webhooks (HMAC).','api.health':'Service and config status.','api.overview':'Aggregated repository health.','api.digest':'Digest JSON (optional <span class="mono">&amp;send=true</span>).','api.send':'Generates and sends the digest now.','api.dash':'Local health UI (when enabled).',
      'cta.title':'Ready to stop hunting for updates on GitHub?','cta.lead':'Clone, configure the webhook and get what matters in your team channel — with context, not just a ping.','cta.repo':'View repository','cta.docs':'Read the guide',
      'footer.tag':'GitHub webhooks → Discord/Telegram gateway. Open source (MIT).','footer.docs':'Docs','footer.config':'Configuration','footer.note':'This page is a static demo. The real dashboard runs alongside the service.',
      'tour.skip':'Skip','tour.next':'Next','tour.done':'Done','copy':'Copy','copied':'Copied!',
      'tour.1.t':'1. An event arrives','tour.1.d':'GitHub fires a webhook (PR, issue, CI, push…). Git Notifier receives it at /github and verifies the HMAC signature.',
      'tour.2.t':'2. Context is fetched','tour.2.d':'Instead of just forwarding the payload, it queries the GitHub API to enrich it: checks, reviewers, labels, CI state.',
      'tour.3.t':'3. Delivered without noise','tour.3.d':'Rules pick the destination (Discord/Telegram), and dedupe prevents repeated alerts. What lands is actionable.',
      'tour.4.t':'4. Operational view','tour.4.d':'The dashboard and digest show repo health: stale PRs, unowned/unlabeled issues and Actions failures. This is the heart of the product.',
      'status.live':'Live','status.sample':'Sample','status.updated':'Updated'
    }
  };

  let lang = localStorage.getItem('gn-lang') || ((navigator.language || '').toLowerCase().startsWith('pt') ? 'pt-BR' : 'en');
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N['pt-BR'][k] || k;
  let state = { repos: [], health: [], digest: [] };
  let sourceMode = 'mock'; // live | sample | mock

  function renderI18nValue(el, val) {
    // Only our static I18N strings reach here. Render a tiny safe subset (<span class="mono">...</span>) without innerHTML.
    const s = String(val ?? '');
    const tokenRe = /<span class="mono">([^<]*)<\/span>/g;
    if (!tokenRe.test(s)) { el.textContent = s; return; }
    tokenRe.lastIndex = 0;
    el.textContent = '';
    let last = 0;
    let m;
    while ((m = tokenRe.exec(s)) !== null) {
      if (m.index > last) el.appendChild(document.createTextNode(s.slice(last, m.index)));
      const span = document.createElement('span');
      span.className = 'mono';
      span.textContent = m[1];
      el.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last < s.length) el.appendChild(document.createTextNode(s.slice(last)));
  }

  function applyI18n() {
    document.documentElement.lang = lang === 'pt-BR' ? 'pt-BR' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      const val = t(k);
      if (val == null) return;
      renderI18nValue(el, val);
    });
    const btn = document.getElementById('btn-lang');
    if (btn) { btn.textContent = lang === 'pt-BR' ? 'EN' : 'PT'; btn.setAttribute('aria-label', lang === 'pt-BR' ? 'Switch to English' : 'Mudar para português'); }
    setSourceBadge(sourceMode);
  }

  // ---------------- data loading (live API -> sample fallback) ----------------
  async function fetchJSON(url, timeoutMs = 2200) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal, headers: { 'Accept': 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  async function loadData() {
    // 1) Try live local API (real service running / same origin)
    try {
      const ov = await fetchJSON('/api/overview?perPage=5');
      if (ov && ov.ok && Array.isArray(ov.repos)) {
        const health = ov.repos;
        const digest = await Promise.all(health.map(async (r) => {
          try { const d = await fetchJSON('/api/digest?repo=' + encodeURIComponent(r.repo) + '&format=json', 2500); return d.report || d; }
          catch { return buildDigestFromHealth(r); }
        }));
        state = { health, digest, repos: health.map(h => h.repo) };
        sourceMode = 'live';
        return;
      }
    } catch (_) { /* fall through */ }

    // 2) Sample export (static / GitHub Pages)
    try {
      const sample = await fetchJSON('./data/sample.json', 4000);
      state = { health: sample.health || [], digest: sample.digest || [], repos: (sample.health || []).map(h => h.repo) };
      sourceMode = 'sample';
      return;
    } catch (e) { console.warn('Sample load failed', e); }
    state = { health: [], digest: [], repos: [] };
    sourceMode = 'mock';
  }

  function buildDigestFromHealth(h) {
    const m = h.metrics || {};
    return {
      repo: h.repo, generatedAt: h.generatedAt,
      window: 'Last 24h / stale PR>7d, issues>14d',
      counts: { openPrs: m.openPrs||0, stalePrs: m.stalePrs||0, openIssues: m.openIssues||0, staleIssues: m.staleIssues||0, unlabeledIssues: m.unlabeledIssues||0, failingActions: m.failingRuns||0 },
      stalePrs: (h.stalePrs||[]).map(p => ({...p, updatedDays: p.idleDays})),
      staleIssues: (h.staleIssues||[]).map(i => ({...i, updatedDays: i.idleDays})),
      unlabeledIssues: (h.unlabeledIssues||[]).map(i => ({...i, updatedDays: i.idleDays})),
      failingActions: (h.failingRuns||[]).map(r => ({name:r.name, branch:r.branch, conclusion:r.conclusion, url:r.url})),
      openPrs: h.openPrs || []
    };
  }

  function setSourceBadge(mode) {
    const el = document.getElementById('data-source-badge');
    if (!el) return;
    const key = mode === 'live' ? 'demo.source.live' : (mode === 'sample' ? 'demo.source.sample' : 'demo.source.mock');
    el.innerHTML = '<span class="dot ' + (mode === 'live' ? 'dot-live' : 'dot-muted') + '"></span><span>' + esc(t(key)) + '</span>';
  }

  // ---------------- helpers ----------------
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function fmtDate(iso) { if (!iso) return '-'; try { return new Date(iso).toLocaleString(lang === 'pt-BR' ? 'pt-BR' : 'en-US', { dateStyle: 'short', timeStyle: 'short' }); } catch { return iso; } }
  function scoreClass(n) { return n >= 80 ? 'ok' : n >= 60 ? 'warn' : 'bad'; }
  function currentRepoName() { const v = ($('#demo-repo') || $('#sample-select'))?.value; return (!v || v === 'all') ? null : v; }

  // ---------------- rendering ----------------
  function aggregateHealth() {
    const hs = state.health;
    if (!hs.length) return null;
    const name = currentRepoName();
    if (name) return hs.find(h => h.repo === name) || hs[0];
    const m = { openPrs:0, stalePrs:0, openIssues:0, staleIssues:0, unlabeledIssues:0, noAssigneeIssues:0, failingRuns:0 };
    let scoreSum = 0; const stalePrs=[], staleIssues=[], unlabeledIssues=[], failingRuns=[], recentRuns=[];
    hs.forEach(h => { const x=h.metrics||{}; Object.keys(m).forEach(k=>m[k]+= (x[k]||0)); scoreSum += (h.score||0);
      (h.stalePrs||[]).forEach(p=>stalePrs.push({...p,_repo:h.repo}));
      (h.staleIssues||[]).forEach(i=>staleIssues.push({...i,_repo:h.repo}));
      (h.unlabeledIssues||[]).forEach(i=>unlabeledIssues.push({...i,_repo:h.repo}));
      (h.failingRuns||[]).forEach(r=>failingRuns.push({...r,_repo:h.repo}));
      (h.recentRuns||[]).forEach(r=>recentRuns.push({...r,_repo:h.repo}));
    });
    stalePrs.sort((a,b)=>(b.idleDays||0)-(a.idleDays||0));
    staleIssues.sort((a,b)=>(b.idleDays||0)-(a.idleDays||0));
    recentRuns.sort((a,b)=>Date.parse(b.updatedAt||b.createdAt||0)-Date.parse(a.updatedAt||a.createdAt||0));
    return { repo: t('dash.repo.all'), score: Math.round(scoreSum/hs.length), metrics: m, stalePrs, staleIssues, unlabeledIssues, failingRuns, recentRuns, _aggregate:true, _count: hs.length };
  }

  function renderTable(containerSel, headers, rows, rowFn, emptyLabel) {
    const el = $(containerSel); if (!el) return;
    if (!rows || rows.length === 0) { el.innerHTML = `<div class="empty">${esc(emptyLabel)}: 0</div>`; return; }
    const head = '<thead><tr>' + headers.map(h=>`<th>${esc(h)}</th>`).join('') + '</tr></thead>';
    const body = '<tbody>' + rows.map(r => '<tr>' + rowFn(r).map(c=>`<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody>';
    el.innerHTML = '<table>' + head + body + '</table>';
  }

  function renderDashboard() {
    const h = aggregateHealth();
    const kpis = $('#demo-kpis') || $('#kpi-grid');
    if (!h) { if(kpis) kpis.innerHTML = '<div class="kpi"><div class="k">—</div><div class="v">—</div><div class="s">no data</div></div>'; return; }
    const m = h.metrics || {}; const score = h.score ?? 0;
    const cards = [
      {k:t('dash.kpi.score'), v:`<span class="${scoreClass(score)}">${score}/100</span>`, s: h._aggregate ? (h._count+' repos') : h.repo},
      {k:t('dash.kpi.prs'), v:m.openPrs ?? 0, s:(m.stalePrs??0)+' '+t('dash.kpi.prs.s')},
      {k:t('dash.kpi.issues'), v:m.openIssues ?? 0, s:(m.staleIssues??0)+' '+t('dash.kpi.issues.s')},
      {k:t('dash.kpi.actions'), v:`<span class="${(m.failingRuns||0)>0?'danger':'ok'}">${m.failingRuns??0}</span>`, s:t('dash.kpi.actions.s')}
    ];
    if (kpis) kpis.innerHTML = cards.map(x => `<div class="kpi"><div class="k">${esc(x.k)}</div><div class="v">${x.v}</div><div class="s">${esc(String(x.s))}</div></div>`).join('');
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
    setText('kpi-score', (score) + '/100');
    setText('kpi-prs', m.openPrs ?? 0);
    setText('kpi-issues', m.openIssues ?? 0);
    setText('kpi-actions', m.failingRuns ?? 0);
    const sl = $('#demo-statusline') || $('#demo-mode-label');
    if (sl && sl.id === 'demo-statusline') {
      const total = (h._count || 1);
      sl.textContent = (lang==='pt-BR'
        ? `Mostrando ${h._aggregate?('visão geral ('+total+' repos)'):h.repo} • ${m.openPrs??0} PRs abertos • ${m.failingRuns??0} falhas`
        : `Showing ${h._aggregate?('overview ('+total+' repos)'):h.repo} • ${m.openPrs??0} open PRs • ${m.failingRuns??0} failures`);
    }

    const prRow = r => [`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">#${esc(r.number)}</a>`, esc((r.title||'').slice(0,60)), esc(r._repo||h.repo), esc(String(r.idleDays??'-')+'d')];
    const issueRow = i => [`<a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">#${esc(i.number)}</a>`, esc((i.title||'').slice(0,60)), esc(i._repo||h.repo), esc(i.idleDays!=null ? i.idleDays+'d' : (lang==='pt-BR'?'sem label':'unlabeled'))];
    const runRow = r => { const c = r.conclusion || r.status || '—'; const cls = c==='failure' ? 'danger' : (c==='success' ? 'ok' : 'warn-t'); return [esc(r.name||'-'), `<code>${esc(r.branch||'-')}</code>`, esc(r._repo||h.repo), `<span class="${cls}">${esc(c)}</span>`]; };

    renderTable('#demo-stale-prs', t('dash.th.pr'), (h.stalePrs||[]).slice(0,6), prRow, lang==='pt-BR' ? 'Nenhum PR parado' : 'No stale PRs');
    renderTable('#table-stale-prs', t('dash.th.pr'), (h.stalePrs||[]).slice(0,6), prRow, lang==='pt-BR' ? 'Nenhum PR parado' : 'No stale PRs');

    const issues = [...(h.staleIssues||[]), ...(h.unlabeledIssues||[])].slice(0,6);
    renderTable('#demo-issues', t('dash.th.issue'), issues, issueRow, lang==='pt-BR' ? 'Nenhuma issue pendente' : 'No pending issues');
    renderTable('#table-attention', t('dash.th.issue'), issues, issueRow, lang==='pt-BR' ? 'Nenhuma issue pendente' : 'No pending issues');

    renderTable('#demo-actions', t('dash.th.run'), (h.recentRuns||[]).slice(0,6), runRow, lang==='pt-BR' ? 'Sem runs recentes' : 'No recent runs');
    renderTable('#table-actions', t('dash.th.run'), (h.recentRuns||[]).slice(0,6), runRow, lang==='pt-BR' ? 'Sem runs recentes' : 'No recent runs');
  }

  function renderDigest() {
    const name = currentRepoName() || (state.digest[0] && (state.digest[0].repo || state.digest[0].repoFullName));
    const d = state.digest.find(x => (x.repo||x.repoFullName) === name) || state.digest[0];
    if (!d) return;
    const h = $('#digest-headline'); if (h) h.textContent = d.headline || d.summary || (d.repo ? ('Digest — ' + d.repo) : '');
    const meta = $('#digest-meta'); if (meta) meta.textContent = (d.window || '') + (d.generatedAt ? ' · ' + fmtDate(d.generatedAt) : '');
    const body = $('#digest-body');
    if (body) {
      const lines = [];
      if (d.summary) lines.push(`<p>${esc(d.summary)}</p>`);
      const m = d.counts || d.stats || d.metrics || {};
      const failingCount = Array.isArray(d.failingActions) ? d.failingActions.length : (m.failingActions ?? m.failingRuns ?? 0);
      lines.push(`<p class="muted-note">${esc(t('dash.kpi.prs'))}: <strong>${m.openPrs??0}</strong> (${m.stalePrs??0} ${esc(t('dash.kpi.prs.s'))}) · ${esc(t('dash.kpi.issues'))}: <strong>${m.openIssues??0}</strong> · ${esc(t('dash.kpi.actions'))}: <strong class="${failingCount>0?'danger':'ok'}">${failingCount}</strong></p>`);
      const sec = (title, items, fmt) => { if (!items || !items.length) return; lines.push(`<div class="digest-sec"><div class="digest-sec-title">${esc(title)}</div><ul>${items.slice(0,5).map(it=>`<li>${fmt(it)}</li>`).join('')}</ul></div>`); };
      const prs = d.stalePrs || [];
      const iss = d.staleIssues || [];
      const unl = d.unlabeledIssues || [];
      const fail = Array.isArray(d.failingActions) ? d.failingActions : (d.actionsFailures||[]);
      sec(t('demo.sec.stalePrs'), prs, (p)=>`<a href="${esc(p.url||'#')}" target="_blank" rel="noopener noreferrer">#${esc(p.number)} ${esc(p.title)}</a> <span class="muted-note">(${esc(p.author||'?')} · ${p.idleDays ?? p.updatedDays ?? p.ageDays ?? '?'}d)</span>`);
      sec(t('demo.sec.staleIssues'), iss, (i)=>`<a href="${esc(i.url||'#')}" target="_blank" rel="noopener noreferrer">#${esc(i.number)} ${esc(i.title)}</a> <span class="muted-note">(${i.idleDays ?? i.updatedDays ?? i.ageDays ?? '?'}d)</span>`);
      sec(t('demo.sec.unlabeled'), unl, (i)=>`<a href="${esc(i.url||'#')}" target="_blank" rel="noopener noreferrer">#${esc(i.number)} ${esc(i.title)}</a>`);
      sec(t('demo.sec.actions'), fail, (r)=>`<span class="danger">${esc(r.name||r.workflow||'run')}</span> <span class="muted-note">(${esc(r.conclusion||r.status||'failure')}${r.branch? ' · '+esc(r.branch):''})</span>`);
      if (lines.length === 1) lines.push(`<p class="muted-note">${esc(lang==='pt-BR'?'Nenhum item crítico no momento.':'No critical items right now.')}</p>`);
      body.innerHTML = lines.join('');
    }
    // discord-style preview
    const dName = $('#discord-repo-name'); if (dName) dName.textContent = d.repo || d.repoFullName || name || 'repo';
    const dScore = $('#discord-score'); if (dScore) { const score = d.score ?? (state.health.find(x=>x.repo===(d.repo||d.repoFullName))||{}).score ?? 0; dScore.textContent = String(score); dScore.className = 'score-val ' + scoreClass(score); }
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v ?? 0); };
    const m2 = d.counts || d.stats || d.metrics || {};
    const failCount = Array.isArray(d.failingActions) ? d.failingActions.length : (m2.failingActions ?? m2.failingRuns ?? 0);
    setTxt('discord-prs', m2.openPrs ?? 0);
    setTxt('discord-stale-prs', m2.stalePrs ?? 0);
    setTxt('discord-issues', m2.openIssues ?? 0);
    setTxt('discord-stale-issues', m2.staleIssues ?? 0);
    setTxt('discord-unlabeled', m2.unlabeledIssues ?? 0);
    setTxt('discord-actions', failCount);
    const failNames = $('#discord-failing-names');
    if (failNames) {
      const fails = Array.isArray(d.failingActions) ? d.failingActions : [];
      failNames.innerHTML = fails.length ? fails.slice(0,2).map(r=>`<span class="danger">${esc(r.name||r.workflow||'run')}</span> <span class="muted-note">(${esc(r.branch||'-')})</span>`).join('<br>') : `<span class="ok">${esc(lang==='pt-BR'?'nenhuma falha':'no failures')}</span>`;
    }
    const foot = $('#discord-embed-footer'); if (foot) foot.textContent = 'Git Notifier · ' + fmtDate(d.generatedAt);
  }

  // ---------------- interactions ----------------
  function initTabs() {
    const tabs = Array.from(document.querySelectorAll('.demo-tab[data-tab], .tab[data-tab]'));
    const panels = Array.from(document.querySelectorAll('.demo-panel'));
    function activate(name) {
      tabs.forEach(t => { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
      panels.forEach(p => { const on = p.id === 'panel-' + name; p.classList.toggle('active', on); p.hidden = !on; });
    }
    tabs.forEach(t => t.addEventListener('click', () => activate(t.dataset.tab)));
    // keyboard nav
    document.querySelector('.demo-tabs')?.addEventListener('keydown', (e) => {
      const idx = tabs.findIndex(t => t.classList.contains('active'));
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const next = e.key === 'ArrowRight' ? (idx+1)%tabs.length : (idx-1+tabs.length)%tabs.length; tabs[next].focus(); activate(tabs[next].dataset.tab); }
    });
  }

  function initCopy() {
    document.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const sel = btn.getAttribute('data-copy');
      const el = sel ? document.querySelector(sel) : null;
      const text = el ? el.innerText : '';
      if (!text) return;
      try { await navigator.clipboard.writeText(text); showCopied(btn); }
      catch { const ta = document.createElement('textarea'); ta.value = text; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); showCopied(btn); } finally { ta.remove(); } }
    });
  }
  function showCopied(btn) {
    const span = btn.querySelector('span'); const old = span ? span.textContent : btn.textContent;
    if (span) span.textContent = t('copied'); else btn.textContent = t('copied');
    btn.classList.add('copied');
    setTimeout(() => { if (span) span.textContent = t('copy'); else btn.textContent = old; btn.classList.remove('copied'); }, 1400);
  }

  function initLightbox() {
    const lb = $('#lightbox'), img = $('#lightbox-img'), cap = $('#lightbox-cap'), close = $('#lightbox-close');
    if (!lb) return;
    const ALLOWED_LIGHTBOX_IMAGES = new Map([
      ['assets/screenshot-dashboard-real.png', 'assets/screenshot-dashboard-real.png'],
      ['assets/screenshot-discord.png', 'assets/screenshot-discord.png'],
      ['./assets/screenshot-dashboard-real.png', 'assets/screenshot-dashboard-real.png'],
      ['./assets/screenshot-discord.png', 'assets/screenshot-discord.png']
    ]);
    function safeAssetUrl(src) {
      const raw = String(src || '').trim().replace(/\\/g, '/');
      return ALLOWED_LIGHTBOX_IMAGES.get(raw) || '';
    }
    function open(src, caption) {
      const safeSrc = safeAssetUrl(src);
      if (!safeSrc) return;
      img.setAttribute('src', safeSrc);
      img.alt = String(caption || '');
      cap.textContent = String(caption || '');
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      close.focus();
    }
    function shut() { lb.classList.remove('open'); lb.setAttribute('aria-hidden','true'); document.body.style.overflow=''; img.src=''; }
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-lightbox]'); if (b) { e.preventDefault(); open(b.getAttribute('data-lightbox'), b.getAttribute('data-caption')); } });
    close.addEventListener('click', shut);
    lb.addEventListener('click', (e) => { if (e.target === lb) shut(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lb.classList.contains('open')) shut(); });
  }

  function initTour() {
    const steps = [
      { key:'demo', t:'tour.1.t', d:'tour.1.d', target:'#demo' },
      { key:'flow', t:'tour.2.t', d:'tour.2.d', target:'#fluxo' },
      { key:'notif', t:'tour.3.t', d:'tour.3.d', target:'#panel-discord' },
      { key:'dash', t:'tour.4.t', d:'tour.4.d', target:'#panel-dashboard' },
    ];
    let idx = 0;
    const tour = $('#tour'), title = $('#tour-title'), text = $('#tour-text'), stepEl = $('#tour-step'), next = $('#tour-next'), skip = $('#tour-skip');
    function show(i) {
      idx = i; const s = steps[idx];
      // activate relevant tab
      if (s.key === 'dash') document.querySelector('[data-tab="overview"]')?.click();
      if (s.key === 'notif') document.querySelector('[data-tab="discord"]')?.click();
      // scroll target into view
      const target = document.querySelector(s.target);
      if (target) target.scrollIntoView({behavior:'smooth', block:'center'});
      highlight(s.target);
      stepEl.textContent = (idx+1) + '/' + steps.length;
      title.textContent = t(s.t); text.textContent = t(s.d);
      next.textContent = idx === steps.length - 1 ? t('tour.done') : t('tour.next');
      tour.classList.add('open'); tour.setAttribute('aria-hidden','false');
    }
    function highlight(sel) {
      document.querySelectorAll('.tour-highlight').forEach(n=>n.classList.remove('tour-highlight'));
      const el = document.querySelector(sel); if (el) el.classList.add('tour-highlight');
    }
    function close() { tour.classList.remove('open'); tour.setAttribute('aria-hidden','true'); document.querySelectorAll('.tour-highlight').forEach(n=>n.classList.remove('tour-highlight')); }
    next.addEventListener('click', () => { if (idx >= steps.length - 1) close(); else show(idx+1); });
    skip.addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tour.classList.contains('open')) close(); });
    $('#btn-tour').addEventListener('click', () => { show(0); });
  }

  function initReveal() {
    const items = Array.from(document.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) { items.forEach(i=>i.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => { entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: 0.12 });
    items.forEach(i=>io.observe(i));
  }

  function renderAll() {
    renderDashboard();
    renderDigest();
  }

  function initRepoSelect() {
    const sel = $('#demo-repo') || $('#sample-select'); if (!sel) return;
    const cur = sel.value;
    const opts = `<option value="all">${esc(t('dash.repo.all'))}</option>` + state.health.map(h => `<option value="${esc(h.repo)}">${esc(h.repo)}</option>`).join('');
    // only replace if this looks like our dynamic select (or is the demo-repo)
    if (sel.id === 'demo-repo' || sel.options.length <= 2 || sel.dataset.filled === '1') {
      sel.innerHTML = opts;
      sel.dataset.filled = '1';
      if (cur) sel.value = cur;
    }
    if (!sel.dataset.bound) {
      sel.addEventListener('change', () => { renderAll(); syncSimPayload(); renderDiscordPreview(); });
      sel.dataset.bound = '1';
    }
  }

  const SAMPLES = [
    { id:'pr-opened', event:'pull_request', action:'opened', emoji:'🟦', title:'PR aberto: Melhorias na UI do dashboard', repo:'acme/platform',
      body: repo => ({ action:'opened', repository:{ full_name:repo||'acme/platform' }, pull_request:{ number:42, title:'feat: melhora UI do dashboard de saúde', html_url:'https://github.com/acme/platform/pull/42', user:{login:'octocat'}, base:{ref:'main'}, head:{ref:'feat/ui-dashboard'}, additions:184, deletions:32, changed_files:7, requested_reviewers:[{login:'alice'},{login:'bob'}], labels:[{name:'enhancement'},{name:'frontend'}], draft:false, created_at:new Date().toISOString() } }),
      render: (p) => ({ title:`🟦 PR aberto: ${p.pull_request.title}`, meta:`${p.repository.full_name} • #${p.pull_request.number} • ${p.pull_request.user.login}`, fields:[['Base',p.pull_request.base.ref+' ← '+p.pull_request.head.ref],['Diff',`+${p.pull_request.additions} −${p.pull_request.deletions} (${p.pull_request.changed_files} files)`],['Reviewers',p.pull_request.requested_reviewers.map(r=>r.login).join(', ')],['Labels',p.pull_request.labels.map(l=>l.name).join(', ')]], next:(lang==='pt-BR'?'Revisar o PR e confirmar checks.':'Review the PR and confirm checks.') }) },
    { id:'pr-review', event:'pull_request_review', action:'submitted', emoji:'✅', title:'Review aprovado', repo:'acme/platform',
      body: repo => ({ action:'submitted', repository:{full_name:repo||'acme/platform'}, pull_request:{number:42,title:'feat: melhora UI do dashboard de saúde', html_url:'https://github.com/acme/platform/pull/42', user:{login:'octocat'}}, review:{state:'approved', user:{login:'alice'}, body:'LGTM! UI ficou bem mais clara.'} }),
      render: (p) => ({ title:`✅ Review aprovado — PR #${p.pull_request.number}`, meta:`${p.repository.full_name} • reviewer: ${p.review.user.login}`, fields:[['PR',p.pull_request.title],['Estado',p.review.state],['Comentário',p.review.body||'—']], next:(lang==='pt-BR'?'PR pronto para merge (se checks passarem).':'PR ready to merge (if checks pass).') }) },
    { id:'push', event:'push', action:'push', emoji:'📦', title:'Push na main', repo:'acme/infra',
      body: repo => ({ ref:'refs/heads/main', repository:{full_name:repo||'acme/infra'}, pusher:{name:'devbob'}, compare:'https://github.com/acme/infra/compare/abc...def', commits:[{id:'a1b2c3d',message:'fix: ajusta timeout do webhook',author:{name:'devbob'}},{id:'d4e5f6g',message:'chore: atualiza dependências',author:{name:'devbob'}}] }),
      render: (p) => ({ title:`📦 Push em ${p.repository.full_name}`, meta:`${p.ref.replace('refs/heads/','')} • ${p.pusher.name} • ${p.commits.length} commit(s)`, fields:[['Commits',p.commits.map(c=>c.id.slice(0,7)+' '+c.message).join('\n')],['Compare',p.compare]], next:(lang==='pt-BR'?'Acompanhar CI e confirmar deploy.':'Watch CI and confirm deploy.') }) },
    { id:'issue-opened', event:'issues', action:'opened', emoji:'🐛', title:'Issue aberta', repo:'acme/mobile-app',
      body: repo => ({ action:'opened', repository:{full_name:repo||'acme/mobile-app'}, issue:{ number:88, title:'Crash ao abrir notificações no Android 14', html_url:'https://github.com/acme/mobile-app/issues/88', user:{login:'carol'}, labels:[{name:'bug'},{name:'android'},{name:'priority:high'}], assignees:[{login:'devbob'}], body:'App fecha ao tocar em uma notificação push.' } }),
      render: (p) => ({ title:`🐛 Issue aberta: #${p.issue.number} ${p.issue.title}`, meta:`${p.repository.full_name} • ${p.issue.user.login}`, fields:[['Labels',p.issue.labels.map(l=>l.name).join(', ')],['Assignees',p.issue.assignees.map(a=>a.login).join(', ')||'—'],['Descrição',(p.issue.body||'').slice(0,140)]], next:(lang==='pt-BR'?'Triagem: confirmar reprodução e prioridade.':'Triage: confirm repro and priority.') }) },
    { id:'ci-failure', event:'workflow_run', action:'completed', emoji:'🔴', title:'CI falhou (Actions)', repo:'acme/platform',
      body: repo => ({ action:'completed', repository:{full_name:repo||'acme/platform'}, workflow_run:{ name:'CI', conclusion:'failure', head_branch:'main', html_url:'https://github.com/acme/platform/actions/runs/123456', event:'push', actor:{login:'octocat'}, run_number:311, updated_at:new Date().toISOString() } }),
      render: (p) => ({ title:`🔴 Actions falhou: ${p.workflow_run.name}`, meta:`${p.repository.full_name} • ${p.workflow_run.head_branch} • run #${p.workflow_run.run_number}`, fields:[['Conclusão',p.workflow_run.conclusion],['Evento',p.workflow_run.event],['Autor',p.workflow_run.actor.login],['URL',p.workflow_run.html_url]], next:(lang==='pt-BR'?'Abrir logs, identificar falha e corrigir antes do próximo deploy.':'Open logs, identify failure and fix before next deploy.') }) }
  ];

  function getSampleId() {
    const sel = $('#sample-select');
    return (sel && sel.value) || (SAMPLES[0] && SAMPLES[0].id) || 'all';
  }

  function syncSimPayload() {
    const id = getSampleId();
    const sample = SAMPLES.find(s => s.id === id) || SAMPLES[0];
    const repo = currentRepoName() || sample.repo || 'acme/api';
    const payload = sample.body(repo);
    const ta = $('#demo-payload');
    if (ta) ta.value = JSON.stringify(payload, null, 2);
  }

  function renderDiscordPreview() {
    const id = getSampleId();
    const sample = SAMPLES.find(s => s.id === id) || SAMPLES[0];
    const repo = currentRepoName() || sample.repo || 'acme/api';
    let payload;
    try { payload = JSON.parse($('#demo-payload')?.value || '{}'); } catch { payload = sample.body(repo); }
    // if user selected an aggregate sample but payload lacks title, normalize
    if (!payload.title && sample.title) payload.title = sample.title;
    const view = sample.render(payload);
    const body = $('#discord-body');
    if (!body) return;
    const fields = (view.fields||[]).map(([k,v]) => `<div class="embed-field"><div class="embed-field-k">${esc(k)}</div><div class="embed-field-v">${esc(String(v)).replace(/\n/g,'<br>')}</div></div>`).join('');
    body.innerHTML = `
      <div class="embed">
        <div class="embed-accent"></div>
        <div class="embed-main">
          <div class="embed-author">Git Notifier</div>
          <div class="embed-title">${esc(view.title)}</div>
          <div class="embed-meta">${esc(view.meta||'')}</div>
          <div class="embed-fields">${fields}</div>
          <div class="embed-next"><strong>${lang==='pt-BR'?'Próximo passo':'Next step'}:</strong> ${esc(view.next||'')}</div>
          <div class="embed-footer">git-notifier • ${new Date().toLocaleString(lang==='pt-BR'?'pt-BR':'en-US')}</div>
        </div>
      </div>`;
  }

  function initSimulate() {
    const sel = $('#sample-select');
    if (sel) {
      sel.innerHTML = SAMPLES.map(s => `<option value="${s.id}">${esc(s.title)}</option>`).join('');
      if (!sel.dataset.bound) {
        sel.addEventListener('change', () => { syncSimPayload(); renderDiscordPreview(); });
        sel.dataset.bound = '1';
      }
    }
    const bind = (id) => {
      const btn = $(id);
      if (!btn || btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        syncSimPayload();
        renderDiscordPreview();
        const result = $('#demo-result');
        if (result) { result.textContent = (lang==='pt-BR' ? '✅ Evento simulado — preview atualizado.' : '✅ Event simulated — preview updated.'); result.className = 'demo-result ok'; }
        document.querySelector('[data-tab="discord"]')?.click();
        btn.classList.add('pulse'); setTimeout(()=>btn.classList.remove('pulse'), 500);
      });
    };
    bind('#btn-send-demo');
    bind('#btn-hero-demo');
    bind('#btn-simulate');
    syncSimPayload();
    renderDiscordPreview();
  }

  function initDemoButtons() {
    const refresh = $('#demo-refresh') || $('#btn-refresh-data');
    refresh?.addEventListener('click', async () => {
      const btn = refresh; if(btn){ btn.disabled=true; btn.dataset._old = btn.textContent; btn.textContent='…'; }
      await loadData(); initRepoSelect(); renderAll(); setSourceBadge(sourceMode);
      if(btn){ btn.disabled=false; btn.textContent = t('dash.refresh'); }
    });
    const sendDigest = $('#demo-send');
    sendDigest?.addEventListener('click', async () => {
      const btn = sendDigest; if(!btn) return; const old = btn.textContent; btn.disabled=true; btn.textContent='…';
      const name = currentRepoName() || (state.health[0] && state.health[0].repo);
      if (sourceMode === 'live' && name) {
        try { const r = await fetch('/api/digest/send', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({repo:name}) }); if (r.ok) { btn.textContent = lang==='pt-BR' ? 'Enviado!' : 'Sent!'; setTimeout(()=>{btn.textContent=old; btn.disabled=false;}, 1600); return; } } catch(_){}
      }
      btn.textContent = lang==='pt-BR' ? 'Simulado ✓' : 'Simulated ✓';
      setTimeout(()=>{ btn.textContent=old; btn.disabled=false; }, 1600);
    });
  }

  function initLang() {
    $('#btn-lang')?.addEventListener('click', () => {
      lang = lang === 'pt-BR' ? 'en' : 'pt-BR';
      localStorage.setItem('gn-lang', lang);
      applyI18n();
      const sel = $('#demo-repo'); const cur = sel?.value || 'all';
      initRepoSelect(); if (sel) sel.value = cur;
      // rebuild sample labels
      const sampleSel = $('#sample-select'); const sCur = sampleSel?.value;
      if (sampleSel) { sampleSel.innerHTML = SAMPLES.map(s => `<option value="${s.id}">${esc(s.title)}</option>`).join(''); if (sCur) sampleSel.value = sCur; }
      renderAll();
      syncSimPayload();
      renderDiscordPreview();
    });
  }

  // ---------------- boot ----------------
  async function boot() {
    applyI18n();
    initTabs(); initCopy(); initLightbox(); initTour(); initReveal(); initLang(); initDemoButtons();
    await loadData();
    initRepoSelect();
    renderAll();
    setSourceBadge(sourceMode);
    initSimulate();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
