import express from 'express';
import fs from 'fs';
import path from 'path';
import { generateActionBriefsFromAudit, generateBlogOutlineDraft, isGeminiConfigured } from './aiProvider.ts';
import { approveTask, createGrowthTask, rejectTask, updateTaskPayload } from './approvalService.ts';
import {
  getAuthSource,
  handleAdminLogin,
  handleClaimInitialPasscode,
  requireGrowthAdmin,
  type AuthedRequest,
} from './auth.ts';
import { getCostSummary } from './costTracker.ts';
import { runDeterministicSeoAudit } from './seoAuditService.ts';
import { appendActivityLog, loadState, mutateState } from './store.ts';
import type { IntegrationStatus, TaskCategory } from './types.ts';

const UI_DIR = path.resolve(process.cwd(), 'growth-agent', 'ui');

function getIntegrationsStatus(): IntegrationStatus {
  return {
    geminiApiKeyConfigured: isGeminiConfigured(),
    googleSearchConsoleConfigured: Boolean(process.env.GSC_CREDENTIALS_JSON?.trim()),
    ga4DataApiConfigured: Boolean(process.env.GA4_PROPERTY_ID?.trim()),
    githubPublisherConfigured: Boolean(process.env.GITHUB_PR_TOKEN?.trim()),
    adsenseApiConfigured: Boolean(process.env.ADSENSE_API_CREDENTIALS?.trim()),
    adminPasscodeSource: getAuthSource(),
  };
}

function setAdminSecurityHeaders(res: express.Response): void {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

export function createGrowthRouter(): express.Router {
  const router = express.Router();

  // Strictly block wildcard CORS and parse JSON safely
  router.use('/api/growth', express.json({ limit: '128kb' }), (_req, res, next) => {
    setAdminSecurityHeaders(res);
    next();
  });

  // Private admin UI (HTML + JS served directly from growth-agent/ui, never bundled in public dist/)
  router.get('/__growth-admin', (_req, res) => {
    setAdminSecurityHeaders(res);
    const htmlPath = path.join(UI_DIR, 'index.html');
    if (!fs.existsSync(htmlPath)) {
      res.status(404).send('Admin UI not found.');
      return;
    }
    res.sendFile(htmlPath);
  });

  router.get('/__growth-admin/admin.js', (_req, res) => {
    setAdminSecurityHeaders(res);
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    const jsPath = path.join(UI_DIR, 'admin.js');
    if (!fs.existsSync(jsPath)) {
      res.status(404).send('');
      return;
    }
    res.sendFile(jsPath);
  });

  // Public auth bootstrap status (exposes zero secrets or operational data)
  router.get('/api/growth/auth/status', (_req, res) => {
    res.json({
      authSource: getAuthSource(),
      adminEmail: 'Afzal460@gmail.com',
    });
  });

  router.post('/api/growth/auth/setup', handleClaimInitialPasscode);
  router.post('/api/growth/auth/login', handleAdminLogin);

  // All operational endpoints require a verified admin bearer session
  router.get('/api/growth/overview', requireGrowthAdmin, (_req: AuthedRequest, res) => {
    const state = loadState();
    const latestAudit = state.auditRuns[0] ?? null;
    const cost = getCostSummary(state);
    const pendingTasks = state.tasks.filter(
      (t) => t.status === 'pending_review' || t.status === 'pending_reapproval'
    ).length;
    const approvedTasks = state.tasks.filter((t) => t.status === 'approved').length;

    res.json({
      settings: state.settings,
      integrations: getIntegrationsStatus(),
      cost,
      counts: {
        totalTasks: state.tasks.length,
        pendingTasks,
        approvedTasks,
        auditRuns: state.auditRuns.length,
        activityLogs: state.activityLogs.length,
      },
      latestAudit,
      tasks: state.tasks.slice(0, 60),
      activityLogs: state.activityLogs.slice(0, 80),
      costRecords: state.costRecords.slice(0, 40),
    });
  });

  // Run deterministic SEO Audit ($0 AI cost)
  router.post('/api/growth/audit/run', requireGrowthAdmin, async (req: AuthedRequest, res) => {
    try {
      const includeLiveCheck = Boolean(req.body?.includeLiveCheck);
      const auditRun = await runDeterministicSeoAudit({ includeLiveCheck });
      const adminEmail = req.growthAdmin || 'Afzal460@gmail.com';

      mutateState((state) => {
        state.auditRuns.unshift(auditRun);
        appendActivityLog(state, {
          actor: adminEmail,
          action: 'seo_audit_completed',
          entityType: 'audit',
          entityId: auditRun.id,
          details: `Deterministic ${includeLiveCheck ? 'repo + live' : 'repo'} audit finished: ${auditRun.findingsCount.high} high, ${auditRun.findingsCount.medium} medium, ${auditRun.findingsCount.low} low findings.`,
        });
      });

      res.json({ auditRun });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SEO audit failed';
      res.status(500).json({ error: msg });
    }
  });

  // Convert latest audit findings into Gemini-prioritized action briefs (pending admin approval)
  router.post('/api/growth/ai/briefs', requireGrowthAdmin, async (req: AuthedRequest, res) => {
    const state = loadState();
    const audit = state.auditRuns[0];
    if (!audit) {
      res.status(400).json({ error: 'Run a deterministic SEO audit first before generating AI briefs.' });
      return;
    }

    const result = await generateActionBriefsFromAudit(state, audit);
    if (!result.ok) {
      mutateState((s) => {
        s.costRecords = state.costRecords;
        appendActivityLog(s, {
          actor: req.growthAdmin || 'Afzal460@gmail.com',
          action: 'ai_briefs_failed',
          entityType: 'ai',
          details: result.error,
        });
      });
      res.status(result.status).json({ error: result.error });
      return;
    }

    const adminEmail = req.growthAdmin || 'Afzal460@gmail.com';
    const created = mutateState((s) => {
      s.costRecords = state.costRecords;
      return result.drafts.map((d) =>
        createGrowthTask(s, {
          title: d.title,
          category: d.category,
          sourceAgent: 'seo_intelligence',
          priority: d.priority,
          payload: d.payload,
          actor: adminEmail,
        })
      );
    });

    res.json({ model: result.model, createdTasks: created, cost: getCostSummary(loadState()) });
  });

  // Generate structured Content Studio guide outline via server-side Gemini
  router.post('/api/growth/ai/outline', requireGrowthAdmin, async (req: AuthedRequest, res) => {
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
    const targetKeyword = typeof req.body?.targetKeyword === 'string' ? req.body.targetKeyword.trim() : '';
    const targetToolSlug =
      typeof req.body?.targetToolSlug === 'string' ? req.body.targetToolSlug.trim() : 'edit-pdf-text';
    const language: 'en' | 'zh' = req.body?.language === 'zh' ? 'zh' : 'en';

    if (topic.length < 5 || targetKeyword.length < 3) {
      res.status(400).json({ error: 'Provide both a topic (min 5 chars) and a target keyword.' });
      return;
    }

    const state = loadState();
    const result = await generateBlogOutlineDraft(state, {
      topic,
      targetKeyword,
      targetToolSlug,
      language,
    });

    if (!result.ok) {
      mutateState((s) => {
        s.costRecords = state.costRecords;
        appendActivityLog(s, {
          actor: req.growthAdmin || 'Afzal460@gmail.com',
          action: 'ai_outline_failed',
          entityType: 'ai',
          details: result.error,
        });
      });
      res.status(result.status).json({ error: result.error });
      return;
    }

    const adminEmail = req.growthAdmin || 'Afzal460@gmail.com';
    const task = mutateState((s) => {
      s.costRecords = state.costRecords;
      return createGrowthTask(s, {
        title: result.draft.title,
        category: result.draft.category,
        sourceAgent: 'content_studio',
        priority: result.draft.priority,
        payload: result.draft.payload,
        actor: adminEmail,
      });
    });

    res.json({ model: result.model, task, cost: getCostSummary(loadState()) });
  });

  // Manual task creation in queue
  router.post('/api/growth/tasks', requireGrowthAdmin, (req: AuthedRequest, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim() : '';
    const targetPath = typeof req.body?.targetPath === 'string' ? req.body.targetPath.trim() : '/';
    const proposedAction =
      typeof req.body?.proposedAction === 'string' ? req.body.proposedAction.trim() : '';
    const priority: 'P0' | 'P1' | 'P2' =
      req.body?.priority === 'P0' || req.body?.priority === 'P2' ? req.body.priority : 'P1';
    const allowedCategories: TaskCategory[] = [
      'seo_audit',
      'content_outline',
      'redirect_fix',
      'metadata_upgrade',
      'sitemap_sync',
      'bundle_hygiene',
      'outreach_draft',
      'campaign_brief',
    ];
    const category: TaskCategory = allowedCategories.includes(req.body?.category)
      ? req.body.category
      : 'seo_audit';

    if (!title || !summary) {
      res.status(400).json({ error: 'Title and summary are required.' });
      return;
    }

    const adminEmail = req.growthAdmin || 'Afzal460@gmail.com';
    const task = mutateState((state) =>
      createGrowthTask(state, {
        title,
        category,
        sourceAgent: 'admin_manual',
        priority,
        payload: {
          summary: summary.slice(0, 1000),
          targetPath: targetPath.slice(0, 200),
          proposedAction: (proposedAction || summary).slice(0, 2000),
        },
        actor: adminEmail,
      })
    );

    res.status(201).json({ task });
  });

  // Edit task payload (automatically invalidates approval if hash changes)
  router.patch('/api/growth/tasks/:id', requireGrowthAdmin, (req: AuthedRequest, res) => {
    const adminEmail = req.growthAdmin || 'Afzal460@gmail.com';
    const result = mutateState((state) =>
      updateTaskPayload(
        state,
        String(req.params.id),
        {
          title: typeof req.body?.title === 'string' ? req.body.title : undefined,
          notes: typeof req.body?.notes === 'string' ? req.body.notes : undefined,
          payload:
            req.body?.payload && typeof req.body.payload === 'object' ? req.body.payload : undefined,
        },
        adminEmail
      )
    );
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ task: result.task });
  });

  // Approve task (strict SHA-256 contentHash check)
  router.post('/api/growth/tasks/:id/approve', requireGrowthAdmin, (req: AuthedRequest, res) => {
    const expectedHash = typeof req.body?.contentHash === 'string' ? req.body.contentHash.trim() : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes : undefined;
    if (!expectedHash) {
      res.status(400).json({ error: 'contentHash is required to verify payload integrity.' });
      return;
    }
    const adminEmail = req.growthAdmin || 'Afzal460@gmail.com';
    const result = mutateState((state) =>
      approveTask(state, String(req.params.id), expectedHash, adminEmail, notes)
    );
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ task: result.task });
  });

  // Reject task
  router.post('/api/growth/tasks/:id/reject', requireGrowthAdmin, (req: AuthedRequest, res) => {
    const notes = typeof req.body?.notes === 'string' ? req.body.notes : undefined;
    const adminEmail = req.growthAdmin || 'Afzal460@gmail.com';
    const result = mutateState((state) =>
      rejectTask(state, String(req.params.id), adminEmail, notes)
    );
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ task: result.task });
  });

  // Update settings (budget caps, default model, schedule toggles; approval gate stays locked ON)
  router.patch('/api/growth/settings', requireGrowthAdmin, (req: AuthedRequest, res) => {
    const adminEmail = req.growthAdmin || 'Afzal460@gmail.com';
    const updated = mutateState((state) => {
      if (req.body?.defaultModel === 'gemini-helium' || req.body?.defaultModel === 'gemini-3.5-flash-lite') {
        state.settings.defaultModel = req.body.defaultModel;
      }
      if (req.body?.defaultLanguage === 'en' || req.body?.defaultLanguage === 'zh') {
        state.settings.defaultLanguage = req.body.defaultLanguage;
      }
      if (typeof req.body?.dailyTaskCap === 'number' && Number.isFinite(req.body.dailyTaskCap)) {
        state.settings.dailyTaskCap = Math.max(1, Math.min(200, Math.round(req.body.dailyTaskCap)));
      }
      if (typeof req.body?.monthlyBudgetUsd === 'number' && Number.isFinite(req.body.monthlyBudgetUsd)) {
        state.settings.monthlyBudgetUsd = Math.max(0.5, Math.min(200, Number(req.body.monthlyBudgetUsd)));
      }
      if (typeof req.body?.maxDraftLengthChars === 'number' && Number.isFinite(req.body.maxDraftLengthChars)) {
        state.settings.maxDraftLengthChars = Math.max(1000, Math.min(12000, Math.round(req.body.maxDraftLengthChars)));
      }
      if (typeof req.body?.allowLiveAuditByDefault === 'boolean') {
        state.settings.allowLiveAuditByDefault = req.body.allowLiveAuditByDefault;
      }
      if (req.body?.automationSchedules && typeof req.body.automationSchedules === 'object') {
        const s = req.body.automationSchedules;
        if (typeof s.dailyHealthCheck === 'boolean') state.settings.automationSchedules.dailyHealthCheck = s.dailyHealthCheck;
        if (typeof s.weeklySeoDigest === 'boolean') state.settings.automationSchedules.weeklySeoDigest = s.weeklySeoDigest;
        if (typeof s.monthlyGrowthReport === 'boolean') state.settings.automationSchedules.monthlyGrowthReport = s.monthlyGrowthReport;
      }
      // Production approval gate is permanently locked ON in Phase 1
      state.settings.requireApprovalForProduction = true;

      appendActivityLog(state, {
        actor: adminEmail,
        action: 'settings_updated',
        entityType: 'settings',
        details: `Updated settings (model=${state.settings.defaultModel}, cap=${state.settings.dailyTaskCap}/day, budget=$${state.settings.monthlyBudgetUsd.toFixed(2)}/mo).`,
      });
      return state.settings;
    });

    res.json({ settings: updated, cost: getCostSummary(loadState()) });
  });

  return router;
}
