import React, { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  Sparkles,
  SearchCheck,
  CheckCircle2,
  XCircle,
  Activity,
  Settings,
  FileText,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  LogOut
} from 'lucide-react';

interface AdminPanelPageProps {
  onBackToHome: () => void;
  onNavigateAbout: () => void;
}

type AdminTab = 'overview' | 'audit' | 'approvals' | 'studio' | 'logs' | 'settings';

interface AuditFinding {
  id: string;
  scope: 'repo' | 'live';
  severity: 'high' | 'medium' | 'low' | 'info';
  title: string;
  summary: string;
  targetPath: string;
  recommendation: string;
}

interface AuditRun {
  id: string;
  finishedAt: string;
  repoMetrics: {
    toolCount: number;
    blogCount: number;
    localeSitemapCount: number;
    publicEnSitemapUrls: number;
    distEnSitemapUrls: number | null;
    directSlugCount: number;
    netlifyRedirectCount: number;
    publicRedirectsCount: number;
    largestDistChunkKb: number | null;
    largestDistChunkName: string | null;
  };
  findingsCount: { high: number; medium: number; low: number; info: number };
  findings: AuditFinding[];
}

interface GrowthTask {
  id: string;
  title: string;
  category: string;
  priority: 'P0' | 'P1' | 'P2';
  status: string;
  contentHash: string;
  payload: {
    summary: string;
    targetPath: string;
    proposedAction: string;
    outline?: {
      metaTitle: string;
      metaDescription: string;
      sections: Array<{ heading: string }>;
      faqs: Array<{ question: string }>;
      honestDisclosures: string[];
    };
  };
}

interface CostSummary {
  monthSpendUsd: number;
  monthBudgetUsd: number;
  budgetPctUsed: number;
  alert80Pct: boolean;
  todayAiTasks: number;
  dailyTaskCap: number;
  totalCalls: number;
  totalInputTokens: number;
  totalOutputTokens: number;
}

interface OverviewData {
  settings: {
    adminEmail: string;
    defaultModel: 'gemini-helium' | 'gemini-3.5-flash-lite';
    defaultLanguage: 'en' | 'zh';
    dailyTaskCap: number;
    monthlyBudgetUsd: number;
    maxDraftLengthChars: number;
  };
  integrations: {
    geminiApiKeyConfigured: boolean;
    googleSearchConsoleConfigured: boolean;
    ga4DataApiConfigured: boolean;
    githubPublisherConfigured: boolean;
  };
  cost: CostSummary;
  counts: {
    totalTasks: number;
    pendingTasks: number;
    approvedTasks: number;
    auditRuns: number;
  };
  latestAudit: AuditRun | null;
  tasks: GrowthTask[];
  activityLogs: Array<{
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    entityType: string;
    details: string;
  }>;
  costRecords: Array<{
    id: string;
    timestamp: string;
    operation: string;
    model: string;
    estimatedInputTokens: number;
    estimatedOutputTokens: number;
    estimatedCostUsd: number;
    success: boolean;
  }>;
}

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({
  onBackToHome,
  onNavigateAbout
}) => {
  // Bearer token stays strictly in React memory (never localStorage or sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authSource, setAuthSource] = useState<'env' | 'claimed' | 'unclaimed' | 'offline' | 'loading'>('loading');
  const [adminEmail, setAdminEmail] = useState('Afzal460@gmail.com');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [snapshot, setSnapshot] = useState<OverviewData | null>(null);
  const [busyMessage, setBusyMessage] = useState('');
  const [banner, setBanner] = useState<{ text: string; isError: boolean } | null>(null);

  // Manual task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState('seo_audit');
  const [taskPriority, setTaskPriority] = useState<'P0' | 'P1' | 'P2'>('P1');
  const [taskTargetPath, setTaskTargetPath] = useState('/');
  const [taskSummary, setTaskSummary] = useState('');

  // Content Studio outline form
  const [outlineTopic, setOutlineTopic] = useState('');
  const [outlineKeyword, setOutlineKeyword] = useState('');
  const [outlineSlug, setOutlineSlug] = useState('edit-pdf-text');
  const [outlineLang, setOutlineLang] = useState<'en' | 'zh'>('en');

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<OverviewData['settings'] | null>(null);

  const showNotice = useCallback((text: string, isError = false) => {
    setBanner({ text, isError });
  }, []);

  const checkAuthStatus = useCallback(async () => {
    setAuthSource('loading');
    setAuthError('');
    try {
      const res = await fetch('/api/growth/auth/status');
      if (!res.ok) {
        setAuthSource('offline');
        return;
      }
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setAuthSource('offline');
        return;
      }
      const data = await res.json();
      setAuthSource(data.authSource || 'env');
      if (data.adminEmail) setAdminEmail(data.adminEmail);
    } catch {
      setAuthSource('offline');
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const apiCall = useCallback(
    async <T,>(path: string, options: RequestInit = {}): Promise<T> => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options.headers as Record<string, string>) || {})
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch(path, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401 && authToken) {
          setAuthToken(null);
          setSnapshot(null);
          checkAuthStatus();
        }
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      return data as T;
    },
    [authToken, checkAuthStatus]
  );

  const refreshOverview = useCallback(async () => {
    const data = await apiCall<OverviewData>('/api/growth/overview');
    setSnapshot(data);
    setSettingsDraft(data.settings);
  }, [apiCall]);

  useEffect(() => {
    if (authToken) {
      refreshOverview().catch((err) => showNotice(err.message, true));
    }
  }, [authToken, refreshOverview, showNotice]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    try {
      const endpoint = authSource === 'unclaimed' ? '/api/growth/auth/setup' : '/api/growth/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Sign-in failed.');
      }
      setPasscode('');
      setAuthToken(data.token);
      if (data.adminEmail) setAdminEmail(data.adminEmail);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRunAudit = async (includeLiveCheck: boolean) => {
    setBusyMessage(`Running ${includeLiveCheck ? 'repo + live' : 'repo'} SEO audit ($0)…`);
    try {
      await apiCall('/api/growth/audit/run', {
        method: 'POST',
        body: JSON.stringify({ includeLiveCheck })
      });
      await refreshOverview();
      setActiveTab('audit');
      showNotice('Deterministic SEO audit completed.');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Audit failed', true);
    } finally {
      setBusyMessage('');
    }
  };

  const handleGenerateBriefs = async () => {
    setBusyMessage('Requesting prioritized action briefs from Gemini…');
    try {
      const res = await apiCall<{ createdTasks: GrowthTask[] }>('/api/growth/ai/briefs', {
        method: 'POST'
      });
      await refreshOverview();
      setActiveTab('approvals');
      showNotice(`Created ${res.createdTasks.length} action brief(s) in Approval Center.`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'AI brief generation failed', true);
    } finally {
      setBusyMessage('');
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyMessage('Adding task to Approval Center…');
    try {
      await apiCall('/api/growth/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: taskTitle,
          category: taskCategory,
          priority: taskPriority,
          targetPath: taskTargetPath,
          summary: taskSummary
        })
      });
      setTaskTitle('');
      setTaskSummary('');
      await refreshOverview();
      showNotice('Task queued with SHA-256 verification hash.');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Failed to create task', true);
    } finally {
      setBusyMessage('');
    }
  };

  const handleApproveTask = async (task: GrowthTask) => {
    try {
      await apiCall(`/api/growth/tasks/${task.id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ contentHash: task.contentHash })
      });
      await refreshOverview();
      showNotice(`Approved "${task.title}".`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Approval failed', true);
    }
  };

  const handleRejectTask = async (task: GrowthTask) => {
    try {
      await apiCall(`/api/growth/tasks/${task.id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ notes: 'Rejected via Admin Panel.' })
      });
      await refreshOverview();
      showNotice(`Rejected "${task.title}".`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Rejection failed', true);
    }
  };

  const handleGenerateOutline = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyMessage('Drafting structured guide outline via Gemini…');
    try {
      await apiCall('/api/growth/ai/outline', {
        method: 'POST',
        body: JSON.stringify({
          topic: outlineTopic,
          targetKeyword: outlineKeyword,
          targetToolSlug: outlineSlug,
          language: outlineLang
        })
      });
      setOutlineTopic('');
      setOutlineKeyword('');
      await refreshOverview();
      setActiveTab('approvals');
      showNotice('Guide outline queued in Approval Center.');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Outline generation failed', true);
    } finally {
      setBusyMessage('');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    setBusyMessage('Saving settings…');
    try {
      await apiCall('/api/growth/settings', {
        method: 'PATCH',
        body: JSON.stringify(settingsDraft)
      });
      await refreshOverview();
      showNotice('Admin settings saved.');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Failed to save settings', true);
    } finally {
      setBusyMessage('');
    }
  };

  const severityBadge = (sev: AuditFinding['severity']) => {
    if (sev === 'high') return 'bg-rose-100 text-rose-800 border-rose-300';
    if (sev === 'medium') return 'bg-amber-200 text-amber-950 border-amber-400';
    if (sev === 'low') return 'bg-sky-100 text-sky-900 border-sky-300';
    return 'bg-[#efe5d2] text-[#5c4f3d] border-[#d8c7a8]';
  };

  const statusBadge = (status: string) => {
    if (status === 'approved') return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (status === 'rejected' || status === 'pending_reapproval')
      return 'bg-rose-100 text-rose-800 border-rose-300';
    return 'bg-amber-200 text-amber-950 border-amber-400';
  };

  return (
    <div
      data-adsense-exclude="true"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans text-[#1f1b16]"
    >
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-4 text-xs font-mono">
          <button
            onClick={onNavigateAbout}
            className="text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to About Us</span>
          </button>
          <button
            onClick={onBackToHome}
            className="text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
          >
            All Tools
          </button>
        </div>

        <a
          href="/__growth-admin"
          rel="nofollow"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-500 text-xs font-bold transition-colors"
        >
          <span>Standalone Growth Center</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Main Admin Shell — Warm Yellow & Champagne Theme */}
      <div className="rounded-3xl border-2 border-amber-400 bg-[#fbf7ef] shadow-lg overflow-hidden">
        {/* Yellow Header Strip */}
        <div className="bg-amber-400 px-6 sm:px-8 py-5 border-b border-amber-500/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-slate-950 text-amber-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
                fixpdf Admin Panel &amp; AI Growth Center
              </h1>
              <p className="text-xs font-mono text-amber-950/90">
                Private Supervised Workspace · {adminEmail}
              </p>
            </div>
          </div>

          {authToken && snapshot && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-slate-950/10 border border-slate-950/20 text-xs font-mono font-bold text-slate-950">
                ${snapshot.cost.monthSpendUsd.toFixed(4)} / ${snapshot.cost.monthBudgetUsd.toFixed(2)} mo
              </span>
              <button
                onClick={() => refreshOverview().catch((e) => showNotice(e.message, true))}
                className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white border border-amber-600/30 text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
              <button
                onClick={() => {
                  setAuthToken(null);
                  setSnapshot(null);
                  setBanner(null);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Lock</span>
              </button>
            </div>
          )}
        </div>

        {/* Auth Gate */}
        {!authToken ? (
          <div className="p-6 sm:p-10 max-w-lg mx-auto">
            {authSource === 'loading' && (
              <p className="text-sm text-[#5c4f3d] text-center py-8">
                Checking admin server connection…
              </p>
            )}

            {authSource === 'offline' && (
              <div className="rounded-2xl border border-amber-400 bg-amber-100 p-5 space-y-3 text-amber-950">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>Admin backend is not running on this host</span>
                </div>
                <p className="text-xs leading-relaxed">
                  Static Netlify deploys serve only the public <strong>fixpdf.org</strong> tools so zero private keys or admin APIs are exposed. To use the live AI Growth Center, open this page on your server-backed preview URL (running <code>server.ts</code>).
                </p>
                <button
                  onClick={checkAuthStatus}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-500 text-xs font-bold text-slate-950 cursor-pointer"
                >
                  Retry connection
                </button>
              </div>
            )}

            {(authSource === 'env' || authSource === 'claimed' || authSource === 'unclaimed') && (
              <form
                onSubmit={handleAuthSubmit}
                className="rounded-2xl border border-amber-400 bg-white p-6 space-y-4 shadow-sm"
              >
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <Lock className="w-4 h-4" />
                  <span>
                    {authSource === 'unclaimed'
                      ? 'First-Run Admin Setup'
                      : 'Sign in to Admin Panel'}
                  </span>
                </div>
                <p className="text-xs text-[#5c4f3d] leading-relaxed">
                  {authSource === 'unclaimed'
                    ? `Choose a private admin passcode (min 10 characters) for ${adminEmail}. It is hashed server-side with scrypt and locked after setup.`
                    : `Enter your admin passcode (${authSource === 'env' ? 'configured in Settings > Secrets' : 'claimed server passcode'}). Session tokens live strictly in memory.`}
                </p>
                {authError && (
                  <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-800 font-medium">
                    {authError}
                  </div>
                )}
                <label className="block space-y-1.5 text-xs font-bold text-[#1f1b16]">
                  <span>{authSource === 'unclaimed' ? 'Create passcode' : 'Admin passcode'}</span>
                  <input
                    type="password"
                    required
                    minLength={authSource === 'unclaimed' ? 10 : 1}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter admin passcode"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-sm font-normal focus:outline-none focus:border-amber-500"
                  />
                </label>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-500 text-slate-950 font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  {authBusy
                    ? 'Verifying…'
                    : authSource === 'unclaimed'
                    ? 'Claim Admin Access'
                    : 'Unlock Admin Panel'}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Authenticated Admin Workspace */
          <div className="p-5 sm:p-8 space-y-6">
            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-[#e5d6ba] pb-3">
              {[
                { id: 'overview', label: 'Overview', icon: ShieldCheck },
                { id: 'audit', label: 'SEO Audit', icon: SearchCheck },
                { id: 'approvals', label: `Approvals (${snapshot?.counts.pendingTasks ?? 0})`, icon: CheckCircle2 },
                { id: 'studio', label: 'Content Studio', icon: FileText },
                { id: 'logs', label: 'Activity & Cost', icon: Activity },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as AdminTab)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-500'
                        : 'bg-[#efe5d2] text-[#4b3f2f] border-[#d8c7a8] hover:bg-amber-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {busyMessage && (
              <div className="px-4 py-2.5 rounded-xl bg-amber-100 border border-amber-400 text-xs font-bold text-amber-950">
                {busyMessage}
              </div>
            )}

            {banner && (
              <div
                className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                  banner.isError
                    ? 'bg-rose-50 border-rose-300 text-rose-800'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                }`}
              >
                <span>{banner.text}</span>
                <button
                  onClick={() => setBanner(null)}
                  className="underline cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {!snapshot && (
              <p className="text-sm text-[#5c4f3d]">Loading AI Growth Center data…</p>
            )}

            {/* OVERVIEW */}
            {snapshot && activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-[#e0d0b2] bg-white p-4">
                    <div className="text-xs text-[#62533f] font-semibold">Confirmed SEO Issues</div>
                    <div className="text-2xl font-extrabold mt-1">
                      {snapshot.latestAudit
                        ? snapshot.latestAudit.findingsCount.high + snapshot.latestAudit.findingsCount.medium
                        : '—'}
                    </div>
                    <div className="text-[11px] text-[#62533f]">
                      {snapshot.latestAudit
                        ? `${snapshot.latestAudit.findingsCount.high} high · ${snapshot.latestAudit.findingsCount.medium} medium`
                        : 'Run your first SEO audit'}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#e0d0b2] bg-white p-4">
                    <div className="text-xs text-[#62533f] font-semibold">Awaiting Approval</div>
                    <div className="text-2xl font-extrabold mt-1">{snapshot.counts.pendingTasks}</div>
                    <div className="text-[11px] text-[#62533f]">
                      {snapshot.counts.approvedTasks} approved · {snapshot.counts.totalTasks} total
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#e0d0b2] bg-white p-4">
                    <div className="text-xs text-[#62533f] font-semibold">Sitemap Coverage</div>
                    <div className="text-2xl font-extrabold mt-1">
                      {snapshot.latestAudit ? snapshot.latestAudit.repoMetrics.publicEnSitemapUrls : '—'}
                    </div>
                    <div className="text-[11px] text-[#62533f]">
                      {snapshot.latestAudit
                        ? `${snapshot.latestAudit.repoMetrics.localeSitemapCount} locales · ${snapshot.latestAudit.repoMetrics.toolCount} tools`
                        : 'EN URLs checked via audit'}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#e0d0b2] bg-white p-4">
                    <div className="text-xs text-[#62533f] font-semibold">Monthly AI Spend</div>
                    <div className="text-2xl font-extrabold mt-1">
                      ${snapshot.cost.monthSpendUsd.toFixed(4)}
                    </div>
                    <div className="text-[11px] text-[#62533f]">
                      {snapshot.cost.todayAiTasks}/{snapshot.cost.dailyTaskCap} today · {snapshot.cost.budgetPctUsed}% budget
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-400 bg-amber-100/80 p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-950">Quick Actions</h2>
                    <p className="text-xs text-amber-950/90 mt-0.5">
                      Deterministic audits run for $0. Gemini AI is called only when you click brief or outline generation.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleRunAudit(false)}
                      className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-500 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      Run Repo SEO Audit ($0)
                    </button>
                    <button
                      onClick={() => handleRunAudit(true)}
                      className="px-4 py-2 rounded-xl bg-white hover:bg-amber-50 border border-amber-500 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      Run Repo + Live Check
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    {
                      label: 'Gemini Server API',
                      ok: snapshot.integrations.geminiApiKeyConfigured,
                      desc: snapshot.integrations.geminiApiKeyConfigured
                        ? `Active (${snapshot.settings.defaultModel})`
                        : 'Configure server API key in Settings > Secrets'
                    },
                    {
                      label: 'Google Search Console',
                      ok: snapshot.integrations.googleSearchConsoleConfigured,
                      desc: 'Phase 3: clicks, impressions, CTR & quick wins'
                    },
                    {
                      label: 'GA4 Data API',
                      ok: snapshot.integrations.ga4DataApiConfigured,
                      desc: 'Phase 3: sessions & AI referral events'
                    },
                    {
                      label: 'GitHub PR Publisher',
                      ok: snapshot.integrations.githubPublisherConfigured,
                      desc: 'Phase 4: supervised Pull Requests'
                    }
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[#e0d0b2] bg-white p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#1f1b16]">{item.label}</div>
                        <div className="text-[11px] text-[#62533f]">{item.desc}</div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          item.ok
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-[#efe5d2] text-[#62533f] border-[#d8c7a8]'
                        }`}
                      >
                        {item.ok ? 'Connected' : 'Not configured'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SEO AUDIT */}
            {snapshot && activeTab === 'audit' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#62533f]">
                    {snapshot.latestAudit
                      ? `Last audit: ${new Date(snapshot.latestAudit.finishedAt).toLocaleString()} · ${snapshot.latestAudit.findings.length} finding(s)`
                      : 'No audit run yet.'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleRunAudit(false)}
                      className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-500 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      Run Repo Audit
                    </button>
                    <button
                      onClick={() => handleRunAudit(true)}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#d8c7a8] text-xs font-bold cursor-pointer"
                    >
                      Repo + Live Check
                    </button>
                    <button
                      disabled={!snapshot.latestAudit}
                      onClick={handleGenerateBriefs}
                      className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Turn Findings into AI Briefs</span>
                    </button>
                  </div>
                </div>

                {snapshot.latestAudit && (
                  <div className="space-y-3">
                    {snapshot.latestAudit.findings.length === 0 ? (
                      <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                        No issues detected in the latest deterministic SEO audit.
                      </div>
                    ) : (
                      snapshot.latestAudit.findings.map((f) => (
                        <div key={f.id} className="rounded-xl border border-[#e0d0b2] bg-white p-4 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sm">{f.title}</span>
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-[#efe5d2] border-[#d8c7a8] uppercase">
                                {f.scope}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${severityBadge(f.severity)}`}>
                                {f.severity}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-[#5c4f3d]">{f.summary}</p>
                          <div className="text-[11px] font-mono text-[#62533f]">Target: {f.targetPath}</div>
                          <div className="text-xs font-medium text-[#1f1b16]">Fix: {f.recommendation}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* APPROVAL CENTER */}
            {snapshot && activeTab === 'approvals' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateTask}
                  className="rounded-2xl border border-[#e0d0b2] bg-white p-5 space-y-3"
                >
                  <h2 className="text-sm font-extrabold">Add Manual Review Task</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      placeholder="Task title"
                      className="px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs"
                    />
                    <input
                      type="text"
                      value={taskTargetPath}
                      onChange={(e) => setTaskTargetPath(e.target.value)}
                      placeholder="Target path (e.g. /edit-pdf-text)"
                      className="px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs"
                    />
                    <select
                      value={taskCategory}
                      onChange={(e) => setTaskCategory(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs"
                    >
                      <option value="seo_audit">SEO Audit</option>
                      <option value="redirect_fix">Redirect Fix</option>
                      <option value="sitemap_sync">Sitemap Sync</option>
                      <option value="metadata_upgrade">Metadata Upgrade</option>
                      <option value="content_outline">Content Outline</option>
                      <option value="outreach_draft">Outreach Draft</option>
                    </select>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as 'P0' | 'P1' | 'P2')}
                      className="px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs"
                    >
                      <option value="P0">P0 (Urgent)</option>
                      <option value="P1">P1 (High)</option>
                      <option value="P2">P2 (Normal)</option>
                    </select>
                  </div>
                  <textarea
                    required
                    value={taskSummary}
                    onChange={(e) => setTaskSummary(e.target.value)}
                    placeholder="Summary / proposed action for approval"
                    rows={2}
                    className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-500 text-xs font-bold text-slate-950 cursor-pointer"
                  >
                    Queue for approval
                  </button>
                </form>

                <div className="space-y-3">
                  {snapshot.tasks.length === 0 ? (
                    <div className="rounded-xl border border-[#e0d0b2] bg-white p-4 text-xs text-[#62533f]">
                      Approval queue is empty. Run an audit, draft a guide outline, or add a task above.
                    </div>
                  ) : (
                    snapshot.tasks.map((t) => {
                      const canApprove = t.status === 'pending_review' || t.status === 'pending_reapproval';
                      return (
                        <div key={t.id} className="rounded-xl border border-[#e0d0b2] bg-white p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sm">{t.title}</span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-[#efe5d2] border-[#d8c7a8]">
                                {t.priority}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge(t.status)}`}>
                                {t.status.replace('_', ' ')}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-[#5c4f3d]">{t.payload.summary}</p>
                          <div className="text-[11px] font-mono text-[#62533f]">
                            Target: {t.payload.targetPath} · SHA-256: {t.contentHash.slice(0, 16)}…
                          </div>
                          <div className="flex flex-wrap gap-2 pt-1">
                            {canApprove && (
                              <button
                                onClick={() => handleApproveTask(t)}
                                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 border border-amber-500 text-xs font-bold text-slate-950 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                            )}
                            {t.status !== 'rejected' && (
                              <button
                                onClick={() => handleRejectTask(t)}
                                className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-300 text-xs font-bold text-rose-800 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* CONTENT STUDIO */}
            {snapshot && activeTab === 'studio' && (
              <form
                onSubmit={handleGenerateOutline}
                className="rounded-2xl border border-[#e0d0b2] bg-white p-6 space-y-4 max-w-2xl"
              >
                <div>
                  <h2 className="text-base font-extrabold">Content Studio — Guide Outline Draft</h2>
                  <p className="text-xs text-[#62533f] mt-0.5">
                    Creates a structured Direct Answer + Honest Disclosures outline via server-side Gemini and queues it for approval.
                  </p>
                </div>
                <label className="block space-y-1 text-xs font-bold">
                  <span>Guide topic</span>
                  <input
                    type="text"
                    required
                    value={outlineTopic}
                    onChange={(e) => setOutlineTopic(e.target.value)}
                    placeholder="fixpdf vs Sejda vs Smallpdf: browser-local PDF text editing compared honestly"
                    className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs font-normal"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs font-bold">
                    <span>Target long-tail keyword</span>
                    <input
                      type="text"
                      required
                      value={outlineKeyword}
                      onChange={(e) => setOutlineKeyword(e.target.value)}
                      placeholder="edit pdf text free browser local"
                      className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs font-normal"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-bold">
                    <span>Linked tool slug</span>
                    <input
                      type="text"
                      required
                      value={outlineSlug}
                      onChange={(e) => setOutlineSlug(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs font-normal"
                    />
                  </label>
                </div>
                <label className="block space-y-1 text-xs font-bold max-w-[180px]">
                  <span>Language</span>
                  <select
                    value={outlineLang}
                    onChange={(e) => setOutlineLang(e.target.value as 'en' | 'zh')}
                    className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs font-normal"
                  >
                    <option value="en">English</option>
                    <option value="zh">Simplified Chinese</option>
                  </select>
                </label>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-500 text-xs font-bold text-slate-950 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate Outline &amp; Queue</span>
                </button>
              </form>
            )}

            {/* ACTIVITY & COST */}
            {snapshot && activeTab === 'logs' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#e0d0b2] bg-white p-5 space-y-2.5">
                  <h2 className="text-sm font-extrabold">AI Cost Log</h2>
                  {snapshot.costRecords.length === 0 ? (
                    <p className="text-xs text-[#62533f]">No Gemini API calls made yet ($0.00 spent).</p>
                  ) : (
                    snapshot.costRecords.map((r) => (
                      <div key={r.id} className="rounded-xl border border-[#eee1c7] bg-[#fbf7ef] p-3 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-bold">{r.operation} ({r.model})</div>
                          <div className="text-[11px] font-mono text-[#62533f]">
                            ~{r.estimatedInputTokens}/{r.estimatedOutputTokens} tok
                          </div>
                        </div>
                        <span className="font-mono font-bold">${r.estimatedCostUsd.toFixed(6)}</span>
                      </div>
                    ))
                  )}
                </div>
                <div className="rounded-2xl border border-[#e0d0b2] bg-white p-5 space-y-2.5">
                  <h2 className="text-sm font-extrabold">Activity Trail</h2>
                  {snapshot.activityLogs.length === 0 ? (
                    <p className="text-xs text-[#62533f]">No activity recorded yet.</p>
                  ) : (
                    snapshot.activityLogs.slice(0, 20).map((l) => (
                      <div key={l.id} className="rounded-xl border border-[#eee1c7] bg-[#fbf7ef] p-3 text-xs space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">{l.action}</span>
                          <span className="text-[10px] font-mono text-[#62533f]">
                            {new Date(l.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="text-[#5c4f3d]">{l.details}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {snapshot && settingsDraft && activeTab === 'settings' && (
              <form
                onSubmit={handleSaveSettings}
                className="rounded-2xl border border-[#e0d0b2] bg-white p-6 space-y-4 max-w-xl"
              >
                <h2 className="text-base font-extrabold">Budget &amp; Model Settings</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs font-bold">
                    <span>Default Gemini model</span>
                    <select
                      value={settingsDraft.defaultModel}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          defaultModel: e.target.value as 'gemini-helium' | 'gemini-3.5-flash-lite'
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs font-normal"
                    >
                      <option value="gemini-helium">gemini-helium (recommended)</option>
                      <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (lowest cost)</option>
                    </select>
                  </label>
                  <label className="block space-y-1 text-xs font-bold">
                    <span>Default language</span>
                    <select
                      value={settingsDraft.defaultLanguage}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          defaultLanguage: e.target.value as 'en' | 'zh'
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs font-normal"
                    >
                      <option value="en">English</option>
                      <option value="zh">Simplified Chinese</option>
                    </select>
                  </label>
                  <label className="block space-y-1 text-xs font-bold">
                    <span>Daily AI task cap</span>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={settingsDraft.dailyTaskCap}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, dailyTaskCap: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs font-normal"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-bold">
                    <span>Monthly spend limit (USD)</span>
                    <input
                      type="number"
                      step="0.5"
                      min={0.5}
                      max={200}
                      value={settingsDraft.monthlyBudgetUsd}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, monthlyBudgetUsd: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#d8c7a8] bg-[#fbf7ef] text-xs font-normal"
                    />
                  </label>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-100 border border-amber-400 text-xs font-semibold text-amber-950">
                  Supervised Autonomy Lock: ON (Administrator approval required before any production action).
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-500 text-xs font-bold text-slate-950 cursor-pointer"
                >
                  Save settings
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
