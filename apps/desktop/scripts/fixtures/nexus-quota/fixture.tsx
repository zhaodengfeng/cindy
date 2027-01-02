import { BUNDLED_CATALOG, buildUserProvider, providerPresetOAuth, providerPresetOAuthRuntimes, type ProviderView } from '@cindy/model-providers';
import { mountPage, subscription } from '../../ui-page/harness';
import { parseNexusUsage } from '../../../src/shared/nexusUsage';
import { ProviderAccountUsageModule } from '../../../src/renderer/components/settings/ProviderAccountUsageModule';
import { TodaySpendChip } from '../../../src/renderer/components/status/TodaySpendChip';
import { ModelSourceDetails, ModelSourceUsageProvider } from '../../../src/renderer/components/new-chat/ModelSourceDetails';

const preset = BUNDLED_CATALOG.presets!.find(p => p.id === 'fireworks-nexus')!;
const provider = {
  ...buildUserProvider({
    id: 'pi-demo', name: 'Fireworks Nexus', auth: { method: 'oauth', oauth: providerPresetOAuth(preset.id)! },
    runtimes: providerPresetOAuthRuntimes(preset),
  }, BUNDLED_CATALOG),
  connected: true,
} as ProviderView;
Object.assign(window, { demoProviders: [provider] });

void mountPage({
  host: ctx => ({
    maker: {
      onProvidersChanged: subscription('providers'),
      fetchProviderAccountUsage: async ({ forceRefresh }: { forceRefresh?: boolean }) => ctx.case === 'unavailable'
        ? { status: 'unavailable', error: 'auth' }
        : { status: 'ready', agent: 'pi', stale: ctx.case === 'stale',
          snapshot: parseNexusUsage({
            rollingWindow: ctx.case === 'monthly' ? null : { usedPercent: forceRefresh ? 24 : 18, endTime: new Date(Date.now() + 8180000).toISOString() },
            monthly: { usedPercent: ctx.case === 'nexus-remaining' ? 97 : 37, endTime: new Date(Date.now() + 1555200000).toISOString() },
          }, Date.now()),
        },
    },
    openExternal: async () => {},
  }),
  render: () => (
    <main className="flex h-screen min-w-0 flex-col gap-6 overflow-auto bg-content-area p-4">
      <ProviderAccountUsageModule provider={provider} />
      <ModelSourceUsageProvider providers={[provider]} scope={{ deviceId: null }}>
        <div data-testid="picker" className="rounded-[var(--radius-lg)] border border-[var(--model-dropdown-border)] bg-[var(--model-dropdown-bg)] p-3">
          <div className="text-14 text-[var(--text-primary)]">Nexus Auto</div>
          <ModelSourceDetails providerId={provider.id} label={provider.name} modelId="auto" agent="pi" />
        </div>
      </ModelSourceUsageProvider>
      <div data-testid="task" className="flex min-w-0 justify-end">
        <TodaySpendChip vendorKey="pi" providerId={provider.id} />
      </div>
    </main>
  ),
});
