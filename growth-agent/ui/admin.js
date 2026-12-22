(() => {
  'use strict';

  // Bearer token lives strictly in JS memory (never localStorage or sessionStorage)
  let authToken = null;
  let authMode = 'login';
  let currentTab = 'overview';
  let snapshot = null;

  const $ = (id) => document.getElementById(id);

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (key === 'class') node.className = String(val);
      else if (key === 'text') node.textContent = String(val);
      else if (key.startsWith('on') && typeof val === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (val !== false && val !== null && val !== undefined) {
        node.setAttribute(key, String(val));
      }
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function showToast(message, isError = false) {
    const toast = $('toast');
    toast.textContent = message;
    toast.className = `banner ${isError ? 'error' : 'ok'}`;
    toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.add('hidden'), 6000);
  }

  async function api(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && authToken) {
        authToken = null;
        $('app-view').classList.add('hidden');
        $('auth-view').classList.remove('hidden');
        initAuth();
      }
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  async function initAuth() {
    try {
      const status = await api('/api/growth/auth/status');
      const form = $('auth-form');
      const desc = $('auth-description');
      const label = $('auth-label');
      const submit = $('auth-submit');
      const input = $('auth-passcode');

      $('auth-error').classList.add('hidden');
      form.classList.remove('hidden');
      input.value = '';

      if (status.authSource === 'unclaimed') {
        authMode = 'setup';
        desc.textContent = `First-run setup for ${status.adminEmail}. Choose a private admin passcode (min 10 characters). It is hashed server-side with scrypt and locked after setup.`;
        label.textContent = 'Create admin passcode';
        submit.textContent = 'Claim admin access';
        input.setAttribute('minlength', '10');
        input.setAttribute('autocomplete', 'new-password');
      } else {
        authMode = 'login';
        desc.textContent = `Sign in as ${status.adminEmail} (${status.authSource === 'env' ? 'environment passcode' : 'claimed passcode'}).`;
        label.textContent = 'Admin passcode';
        submit.textContent = 'Sign in';
        input.setAttribute('minlength', '1');
        input.setAttribute('autocomplete', 'current-password');
      }
    } catch (err) {
      $('auth-description').textContent = 'Unable to reach admin auth status.';
      $('auth-error').textContent = err.message;
      $('auth-error').classList.remove('hidden');
    }
  }

  $('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const passcode = $('auth-passcode').value.trim();
    const errBox = $('auth-error');
    errBox.classList.add('hidden');
    try {
      const endpoint = authMode === 'setup' ? '/api/growth/auth/setup' : '/api/growth/auth/login';
      const data = await api(endpoint, { method: 'POST', body: JSON.stringify({ passcode }) });
      authToken = data.token;
      $('auth-passcode').value = '';
      $('auth-view').classList.add('hidden');
      $('app-view').classList.remove('hidden');
      $('admin-subtitle').textContent = `Supervised Autonomy • ${data.adminEmail}`;
      await refreshOverview();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
    }
  });

  $('logout-btn').addEventListener('click', () => {
    authToken = null;
    snapshot = null;
    $('app-view').classList.add('hidden');
    $('auth-view').classList.remove('hidden');
    initAuth();
  });

  $('refresh-btn').addEventListener('click', () => {
    refreshOverview().catch((err) => showToast(err.message, true));
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      ['overview', 'audit', 'approvals', 'studio', 'logs', 'settings'].forEach((name) => {
        $(`tab-${name}`).classList.toggle('hidden', name !== currentTab);
      });
      renderAll();
    });
  });

  async function refreshOverview() {
    snapshot = await api('/api/growth/overview');
    const c = snapshot.cost;
    const pill = $('budget-pill');
    pill.textContent = `$${c.monthSpendUsd.toFixed(4)} / $${c.monthBudgetUsd.toFixed(2)} mo`;
    pill.className = `pill ${c.alert80Pct ? 'warn' : 'ok'}`;
    renderAll();
  }

  function pillForStatus(status) {
    if (status === 'approved') return el('span', { class: 'pill ok', text: 'approved' });
    if (status === 'pending_reapproval') return el('span', { class: 'pill danger', text: 're-approval required' });
    if (status === 'rejected') return el('span', { class: 'pill danger', text: 'rejected' });
    return el('span', { class: 'pill warn', text: 'pending review' });
  }

  function pillForSeverity(sev) {
    if (sev === 'high') return el('span', { class: 'pill danger', text: 'HIGH' });
    if (sev === 'medium') return el('span', { class: 'pill warn', text: 'MEDIUM' });
    if (sev === 'low') return el('span', { class: 'pill info', text: 'LOW' });
    return el('span', { class: 'pill', text: 'INFO' });
  }

  function integrationBadge(label, connected, detail) {
    return el('div', { class: 'item row-between' }, [
      el('div', {}, [
        el('div', { style: 'font-weight:700;font-size:13px;', text: label }),
        el('div', { class: 'muted', style: 'font-size:12px;', text: detail }),
      ]),
      el('span', {
        class: `pill ${connected ? 'ok' : ''}`,
        text: connected ? 'Connected' : 'Not configured',
      }),
    ]);
  }

  function renderOverview() {
    const root = $('tab-overview');
    clear(root);
    const { latestAudit, counts, cost, integrations } = snapshot;

    const kpis = el('div', { class: 'grid-4' }, [
      el('div', { class: 'kpi' }, [
        el('div', { class: 'kpi-label', text: 'Confirmed SEO Findings' }),
        el('div', {
          class: 'kpi-value',
          text: latestAudit
            ? String(latestAudit.findingsCount.high + latestAudit.findingsCount.medium)
            : '—',
        }),
        el('div', {
          class: 'kpi-sub',
          text: latestAudit
            ? `${latestAudit.findingsCount.high} high • ${latestAudit.findingsCount.medium} medium`
            : 'Run your first SEO audit',
        }),
      ]),
      el('div', { class: 'kpi' }, [
        el('div', { class: 'kpi-label', text: 'Awaiting Approval' }),
        el('div', { class: 'kpi-value', text: String(counts.pendingTasks) }),
        el('div', { class: 'kpi-sub', text: `${counts.approvedTasks} approved • ${counts.totalTasks} total` }),
      ]),
      el('div', { class: 'kpi' }, [
        el('div', { class: 'kpi-label', text: 'Sitemap Coverage' }),
        el('div', {
          class: 'kpi-value',
          text: latestAudit ? String(latestAudit.repoMetrics.publicEnSitemapUrls) : '—',
        }),
        el('div', {
          class: 'kpi-sub',
          text: latestAudit
            ? `${latestAudit.repoMetrics.localeSitemapCount} locales • ${latestAudit.repoMetrics.toolCount} tools`
            : 'EN URLs verified via audit',
        }),
      ]),
      el('div', { class: 'kpi' }, [
        el('div', { class: 'kpi-label', text: 'AI Spend (Month)' }),
        el('div', { class: 'kpi-value', text: `$${cost.monthSpendUsd.toFixed(4)}` }),
        el('div', {
          class: 'kpi-sub',
          text: `${cost.todayAiTasks}/${cost.dailyTaskCap} calls today • ${cost.budgetPctUsed}% budget`,
        }),
      ]),
    ]);

    const actions = el('div', { class: 'card row-between' }, [
      el('div', {}, [
        el('h2', { text: 'Quick actions' }),
        el('div', {
          class: 'muted',
          text: 'Deterministic audits cost $0. Gemini is only called when you explicitly generate briefs or outlines.',
        }),
      ]),
      el('div', { class: 'row' }, [
        el('button', {
          class: 'primary',
          text: 'Run Repo SEO Audit ($0)',
          onclick: () => runAudit(false),
        }),
        el('button', {
          text: 'Run Repo + Live Check',
          onclick: () => runAudit(true),
        }),
      ]),
    ]);

    const intCard = el('div', { class: 'card' }, [
      el('h2', { text: 'Data & Integration Status' }),
      el('p', {
        class: 'muted',
        text: 'Metrics are never fabricated. Unconfigured integrations remain clearly marked until connected in later phases.',
      }),
      el('div', { class: 'grid-2', style: 'margin-top:12px;' }, [
        integrationBadge(
          'Gemini Server API',
          integrations.geminiApiKeyConfigured,
          integrations.geminiApiKeyConfigured
            ? `Active via server env (${snapshot.settings.defaultModel})`
            : 'Set GEMINI_API_KEY in Settings > Secrets'
        ),
        integrationBadge(
          'Google Search Console',
          integrations.googleSearchConsoleConfigured,
          'Phase 3: clicks, impressions, CTR & quick wins'
        ),
        integrationBadge(
          'GA4 Data API',
          integrations.ga4DataApiConfigured,
          'Phase 3: sessions & AI referral events'
        ),
        integrationBadge(
          'GitHub PR Publisher',
          integrations.githubPublisherConfigured,
          'Phase 4: one-click supervised Pull Requests'
        ),
      ]),
    ]);

    root.append(kpis, actions, intCard);
  }

  async function runAudit(includeLiveCheck) {
    try {
      showToast(`Running deterministic ${includeLiveCheck ? 'repo + live' : 'repo'} SEO audit…`);
      await api('/api/growth/audit/run', {
        method: 'POST',
        body: JSON.stringify({ includeLiveCheck }),
      });
      await refreshOverview();
      showToast('SEO audit completed cleanly.');
      if (currentTab === 'overview') {
        document.querySelector('[data-tab="audit"]').click();
      }
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function generateBriefs() {
    try {
      showToast('Requesting prioritized action briefs from Gemini…');
      const res = await api('/api/growth/ai/briefs', { method: 'POST' });
      await refreshOverview();
      showToast(`Created ${res.createdTasks.length} action brief(s) in Approval Center.`);
      document.querySelector('[data-tab="approvals"]').click();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function renderAudit() {
    const root = $('tab-audit');
    clear(root);
    const audit = snapshot.latestAudit;

    const header = el('div', { class: 'card row-between' }, [
      el('div', {}, [
        el('h2', { text: 'Deterministic SEO Audit Runner' }),
        el('div', {
          class: 'muted',
          text: audit
            ? `Last run: ${new Date(audit.finishedAt).toLocaleString()} • ${audit.findings.length} finding(s)`
            : 'Checks sitemap parity, 301 canonical redirects, llms.txt counts, duplicate slugs, and dist/ hygiene for $0.',
        }),
      ]),
      el('div', { class: 'row' }, [
        el('button', { class: 'primary', text: 'Run Repo Audit', onclick: () => runAudit(false) }),
        el('button', { text: 'Run Repo + Live', onclick: () => runAudit(true) }),
        el('button', {
          text: 'Turn Findings into AI Briefs',
          disabled: !audit,
          onclick: generateBriefs,
        }),
      ]),
    ]);
    root.appendChild(header);

    if (!audit) return;

    const m = audit.repoMetrics;
    const metrics = el('div', { class: 'grid-4' }, [
      el('div', { class: 'kpi' }, [
        el('div', { class: 'kpi-label', text: 'Public / Dist EN Sitemap' }),
        el('div', { class: 'kpi-value', text: `${m.publicEnSitemapUrls} / ${m.distEnSitemapUrls ?? '—'}` }),
        el('div', { class: 'kpi-sub', text: `${m.localeSitemapCount} locale files` }),
      ]),
      el('div', { class: 'kpi' }, [
        el('div', { class: 'kpi-label', text: 'Tools / Guides' }),
        el('div', { class: 'kpi-value', text: `${m.toolCount} / ${m.blogCount}` }),
        el('div', { class: 'kpi-sub', text: `${m.directSlugCount} direct root slugs` }),
      ]),
      el('div', { class: 'kpi' }, [
        el('div', { class: 'kpi-label', text: 'Redirect Rules' }),
        el('div', { class: 'kpi-value', text: `${m.netlifyRedirectCount} / ${m.publicRedirectsCount}` }),
        el('div', { class: 'kpi-sub', text: 'netlify.toml / _redirects' }),
      ]),
      el('div', { class: 'kpi' }, [
        el('div', { class: 'kpi-label', text: 'Largest Dist Chunk' }),
        el('div', { class: 'kpi-value', text: m.largestDistChunkKb ? `${m.largestDistChunkKb} KB` : '—' }),
        el('div', { class: 'kpi-sub', text: m.largestDistChunkName || 'Run build to inspect dist/' }),
      ]),
    ]);
    root.appendChild(metrics);

    const listCard = el('div', { class: 'card stack' }, [
      el('h2', { text: 'Confirmed Technical Findings' }),
      ...(audit.findings.length === 0
        ? [el('div', { class: 'banner ok', text: 'No technical issues detected in the latest deterministic check.' })]
        : audit.findings.map((f) =>
            el('div', { class: 'item stack', style: 'gap:6px;' }, [
              el('div', { class: 'row-between' }, [
                el('div', { style: 'font-weight:700;font-size:14px;', text: f.title }),
                el('div', { class: 'row' }, [
                  el('span', { class: 'pill', text: f.scope }),
                  pillForSeverity(f.severity),
                ]),
              ]),
              el('div', { class: 'muted', text: f.summary }),
              el('div', { class: 'mono muted', text: `Target: ${f.targetPath}` }),
              el('div', { style: 'font-size:13px;', text: `Fix: ${f.recommendation}` }),
            ])
          )),
    ]);
    root.appendChild(listCard);
  }

  function renderApprovals() {
    const root = $('tab-approvals');
    clear(root);

    const formCard = el('div', { class: 'card' }, [
      el('h2', { text: 'Add Manual Review Task' }),
      el('form', {
        class: 'stack',
        onsubmit: async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          try {
            await api('/api/growth/tasks', {
              method: 'POST',
              body: JSON.stringify({
                title: fd.get('title'),
                category: fd.get('category'),
                priority: fd.get('priority'),
                targetPath: fd.get('targetPath'),
                summary: fd.get('summary'),
              }),
            });
            e.target.reset();
            await refreshOverview();
            showToast('Task added to Approval Center with SHA-256 hash.');
          } catch (err) {
            showToast(err.message, true);
          }
        },
      }, [
        el('div', { class: 'grid-2' }, [
          el('label', {}, ['Task title', el('input', { type: 'text', name: 'title', required: true, placeholder: 'Update llms.txt date or metadata' })]),
          el('label', {}, ['Target path', el('input', { type: 'text', name: 'targetPath', value: '/' })]),
        ]),
        el('div', { class: 'grid-2' }, [
          el('label', {}, ['Category', el('select', { name: 'category' }, [
            el('option', { value: 'seo_audit', text: 'SEO Audit' }),
            el('option', { value: 'redirect_fix', text: 'Redirect Fix' }),
            el('option', { value: 'sitemap_sync', text: 'Sitemap Sync' }),
            el('option', { value: 'metadata_upgrade', text: 'Metadata Upgrade' }),
            el('option', { value: 'content_outline', text: 'Content Outline' }),
            el('option', { value: 'outreach_draft', text: 'Outreach Draft' }),
          ])]),
          el('label', {}, ['Priority', el('select', { name: 'priority' }, [
            el('option', { value: 'P0', text: 'P0 (Urgent)' }),
            el('option', { value: 'P1', text: 'P1 (High)', selected: true }),
            el('option', { value: 'P2', text: 'P2 (Normal)' }),
          ])]),
        ]),
        el('label', {}, ['Summary / proposed action', el('textarea', { name: 'summary', required: true, placeholder: 'Describe the exact change for supervised approval.' })]),
        el('div', {}, [el('button', { type: 'submit', class: 'primary', text: 'Queue for approval' })]),
      ]),
    ]);
    root.appendChild(formCard);

    const listCard = el('div', { class: 'card stack' }, [
      el('h2', { text: 'Approval Queue (SHA-256 Verified)' }),
      el('p', {
        class: 'muted',
        text: 'Approvals bind to the exact canonical SHA-256 hash of each task. Any edit automatically invalidates approval and triggers re-review.',
      }),
      ...(snapshot.tasks.length === 0
        ? [el('div', { class: 'banner', text: 'Queue is empty. Run an audit + AI briefs, create a Content Studio outline, or add a manual task above.' })]
        : snapshot.tasks.map((t) => {
            const canApprove = t.status === 'pending_review' || t.status === 'pending_reapproval';
            const outline = t.payload.outline;
            return el('div', { class: 'item stack', style: 'gap:8px;' }, [
              el('div', { class: 'row-between' }, [
                el('div', { style: 'font-weight:700;font-size:15px;', text: t.title }),
                el('div', { class: 'row' }, [
                  el('span', { class: 'pill', text: t.priority }),
                  el('span', { class: 'pill', text: t.category }),
                  pillForStatus(t.status),
                ]),
              ]),
              el('div', { class: 'muted', text: t.payload.summary }),
              el('div', { class: 'mono muted', text: `Target: ${t.payload.targetPath} • SHA-256: ${t.contentHash.slice(0, 16)}…` }),
              el('div', { style: 'font-size:13px;', text: `Proposed action: ${t.payload.proposedAction}` }),
              outline
                ? el('div', { class: 'card', style: 'margin:4px 0 0;padding:12px;background:#fff;' }, [
                    el('div', { style: 'font-weight:700;font-size:13px;', text: `Meta Title: ${outline.metaTitle}` }),
                    el('div', { class: 'muted', style: 'font-size:12px;margin:4px 0;', text: outline.metaDescription }),
                    el('div', { style: 'font-size:12px;font-weight:600;', text: `Sections (${outline.sections.length}) • FAQs (${outline.faqs.length}) • Disclosures (${outline.honestDisclosures.length})` }),
                    el('ul', { class: 'clean' }, outline.sections.map((s) => el('li', { text: s.heading }))),
                  ])
                : null,
              el('div', { class: 'row' }, [
                canApprove
                  ? el('button', {
                      class: 'primary',
                      text: 'Approve (verify hash)',
                      onclick: async () => {
                        try {
                          await api(`/api/growth/tasks/${t.id}/approve`, {
                            method: 'POST',
                            body: JSON.stringify({ contentHash: t.contentHash }),
                          });
                          await refreshOverview();
                          showToast(`Approved "${t.title}".`);
                        } catch (err) {
                          showToast(err.message, true);
                        }
                      },
                    })
                  : null,
                t.status !== 'rejected'
                  ? el('button', {
                      class: 'danger',
                      text: 'Reject',
                      onclick: async () => {
                        try {
                          await api(`/api/growth/tasks/${t.id}/reject`, {
                            method: 'POST',
                            body: JSON.stringify({ notes: 'Rejected by admin review.' }),
                          });
                          await refreshOverview();
                          showToast(`Rejected "${t.title}".`);
                        } catch (err) {
                          showToast(err.message, true);
                        }
                      },
                    })
                  : null,
              ]),
            ]);
          })),
    ]);
    root.appendChild(listCard);
  }

  function renderStudio() {
    const root = $('tab-studio');
    clear(root);

    const card = el('div', { class: 'card' }, [
      el('h2', { text: 'Content Studio — Guide Outline Generator' }),
      el('p', {
        class: 'muted',
        text: 'Generates a structured Direct Answer + Honest Disclosures outline via server-side Gemini and queues it in the Approval Center. Never fabricates metrics or auto-publishes.',
      }),
      el('form', {
        class: 'stack',
        style: 'margin-top:12px;',
        onsubmit: async (e) => {
          e.preventDefault();
          const btn = e.target.querySelector('button[type="submit"]');
          btn.disabled = true;
          const fd = new FormData(e.target);
          try {
            showToast('Drafting structured outline via Gemini…');
            await api('/api/growth/ai/outline', {
              method: 'POST',
              body: JSON.stringify({
                topic: fd.get('topic'),
                targetKeyword: fd.get('targetKeyword'),
                targetToolSlug: fd.get('targetToolSlug'),
                language: fd.get('language'),
              }),
            });
            await refreshOverview();
            showToast('Guide outline created and queued in Approval Center.');
            document.querySelector('[data-tab="approvals"]').click();
          } catch (err) {
            showToast(err.message, true);
          } finally {
            btn.disabled = false;
          }
        },
      }, [
        el('label', {}, [
          'Guide topic',
          el('input', {
            type: 'text',
            name: 'topic',
            required: true,
            placeholder: 'fixpdf vs Sejda vs Smallpdf: browser-local PDF text editing compared honestly',
          }),
        ]),
        el('div', { class: 'grid-2' }, [
          el('label', {}, [
            'Target long-tail keyword',
            el('input', { type: 'text', name: 'targetKeyword', required: true, placeholder: 'edit pdf text free browser local' }),
          ]),
          el('label', {}, [
            'Linked tool slug',
            el('input', { type: 'text', name: 'targetToolSlug', value: 'edit-pdf-text', required: true }),
          ]),
        ]),
        el('label', { style: 'max-width:220px;' }, [
          'Language',
          el('select', { name: 'language' }, [
            el('option', { value: 'en', text: 'English' }),
            el('option', { value: 'zh', text: 'Simplified Chinese' }),
          ]),
        ]),
        el('div', {}, [
          el('button', { type: 'submit', class: 'primary', text: 'Generate outline & queue for approval' }),
        ]),
      ]),
    ]);
    root.appendChild(card);
  }

  function renderLogs() {
    const root = $('tab-logs');
    clear(root);

    const costCard = el('div', { class: 'card stack' }, [
      el('h2', { text: 'AI Usage & Cost Log' }),
      el('div', { class: 'muted', text: `Total calls recorded: ${snapshot.cost.totalCalls} • Est. tokens: ${snapshot.cost.totalInputTokens} in / ${snapshot.cost.totalOutputTokens} out` }),
      ...(snapshot.costRecords.length === 0
        ? [el('div', { class: 'banner', text: 'No Gemini API calls made yet ($0.00 spent).' })]
        : snapshot.costRecords.map((r) =>
            el('div', { class: 'item row-between' }, [
              el('div', {}, [
                el('div', { style: 'font-weight:700;font-size:13px;', text: `${r.operation} (${r.model})` }),
                el('div', { class: 'mono muted', text: `${new Date(r.timestamp).toLocaleString()} • ~${r.estimatedInputTokens}/${r.estimatedOutputTokens} tok` }),
              ]),
              el('span', { class: `pill ${r.success ? 'ok' : 'danger'}`, text: `$${r.estimatedCostUsd.toFixed(6)}` }),
            ])
          )),
    ]);

    const logCard = el('div', { class: 'card stack' }, [
      el('h2', { text: 'Activity & Audit Trail' }),
      ...(snapshot.activityLogs.length === 0
        ? [el('div', { class: 'banner', text: 'No activity recorded yet.' })]
        : snapshot.activityLogs.map((l) =>
            el('div', { class: 'item' }, [
              el('div', { class: 'row-between' }, [
                el('div', { style: 'font-weight:700;font-size:13px;', text: l.action }),
                el('span', { class: 'mono muted', text: new Date(l.timestamp).toLocaleString() }),
              ]),
              el('div', { class: 'muted', style: 'font-size:12px;', text: `${l.actor} • ${l.entityType}` }),
              el('div', { style: 'font-size:13px;margin-top:4px;', text: l.details }),
            ])
          )),
    ]);

    root.append(costCard, logCard);
  }

  function renderSettings() {
    const root = $('tab-settings');
    clear(root);
    const s = snapshot.settings;

    const card = el('div', { class: 'card' }, [
      el('h2', { text: 'Agent Settings & Budget Guardrails' }),
      el('p', {
        class: 'muted',
        text: 'Production approval gating is permanently locked ON. API keys are managed solely in server environment secrets.',
      }),
      el('form', {
        class: 'stack',
        style: 'margin-top:12px;max-width:560px;',
        onsubmit: async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          try {
            await api('/api/growth/settings', {
              method: 'PATCH',
              body: JSON.stringify({
                defaultModel: fd.get('defaultModel'),
                defaultLanguage: fd.get('defaultLanguage'),
                dailyTaskCap: Number(fd.get('dailyTaskCap')),
                monthlyBudgetUsd: Number(fd.get('monthlyBudgetUsd')),
                maxDraftLengthChars: Number(fd.get('maxDraftLengthChars')),
              }),
            });
            await refreshOverview();
            showToast('Settings saved.');
          } catch (err) {
            showToast(err.message, true);
          }
        },
      }, [
        el('div', { class: 'grid-2' }, [
          el('label', {}, ['Default Gemini model', el('select', { name: 'defaultModel' }, [
            el('option', { value: 'gemini-helium', text: 'gemini-helium (recommended)', selected: s.defaultModel === 'gemini-helium' }),
            el('option', { value: 'gemini-3.5-flash-lite', text: 'gemini-3.5-flash-lite (lowest cost)', selected: s.defaultModel === 'gemini-3.5-flash-lite' }),
          ])]),
          el('label', {}, ['Default language', el('select', { name: 'defaultLanguage' }, [
            el('option', { value: 'en', text: 'English', selected: s.defaultLanguage === 'en' }),
            el('option', { value: 'zh', text: 'Simplified Chinese', selected: s.defaultLanguage === 'zh' }),
          ])]),
        ]),
        el('div', { class: 'grid-2' }, [
          el('label', {}, ['Daily AI task cap', el('input', { type: 'number', name: 'dailyTaskCap', min: 1, max: 200, value: s.dailyTaskCap })]),
          el('label', {}, ['Monthly spend limit (USD)', el('input', { type: 'number', name: 'monthlyBudgetUsd', step: '0.5', min: 0.5, max: 200, value: s.monthlyBudgetUsd })]),
        ]),
        el('label', {}, ['Max draft length (chars)', el('input', { type: 'number', name: 'maxDraftLengthChars', min: 1000, max: 12000, value: s.maxDraftLengthChars })]),
        el('div', { class: 'banner ok', text: 'Supervised Autonomy Lock: ON (Administrator approval required before any production action).' }),
        el('div', {}, [el('button', { type: 'submit', class: 'primary', text: 'Save settings' })]),
      ]),
    ]);
    root.appendChild(card);
  }

  function renderAll() {
    if (!snapshot) return;
    if (currentTab === 'overview') renderOverview();
    else if (currentTab === 'audit') renderAudit();
    else if (currentTab === 'approvals') renderApprovals();
    else if (currentTab === 'studio') renderStudio();
    else if (currentTab === 'logs') renderLogs();
    else if (currentTab === 'settings') renderSettings();
  }

  initAuth();
})();
