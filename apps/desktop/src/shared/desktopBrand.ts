export const DESKTOP_BRAND_NAME = 'CindyZ';

const localLabels = [
  'newChat.chatInput.createAgentPlaceholder',
  'newChat.chatInput.fullAccessConfirmation.description',
  'newChat.chatInput.modelWindowUnknown.builtin',
  'newChat.homeSuggestions.makePlugin.label',
  'newChat.mediaDownload.source',
  'newChat.modelSelector.remoteBusy',
  'newChat.modelSelector.upstreamApplication.pluginPreparation',
  'newChat.modelSelector.upstreamApplication.pluginPreparationMixed',
  'newChat.permissionSelector',
  'newChat.pluginSetup.error.INLINE_UNAVAILABLE',
  'newChat.sharedProviderCredential.sessionApprovalHint',
  'newChat.workspaceCapsule.guideWorktreeDesc',
  'newChat.workspaceCleanup.badgeUnmanaged',
  'ccAgent.draft.remoteDefaultsLoadFailed',
  'ccAgent.remoteSession.issue.unstable',
  'ccAgent.gitContext.pr.setup.app.finishInBrowser',
  'ccAgent.sidebar.sessionBranches.description',
  'ccAgent.sidebar.projectAction.removeFromSidebar',
  'ccAgent.sidebar.projectAction.removeFromSidebarConfirmTitle',
  'chat.backgroundCommands.footerWork',
  'chat.backgroundCommands.footerMixed',
  'chat.interruptedResumeDialog',
  'chat.systemCard',
  'chat.threadContext.cindyFrom',
  'chat.ghostSummon',
  'chat.errorBanner.codexFallbackMetadataStale',
  'chat.errorBanner.codexFallbackMetadataStaleRecovery',
  'chat.errorBanner.codexSharedAuthLinkUnavailable',
  'pluginTaskWriteAccess',
  'pluginCompanionAnswer.source',
  'rightSidebar.backgroundTasks',
  'rightSidebar.subagents.transcriptUnavailable',
  'featureIntro.project',
  'firstRunGuide.title.new',
  'firstRunGuide.cindy3d.pages.welcome.title',
  'firstRunGuide.intro',
  'firstRunGuide.steps.intro',
  'firstRunGuide.settings.description',
  'firstRunGuide.offerBanner.generic',
  'firstRunGuide.import.body',
  'firstRunGuide.import.tasksHint',
  'firstRunGuide.models.title',
  'onboarding.homeEmptyImport.desc',
  'sidebar.mobileDownload.title',
  'sidebar.nativeBuild.title',
  'sidebar.accountSwitcher.sharedDataRestriction',
  'login.browserCallback',
  'login.stalledInstance',
  'login.quitOtherInstance',
  'login.subagentBoundary.intro',
  'settings.about.storage',
  'settings.about.harnessUpdateDescription',
  'settings.about.harnessUninstallDescription',
  'settings.about.harnessUninstallPartialToast',
  'settings.about.piKernel.restartRequired',
  'settings.about.piKernel.selectedRestart',
  'settings.about.scheduledRelaunchDescription',
  'settings.about.scheduledRelaunchConfirmDescription',
  'settings.about.logUpload',
  'settings.appearance.appIcon.options',
  'settings.appearance.wallpaper.desktopVisibilityHint',
  'settings.appearance.wallpaper.desktopVisibilityHintWindows',
  'settings.builtinTools.plugins.memory.name',
  'settings.builtinTools.source.productTooltip',
  'settings.computerUse.android.connectionGuide.connect.adbNote',
  'settings.computerUse.directControl.permissionGuide.readyDescription',
  'settings.connections.codex.logoutConfirm.description',
  'settings.computerUse.directControl.permissionIntro',
  'settings.devices.description',
  'settings.ghosts.askCindy',
  'settings.ghosts.description',
  'settings.ghosts.reapproval.bodyBuiltinRestart',
  'settings.ghosts.legacyRecovery',
  'settings.ghosts.page.createWithCindy',
  'settings.help.description',
  'settings.help.workflows.description',
  'settings.hostSwitch.description',
  'settings.hostSwitch.confirmAction',
  'settings.hostSwitch.notStarted',
  'settings.memory.maker',
  'settings.memory.entries.disabledNotice',
  'settings.memory.entries.deleteConfirm',
  'settings.memory.entries.changed',
  'settings.memory.agents',
  'settings.memory.agent.resetConfirm.description',
  'settings.memory.tidy.history.reasons.notReady',
  'settings.notifications.sessionEvent',
  'settings.personalization.placeholder',
  'settings.piPackages.status',
  'settings.providers.local',
  'settings.remote.button.autoConnectTip',
  'settings.remote.button.autoConnectClientModeTip',
  'settings.remote.keys.passStorageNote',
  'settings.remote.keys.agentTrouble.fallbackBody',
  'settings.remote.agentError',
  'settings.remote.configDiagnostic',
  'settings.remote.add',
  'settings.remote.toast.codexSyncNoLocal',
  'settings.shortcuts',
  'settings.voiceInput.shortcut.toast.listenerUnavailable',
  'settings.windowBehavior',
  'menubar.headline.emptyHint',
  'menubar.action',
  'menubar.ui',
  'menubar.notify.lowBody',
  'statusDevices.self.action.updateCindy',
  'statusDevices.self.issue.stopped.body',
  'statusDevices.self.issue.unstable.body',
  'statusDevices.self.issue.version',
  'statusDevices.self.lock.ready',
  'regionScreenshot',
  'splash',
  'awayGuard',
  'update.scheduledRelaunch',
  'update.moveToApplications.message',
  'update.translocated.description',
  'update.agentInstall',
  'update.agentAutoUpdate.enableDescription',
  'voiceInputOverlay.codexRequired',
  'legacyMigration',
].map(key => key.split('.'));

type Catalog = Record<string, unknown>;

function isCatalog(value: unknown): value is Catalog {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function label(value: unknown): unknown {
  if (typeof value === 'string') {
    return value.replace(/\{\{appName\}\}|(?<![A-Za-z0-9_@./-])Cindy(?![A-Za-z0-9_/-]|\s*(?:AI\b|Make\b|Host\b|balance\b|credits?\b|quota\b|余额|餘額|账号|帳號|官方|后台服务|後台服務))/g, DESKTOP_BRAND_NAME);
  }
  if (!isCatalog(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, label(child)]));
}

export function withDesktopBrandLabels(bundle: Catalog): Catalog {
  const copy = { ...bundle };
  for (const path of localLabels) {
    let src = bundle;
    let dst = copy;
    for (const [index, key] of path.entries()) {
      const child = src[key];
      if (child === undefined) break;
      if (index === path.length - 1) {
        dst[key] = label(child);
        break;
      }
      if (!isCatalog(child)) break;
      if (child === dst[key]) dst[key] = { ...child };
      dst = dst[key] as Catalog;
      src = child;
    }
  }
  return copy;
}
