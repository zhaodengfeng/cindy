import { app, nativeTheme } from 'electron';
import path from 'node:path';

import { appIconArtwork } from '@cindy/maker-shared/app-icons';
import type { AppearanceSettings } from '../shared/appearanceSettings.js';
import { isCindyZRuntime } from './devCliFlags.js';
import { readAppearanceSettings } from './appearance-settings-store.js';
import { resolveAppThemeIsDark } from './resolved-app-theme.js';

function dockIconPath(icon: AppearanceSettings['appIcon'], dark: boolean): string {
  const artwork = appIconArtwork(icon, dark);
  return artwork ? `app-icons/${artwork}.png` : 'icon-dock.png';
}

let appliedIconPath: string | null = null;

export function applyDockIcon(
  settings: AppearanceSettings = readAppearanceSettings(),
  isDark?: boolean,
): void {
  if (process.platform !== 'darwin' || !app.dock) return;
  if (settings.appIcon === 'default' && app.isPackaged && appliedIconPath === null) return;
  const dark = isDark ?? resolveAppThemeIsDark(nativeTheme.shouldUseDarkColors);
  const relativePath = dockIconPath(settings.appIcon, dark);
  const useCindyZ = settings.appIcon === 'default' && !app.isPackaged
    && isCindyZRuntime(process.resourcesPath);
  const iconPath = useCindyZ
    ? path.join(process.resourcesPath, 'CindyZ.png')
    : app.isPackaged
      ? path.join(process.resourcesPath, relativePath)
      : path.join(__dirname, '../../resources', relativePath);
  if (iconPath === appliedIconPath) return;
  try {
    app.dock.setIcon(iconPath);
    appliedIconPath = iconPath;
  } catch {
  }
}

export function restoreDockIconAfterShow(): void {
  appliedIconPath = null;
  applyDockIcon();
}
