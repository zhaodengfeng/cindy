import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { BUNDLED_CATALOG, buildUserProvider, providerPresetOAuth, providerPresetOAuthRuntimes } from '@cindy/model-providers';
import { isNexusProvider, parseNexusUsage } from '../../../shared/nexusUsage.js';
import { rememberNexusUser } from '../nexusUsageCore.js';
import {
  readProviderAccountUsage, resetProviderAccountUsageForTest, setAccountUsageProviderReader,
  setAccountUsageOAuthReader, setAccountUsageFetch, setAccountUsageOwnerStampReader, setAccountUsageNow,
} from '../provider-account-usage.js';

const preset = BUNDLED_CATALOG.presets!.find(p => p.id === 'fireworks-nexus')!;
const provider = buildUserProvider({
  id: 'credits-pi', name: 'Nexus', auth: { method: 'oauth', oauth: providerPresetOAuth(preset.id)! },
  runtimes: providerPresetOAuthRuntimes(preset),
}, BUNDLED_CATALOG);
const request = { providerId: provider.id };
const start = Date.parse('2027-01-02T00:00:00Z');
const data = {
  monthly: { usedPercent: 32.25, endTime: '2027-02-01T00:00:00Z' },
  rollingWindow: { usedPercent: 79, endTime: '2027-01-02T02:00:00Z' },
};
const parent = 'accounts/demo/users/test';
const verify = () => new Response(null, { headers: {
  'x-fireworks-account-id': 'accounts/demo', 'x-fireworks-developer-email': 'demo@example.test',
} });
const people = (...names: string[]) => Response.json({ users: names.map(name => ({ name })) });
const outbound = vi.fn<typeof fetch>();
let now: number;
let key: string;
let generation: number;
beforeEach(() => {
  resetProviderAccountUsageForTest();
  key = 'fw_example-only';
  generation = 1;
  now = start;
  outbound.mockReset();
  setAccountUsageOwnerStampReader(() => ({ dataOwnerId: 'fixture', generation }));
  setAccountUsageNow(() => now);
  setAccountUsageProviderReader(() => provider);
  setAccountUsageOAuthReader(() => key, async () => { throw Error('no refresh grant'); });
  setAccountUsageFetch(outbound);
});
afterEach(resetProviderAccountUsageForTest);

describe('Nexus subscription on Pi', () => {
  it('uses the existing login without mutation, coalesces queries and caches only the resolved owner in memory', async () => {
    outbound.mockResolvedValueOnce(verify()).mockResolvedValueOnce(people(parent))
      .mockResolvedValueOnce(Response.json(data)).mockResolvedValueOnce(Response.json({ monthly: { usedPercent: 55 } }));
    const [one, two] = await Promise.all([readProviderAccountUsage(request), readProviderAccountUsage({ ...request, agent: 'pi' })]);
    for (const result of [one, two]) {
      expect(result).toMatchObject({ status: 'ready', stale: false, agent: 'pi', snapshot: {
        kind: 'fireworks-nexus-quota', windows: [
          { id: 'rolling', usedPercent: 79, resetsAt: start + 7200000 },
          { id: 'monthly', usedPercent: 32.25, resetsAt: Date.parse(data.monthly.endTime) },
        ],
      } });
      expect(JSON.stringify(result)).not.toMatch(/demo|fw_example|users\/test/);
    }
    expect(outbound.mock.calls.map(([url]) => url)).toEqual([
      'https://api.fireworks.ai/verifyApiKey',
      'https://api.fireworks.ai/v1/accounts/demo/users?filter=email%3D%22demo%40example.test%22&pageSize=2',
      'https://api.fireworks.ai/v1/accounts/demo/users/test/nexusPlanUsage',
    ]);
    for (const [, options] of outbound.mock.calls) expect(options).toMatchObject({
      method: 'GET', redirect: 'error', credentials: 'omit', headers: { Authorization: 'Bearer ' + key },
    });
    await readProviderAccountUsage(request);
    expect(outbound).toHaveBeenCalledTimes(3);
    now += 16000;
    expect(await readProviderAccountUsage({ ...request, forceRefresh: true })).toMatchObject({
      status: 'ready', snapshot: { windows: [{ id: 'monthly', usedPercent: 55 }] },
    });
    expect(outbound).toHaveBeenCalledTimes(4);
  });

  it('can reuse the identity returned during the login itself', async () => {
    rememberNexusUser(key, parent);
    outbound.mockResolvedValueOnce(Response.json(data));
    expect((await readProviderAccountUsage(request)).status).toBe('ready');
    expect(outbound).toHaveBeenCalledTimes(1);
    expect(outbound.mock.calls[0]![0]).toBe('https://api.fireworks.ai/v1/accounts/demo/users/test/nexusPlanUsage');
  });

  it('never uses a platform key, a foreign endpoint, another runtime or an untrusted reader', async () => {
    expect(isNexusProvider(provider, 'pi')).toBe(true);
    expect(isNexusProvider({ ...provider, auth: { method: 'apiKey' } })).toBe(false);
    expect(isNexusProvider({ ...provider, routing: { pi: { ...provider.routing.pi!, upstream: 'https://example.test' } } })).toBe(false);
    expect((await readProviderAccountUsage(request, undefined, false)).status).toBe('unsupported');
    expect((await readProviderAccountUsage({ ...request, agent: 'codex' })).status).toBe('unsupported');
    key = 'other';
    expect(await readProviderAccountUsage(request)).toMatchObject({ status: 'unavailable', error: 'no-credentials' });
    expect(outbound).not.toHaveBeenCalled();
  });

  it.each([[parent, parent], ['accounts/else/users/test'], ['accounts/demo/users/..'], []])('rejects ambiguous or invalid lookups %s', async (...names) => {
    outbound.mockResolvedValueOnce(verify()).mockResolvedValueOnce(people(...names));
    expect(await readProviderAccountUsage(request)).toMatchObject({ status: 'unavailable', error: 'invalid-response' });
    expect(outbound).toHaveBeenCalledTimes(2);
  });

  it('discards replies after owner or credential changes', async () => {
    outbound.mockImplementationOnce(async () => { generation++; return verify(); });
    expect(await readProviderAccountUsage(request)).toMatchObject({ status: 'unavailable', error: 'updating' });
    expect(outbound).toHaveBeenCalledTimes(1);
    rememberNexusUser(key, parent);
    outbound.mockResolvedValueOnce(verify()).mockResolvedValueOnce(people(parent))
      .mockImplementationOnce(async () => { key = 'fw_other'; return Response.json(data); });
    expect(await readProviderAccountUsage(request)).toMatchObject({ status: 'unavailable', error: 'updating' });
    expect(outbound).toHaveBeenCalledTimes(4);
  });

  it('does not log out or show a false full balance when throttled', async () => {
    outbound.mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '120' } }));
    expect(await readProviderAccountUsage(request)).toMatchObject({ status: 'unavailable', error: 'rate-limited' });
    now += 20000;
    expect((await readProviderAccountUsage({ ...request, forceRefresh: true })).status).toBe('unavailable');
    expect(outbound).toHaveBeenCalledTimes(1);
    expect(key).toBe('fw_example-only');
  });

  it('omits absent, expired and invalid meters and keeps zero and overage distinct', () => {
    expect(parseNexusUsage({ monthly: { usedPercent: 0 }, rollingWindow: null }, start).windows).toEqual([
      { id: 'monthly', usedPercent: 0, limited: false, resetsAt: null },
    ]);
    expect(parseNexusUsage({ monthly: { usedPercent: 103 }, rollingWindow: { usedPercent: 0, endTime: '2025-01-01' } }, start).windows)
      .toEqual([{ id: 'monthly', usedPercent: 100, limited: true, resetsAt: null }]);
    for (const invalid of [null, {}, { monthly: { usedPercent: -1 } }, { rollingWindow: { usedPercent: '5' } }])
      expect(() => parseNexusUsage(invalid, start)).toThrow();
  });
});
