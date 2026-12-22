export type Severity = 'high' | 'medium' | 'low' | 'info';

export type TaskStatus =
  | 'pending_review'
  | 'approved'
  | 'pending_reapproval'
  | 'rejected'
  | 'executed'
  | 'archived';

export type TaskCategory =
  | 'seo_audit'
  | 'content_outline'
  | 'redirect_fix'
  | 'metadata_upgrade'
  | 'sitemap_sync'
  | 'bundle_hygiene'
  | 'outreach_draft'
  | 'campaign_brief';

export type AgentSource =
  | 'seo_intelligence'
  | 'keyword_research'
  | 'content_studio'
  | 'competitor_monitor'
  | 'conversion_monetization'
  | 'growth_orchestrator'
  | 'admin_manual';

export interface AuditFinding {
  id: string;
  checkKey: string;
  scope: 'repo' | 'live';
  evidenceType: 'confirmed';
  severity: Severity;
  title: string;
  summary: string;
  targetPath: string;
  recommendation: string;
  measuredValue?: string;
  expectedValue?: string;
}

export interface AuditRun {
  id: string;
  startedAt: string;
  finishedAt: string;
  includeLiveCheck: boolean;
  repoMetrics: {
    toolCount: number;
    blogCount: number;
    localeSitemapCount: number;
    publicEnSitemapUrls: number;
    distEnSitemapUrls: number | null;
    directSlugCount: number;
    netlifyRedirectCount: number;
    publicRedirectsCount: number;
    distJsAssetsCount: number;
    largestDistChunkKb: number | null;
    largestDistChunkName: string | null;
  };
  liveStatus: {
    checked: boolean;
    homeStatus?: number;
    robotsStatus?: number;
    sitemapStatus?: number;
    llmsStatus?: number;
    adsTxtStatus?: number;
    editPdfRedirectStatus?: number;
    editPdfRedirectLocation?: string | null;
    error?: string;
  };
  findingsCount: {
    high: number;
    medium: number;
    low: number;
    info: number;
  };
  findings: AuditFinding[];
}

export interface GrowthTaskPayload {
  summary: string;
  targetPath: string;
  proposedAction: string;
  evidenceRefs?: string[];
  outline?: {
    h1: string;
    metaTitle: string;
    metaDescription: string;
    directAnswer: string;
    targetKeyword: string;
    language: 'en' | 'zh';
    sections: Array<{ heading: string; keyPoints: string[] }>;
    internalLinks: string[];
    honestDisclosures: string[];
    faqs: Array<{ question: string; answer: string }>;
  };
  aiGenerated?: boolean;
  model?: string;
}

export interface GrowthTask {
  id: string;
  title: string;
  category: TaskCategory;
  sourceAgent: AgentSource;
  priority: 'P0' | 'P1' | 'P2';
  status: TaskStatus;
  payload: GrowthTaskPayload;
  contentHash: string;
  approvedHash: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface CostRecord {
  id: string;
  timestamp: string;
  operation: string;
  model: string;
  inputChars: number;
  outputChars: number;
  estimatedInputTokens: number;
  estimatedOutputTokens: number;
  estimatedCostUsd: number;
  success: boolean;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entityType: 'auth' | 'audit' | 'task' | 'approval' | 'ai' | 'settings';
  entityId?: string;
  details: string;
}

export interface GrowthSettings {
  adminEmail: string;
  defaultModel: 'gemini-helium' | 'gemini-3.5-flash-lite';
  defaultLanguage: 'en' | 'zh';
  dailyTaskCap: number;
  monthlyBudgetUsd: number;
  maxDraftLengthChars: number;
  requireApprovalForProduction: true;
  allowLiveAuditByDefault: boolean;
  automationSchedules: {
    dailyHealthCheck: boolean;
    weeklySeoDigest: boolean;
    monthlyGrowthReport: boolean;
  };
}

export interface IntegrationStatus {
  geminiApiKeyConfigured: boolean;
  googleSearchConsoleConfigured: boolean;
  ga4DataApiConfigured: boolean;
  githubPublisherConfigured: boolean;
  adsenseApiConfigured: boolean;
  adminPasscodeSource: 'env' | 'claimed' | 'unclaimed';
}

export interface GrowthState {
  version: number;
  settings: GrowthSettings;
  auditRuns: AuditRun[];
  tasks: GrowthTask[];
  costRecords: CostRecord[];
  activityLogs: ActivityLogEntry[];
}
