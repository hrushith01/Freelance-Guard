// src/lib/store.js
import { api } from './api.js';

// Cache for contracts (to avoid too many API calls)
let contractsCache = [];
let cacheTimestamp = 0;
const CACHE_DURATION = 5000; // 5 seconds

function nowIso() {
  return new Date().toISOString();
}

export function newId() {
  // For new contracts, the ID will be assigned by the database
  // This is just for temporary local reference before save
  return 'temp_' + String(Date.now()) + '_' + Math.random().toString(36).slice(2, 8);
}

// Async function to list contracts from API
export async function listContractsAsync() {
  try {
    const contracts = await api.listContracts();
    contractsCache = contracts;
    cacheTimestamp = Date.now();
    return contracts.sort((a, b) =>
      (b.updatedAt || '').localeCompare(a.updatedAt || '')
    );
  } catch (error) {
    console.error('Failed to load contracts:', error);
    return contractsCache;
  }
}

// Sync function that returns cached contracts (for backwards compatibility)
export function listContracts() {
  // If cache is fresh, return it
  if (Date.now() - cacheTimestamp < CACHE_DURATION && contractsCache.length > 0) {
    return contractsCache.sort((a, b) =>
      (a.updatedAt || '').localeCompare(b.updatedAt || '')
    );
  }

  // Trigger async load and return current cache
  listContractsAsync().catch(console.error);
  return contractsCache;
}

// Async function to get contract from API
export async function getContractAsync(id) {
  try {
    const contract = await api.getContract(id);
    if (contract) {
      // Update cache
      const idx = contractsCache.findIndex(c => c.id === contract.id);
      if (idx !== -1) {
        contractsCache[idx] = contract;
      } else {
        contractsCache.push(contract);
      }
    }
    return contract;
  } catch (error) {
    console.error('Failed to get contract:', error);
    return null;
  }
}

// Sync function for backwards compatibility - checks cache first
export function getContract(id) {
  // Check cache first
  const cached = contractsCache.find(c => c.id === id || c.id === Number(id));
  if (cached) return cached;

  // Trigger async load
  getContractAsync(id).catch(console.error);
  return null;
}

// Async function to create or update contract
export async function upsertContractAsync(contract) {
  try {
    if (contract.id && !String(contract.id).startsWith('temp_')) {
      // Update existing contract
      const updated = await api.updateContract(contract.id, contract);

      // Update cache
      const idx = contractsCache.findIndex(c => c.id === updated.id);
      if (idx !== -1) {
        contractsCache[idx] = updated;
      } else {
        contractsCache.push(updated);
      }

      return updated;
    } else {
      // Create new contract - this is handled in CreateContract.jsx now
      return contract;
    }
  } catch (error) {
    console.error('Failed to save contract:', error);
    throw error;
  }
}

// Sync wrapper for backwards compatibility
export function upsertContract(contract) {
  // For sync calls, update cache immediately
  const data = {
    createdAt: contract.createdAt || nowIso(),
    updatedAt: nowIso(),
    ...contract
  };

  const idx = contractsCache.findIndex(c => c.id === contract.id);
  if (idx !== -1) {
    contractsCache[idx] = data;
  } else {
    contractsCache.push(data);
  }

  // Trigger async save
  if (contract.id && !String(contract.id).startsWith('temp_')) {
    api.updateContract(contract.id, contract).catch(console.error);
  }

  return data;
}

export function isDeadlineCrossed(deadline) {
  if (!deadline) return false;
  const end = new Date(deadline + 'T23:59:59').getTime();
  return Date.now() > end;
}

export function milestoneStats(contract) {
  const ms = Array.isArray(contract.milestones) ? contract.milestones : [];
  const total = Number(contract.totalAmount || 0);

  const paidAmount = ms.reduce(
    (sum, m) => sum + (m.payoutStatus === 'PAID' ? Number(m.amount || 0) : 0),
    0
  );

  const approvedCount = ms.filter((m) => m.payoutStatus === 'PAID').length;

  const nextToSubmit =
    ms.find(
      (m) =>
        m.payoutStatus !== 'PAID' &&
        (m.status === 'PENDING' || m.status === 'REVISION_REQUESTED')
    ) || null;

  const nextToReview = ms.find((m) => m.status === 'SUBMITTED') || null;

  return { total, paidAmount, approvedCount, nextToSubmit, nextToReview };
}

export function autoExpireUnpaidMilestones(contract) {
  if (!contract?.deadline) return contract;
  if (!isDeadlineCrossed(contract.deadline)) return contract;

  const ms = Array.isArray(contract.milestones) ? contract.milestones : [];
  if (ms.length === 0) return contract;

  let changed = false;

  const updated = ms.map((m) => {
    if (m.payoutStatus === 'PAID') return m;
    if (m.status === 'EXPIRED') return m;

    changed = true;
    return {
      ...m,
      status: 'EXPIRED',
      payoutStatus: 'UNPAID',
      reviewedAt: m.reviewedAt || nowIso(),
      feedback: m.feedback || 'Expired after strict deadline (no extension).'
    };
  });

  if (!changed) return contract;

  const stats = milestoneStats({ ...contract, milestones: updated });
  const status =
    stats.paidAmount === stats.total ? 'COMPLETED' : 'EXPIRED';

  return { ...contract, milestones: updated, status };
}

export function applyAutoExpireRefund() {
  // This will be handled server-side in a real implementation
  // For now, just update local cache
  contractsCache = contractsCache.map((c) => autoExpireUnpaidMilestones(c));
}
