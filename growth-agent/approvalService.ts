import crypto from 'crypto';
import { appendActivityLog, computePayloadHash } from './store.ts';
import type {
  AgentSource,
  GrowthState,
  GrowthTask,
  GrowthTaskPayload,
  TaskCategory,
} from './types.ts';

export function createGrowthTask(
  state: GrowthState,
  input: {
    title: string;
    category: TaskCategory;
    sourceAgent: AgentSource;
    priority: 'P0' | 'P1' | 'P2';
    payload: GrowthTaskPayload;
    actor: string;
  }
): GrowthTask {
  const now = new Date().toISOString();
  const title = input.title.trim().slice(0, 180);
  const contentHash = computePayloadHash(title, input.category, input.payload);

  const task: GrowthTask = {
    id: crypto.randomUUID(),
    title,
    category: input.category,
    sourceAgent: input.sourceAgent,
    priority: input.priority,
    status: 'pending_review',
    payload: input.payload,
    contentHash,
    approvedHash: null,
    approvedBy: null,
    approvedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  state.tasks.unshift(task);
  appendActivityLog(state, {
    actor: input.actor,
    action: 'task_created',
    entityType: 'task',
    entityId: task.id,
    details: `Created ${task.priority} task "${task.title}" (${task.category}) with SHA-256 ${contentHash.slice(0, 12)}.`,
  });

  return task;
}

export function verifyTaskIntegrity(task: GrowthTask): boolean {
  const currentHash = computePayloadHash(task.title, task.category, task.payload);
  return currentHash === task.contentHash && (!task.approvedHash || task.approvedHash === currentHash);
}

export function approveTask(
  state: GrowthState,
  taskId: string,
  expectedHash: string,
  adminEmail: string,
  notes?: string
): { ok: true; task: GrowthTask } | { ok: false; status: number; error: string } {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) {
    return { ok: false, status: 404, error: 'Task not found.' };
  }

  const currentHash = computePayloadHash(task.title, task.category, task.payload);
  if (currentHash !== task.contentHash || currentHash !== expectedHash) {
    task.contentHash = currentHash;
    task.approvedHash = null;
    task.status = 'pending_reapproval';
    task.updatedAt = new Date().toISOString();
    appendActivityLog(state, {
      actor: adminEmail,
      action: 'approval_hash_mismatch',
      entityType: 'approval',
      entityId: task.id,
      details: `Approval blocked: payload hash changed since review (${currentHash.slice(0, 12)}). Reset to pending_reapproval.`,
    });
    return {
      ok: false,
      status: 409,
      error: 'Task content changed since last preview. Please re-review the updated payload before approving.',
    };
  }

  task.status = 'approved';
  task.approvedHash = currentHash;
  task.approvedBy = adminEmail;
  task.approvedAt = new Date().toISOString();
  task.updatedAt = task.approvedAt;
  if (notes) task.notes = notes.trim().slice(0, 500);

  appendActivityLog(state, {
    actor: adminEmail,
    action: 'task_approved',
    entityType: 'approval',
    entityId: task.id,
    details: `Approved "${task.title}" with verified SHA-256 ${currentHash.slice(0, 12)}.`,
  });

  return { ok: true, task };
}

export function rejectTask(
  state: GrowthState,
  taskId: string,
  adminEmail: string,
  notes?: string
): { ok: true; task: GrowthTask } | { ok: false; status: number; error: string } {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) {
    return { ok: false, status: 404, error: 'Task not found.' };
  }
  task.status = 'rejected';
  task.approvedHash = null;
  task.approvedBy = null;
  task.approvedAt = null;
  task.updatedAt = new Date().toISOString();
  if (notes) task.notes = notes.trim().slice(0, 500);

  appendActivityLog(state, {
    actor: adminEmail,
    action: 'task_rejected',
    entityType: 'approval',
    entityId: task.id,
    details: `Rejected "${task.title}"${notes ? `: ${notes.trim().slice(0, 120)}` : '.'}`,
  });

  return { ok: true, task };
}

export function updateTaskPayload(
  state: GrowthState,
  taskId: string,
  updates: { title?: string; payload?: Partial<GrowthTaskPayload>; notes?: string },
  adminEmail: string
): { ok: true; task: GrowthTask } | { ok: false; status: number; error: string } {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) {
    return { ok: false, status: 404, error: 'Task not found.' };
  }
  if (typeof updates.title === 'string' && updates.title.trim()) {
    task.title = updates.title.trim().slice(0, 180);
  }
  if (updates.payload) {
    task.payload = {
      ...task.payload,
      ...updates.payload,
    };
  }
  if (typeof updates.notes === 'string') {
    task.notes = updates.notes.trim().slice(0, 500);
  }

  const nextHash = computePayloadHash(task.title, task.category, task.payload);
  const hashChanged = nextHash !== task.contentHash;
  task.contentHash = nextHash;
  task.updatedAt = new Date().toISOString();

  if (hashChanged && task.status === 'approved') {
    task.approvedHash = null;
    task.approvedBy = null;
    task.approvedAt = null;
    task.status = 'pending_reapproval';
    appendActivityLog(state, {
      actor: adminEmail,
      action: 'approval_invalidated',
      entityType: 'approval',
      entityId: task.id,
      details: `Approval automatically invalidated because content hash changed to ${nextHash.slice(0, 12)}.`,
    });
  } else {
    appendActivityLog(state, {
      actor: adminEmail,
      action: 'task_updated',
      entityType: 'task',
      entityId: task.id,
      details: `Updated "${task.title}" (SHA-256 ${nextHash.slice(0, 12)}).`,
    });
  }

  return { ok: true, task };
}
