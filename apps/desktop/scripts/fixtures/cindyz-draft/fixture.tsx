import { useTranslation } from 'react-i18next';
import { ctx, mountPage, subscription } from '../../ui-page/harness';
import { ThemeBrandLockup } from '../../../src/renderer/components/branding/ThemeBrandLockup';
import { PluginUiProvider } from '../../../src/renderer/cindy-brain/PluginUiContributions';
import { ChatInput } from '../../../src/renderer/components/new-chat/ChatInput';
import { useAttachments } from '../../../src/renderer/hooks/useAttachments';
import { cindyLight } from '../../../src/renderer/themes/builtin/cindy-light';
import { cindyDark } from '../../../src/renderer/themes/builtin/cindy-dark';
import { getDefaultVoiceInputSettings } from '../../../src/shared/voiceInputData';

function Draft() {
  const { t } = useTranslation();
  const attachmentState = useAttachments('brand-preview');
  const theme = ctx.case === 'classic' ? null : ctx.theme === 'dark' ? cindyDark : cindyLight;
  return (
    <main className="flex h-screen flex-col justify-center bg-[var(--surface-base)] px-6 text-[var(--text-primary)]">
      <ThemeBrandLockup theme={theme} testId="create-agent-brand-lockup" className="mb-3.5 mr-auto shrink-0" />
      <ChatInput
        placeholder={t('newChat.chatInput.createAgentPlaceholder')}
        runtimeAgentKind="pi" vendorKey="pi" deviceLinkDeviceId={null}
        initialModel="auto" attachmentState={attachmentState}
        hideRuntimeControls showFolderPicker={false} disableAutofocus
        onSend={async () => { throw new Error('The preview must not send messages'); }}
      />
    </main>
  );
}

void mountPage({
  route: '/new',
  host: {
    maker: {
      onSessionCredentialSwitchFailed: subscription('credential-failed'),
      onPiPackagesChanged: subscription('pi-packages'),
      listAgentSkills: async () => ({ success: true, skills: [] }),
      onPluginUiState: subscription('plugin-ui'),
      mcpApps: async () => ({ updates: [] }),
      getGoalStatus: async () => null,
      onGoalStatusChanged: subscription('goal-status'),
      onDesktopCommandTriggered: subscription('desktop-command'),
      onSessionCredentialSwitchApplied: subscription('credential-applied'),
    },
    voiceInput: {
      getDataSnapshot: () => ({ settings: getDefaultVoiceInputSettings('darwin') }),
      onDataChanged: subscription('voice-data'),
      onGlobalShortcutTrigger: subscription('voice-shortcut'),
    },
    ghosts: { listSync: () => ({ ghosts: [] }), onChanged: subscription('ghosts') },
    deviceLink: { onRemotePush: subscription('remote-push') },
  },
  render: () => <PluginUiProvider><Draft /></PluginUiProvider>,
});
