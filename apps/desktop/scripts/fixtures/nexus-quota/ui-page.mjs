import assert from 'node:assert/strict';
import base from '../opencode-go-quota/ui-page.mjs';

export default {
  name: 'nexus-quota',
  entry: './fixture.tsx',
  viewport: { width: 510, height: 470 },
  real: 'Nexus preset, usage parser, settings, picker details, task chip and refresh',
  notCovered: 'Uses synthetic readings. No login, real subscriptions, remote devices or native menu.',
  stubs: {
    ...base.stubs,
    'src/renderer/contexts/AuthContext': base.stubs['src/renderer/contexts/AuthContext'] + ';export const useOptionalAuthDeviceId = () => null; export const useOptionalAuthUser = () => null;',
    'src/renderer/hooks/useAccountUsage': base.stubs['src/renderer/hooks/useAccountUsage'] + ';export const splitCodexAccountUsagePayload = () => null;',
    'src/renderer/hooks/useProviders': 'export const useProviders = () => ({ providers: window.demoProviders });',
  },
  cases: {
    default: { about: 'Pi Auto with both plan windows', data: {} },
    narrow: { about: 'Narrow view', viewport: { width: 320, height: 540 }, data: {} },
    stale: { about: 'The retained reading is labelled stale', data: {} },
    monthly: { about: 'No rolling sessions yet', data: {} },
    unavailable: { about: 'No false zero for a failed request', data: {} },
    'nexus-remaining': { about: 'Low monthly balance in all surfaces', data: {} },
    refresh: { about: 'Refresh one reading manually', data: {} },
  },
  async check(page, ui) {
    const settings = page.getByTestId('provider-usage-module');
    await settings.waitFor();
    if (ui.case === 'unavailable') {
      await settings.getByText(await ui.t('quotaCard.noWindows'), { exact: true }).waitFor();
      assert.equal(await settings.getByRole('progressbar').count(), 0);
    } else {
      const meter = async percent => settings.getByText(percent + '%', { exact: true }).waitFor();
      await meter(ui.case === 'nexus-remaining' ? '3' : '63');
      assert.equal(await settings.getByRole('progressbar').count(), ui.case === 'monthly' ? 1 : 2);
      if (ui.case !== 'monthly') await meter('82');
      if (ui.case === 'stale') await settings.getByText(await ui.t('providerAccountUsage.kimi.stale')).waitFor();
      if (ui.case === 'refresh') {
        await settings.getByRole('button', { name: await ui.t('providerAccountUsage.kimi.refresh'), exact: true }).click();
        await meter('76');
      }
    }
    assert.equal(await settings.getByText(/OpenCode|DeepSeek|Kimi/).count(), 0);
    const visible = !['stale', 'unavailable'].includes(ui.case);
    for (const id of ['picker', 'task']) {
      const element = page.getByTestId(id);
      if (visible) await element.getByText(ui.case === 'nexus-remaining' ? /\b3%/ : /63%/).first().waitFor();
      else assert.doesNotMatch(await element.innerText(), /63%|82%/);
    }
  },
};
