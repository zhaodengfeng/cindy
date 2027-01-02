import { providerOAuthContract, type AgentKind, type Provider } from '@cindy/model-providers';

export const NEXUS_NAME = 'Fireworks Nexus';
export const NEXUS_GATEWAY = 'https://api.fireworks.ai';

export function isNexusProvider(provider?: Provider | null, agent?: AgentKind): boolean {
  if (!provider || (agent && agent !== 'pi') || provider.source !== 'user' || provider.auth?.method !== 'oauth') return false;
  const route = provider.routing?.pi;
  const oauth = provider.auth.oauth;
  return !!route && !route.disabled && route.catalogPresetId === 'fireworks-nexus'
    && route.upstream === NEXUS_GATEWAY + '/inference/v1' && route.wireProtocol === 'openai-chat'
    && typeof oauth?.authorizeUrl === 'string' && typeof oauth.tokenUrl === 'string'
    && typeof oauth.clientId === 'string' && providerOAuthContract(oauth) === 'nexus';
}

export interface NexusUsageSnapshot {
  kind: 'fireworks-nexus-quota';
  windows: Array<{
    id: 'rolling' | 'monthly';
    usedPercent: number;
    limited: boolean;
    resetsAt: number | null;
  }>;
  fetchedAt: number;
}

export function parseNexusUsage(value: unknown, fetchedAt: number): NexusUsageSnapshot {
  const windows: NexusUsageSnapshot['windows'] = [];
  if (!value || typeof value !== 'object') throw new Error('invalid-response');
  const data = value as Record<string, unknown>;
  for (const [field, id] of [['rollingWindow', 'rolling'], ['monthly', 'monthly']] as const) {
    const meter = data[field];
    if (!meter || typeof meter !== 'object') continue;
    const { usedPercent, endTime } = meter as Record<string, unknown>;
    if (typeof usedPercent !== 'number' || !Number.isFinite(usedPercent) || usedPercent < 0) continue;
    const resetsAt = typeof endTime === 'string' ? Date.parse(endTime) : null;
    if (resetsAt !== null && (!Number.isFinite(resetsAt) || resetsAt <= fetchedAt)) continue;
    windows.push({ id, usedPercent: Math.min(usedPercent, 100), limited: usedPercent >= 100, resetsAt });
  }
  if (!windows.length) throw new Error('invalid-response');
  return { kind: 'fireworks-nexus-quota', fetchedAt, windows };
}
