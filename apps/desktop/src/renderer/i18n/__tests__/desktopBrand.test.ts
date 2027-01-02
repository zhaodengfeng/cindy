import { afterAll, describe, expect, it } from 'vitest';
import { withDesktopBrandLabels } from '../../../shared/desktopBrand';
import i18n, { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '../index';

afterAll(async () => {
  await i18n.changeLanguage(DEFAULT_LOCALE);
});

describe('CindyZ desktop display copy', () => {
  it.each(SUPPORTED_LOCALES)('%s greets with the personal name in the empty composer', async locale => {
    await i18n.changeLanguage(locale);
    const greeting = i18n.t('newChat.chatInput.createAgentPlaceholder');
    expect(greeting).toContain('CindyZ');
    expect(greeting).not.toContain('CindyZZ');
    if (locale === 'zh-CN') expect(greeting).toBe('你好，CindyZ！');
    if (locale === 'en') expect(greeting).toBe('Hi CindyZ!');
    expect(i18n.t('firstRunGuide.cindy3d.pages.welcome.title')).toContain('CindyZ');
  });

  it('keeps the phone, accounts, policies, provider and upstream source distinct from local branding', async () => {
    await i18n.changeLanguage('zh-CN');
    expect(i18n.t('settings.windowBehavior.closeBehavior.quit')).toBe('退出 CindyZ');
    expect(i18n.t('settings.ghosts.askCindy.ask')).toBe('问问 CindyZ');
    expect(i18n.t('settings.memory.maker.label')).toBe('CindyZ');
    expect(i18n.t('sidebar.user.downloadMobile')).toBe('下载 Cindy 移动端');
    expect(i18n.t('login.signup.title')).toContain('Cindy 账号');
    expect(i18n.t('login.consentDialog.body')).toContain('Cindy 的以下协议');
    expect(i18n.t('onboarding.connectProvider.cindy.title')).toBe('Cindy AI');
    expect(i18n.t('newChat.homeSuggestions.readOwnSource.prompt')).toContain('github.com/makecindy/cindy');
    expect(i18n.t('settings.notifications.sessionEvent.externalDone', { title: 'Cindy' }))
      .toBe('CindyZ · 任务「Cindy」已完成 ✓');
  });

  it('preserves non-display strings and leaves the original locale bundle alone', () => {
    const bundle = {
      newChat: { chatInput: { createAgentPlaceholder: 'Hello {{appName}}!' } },
      settings: { windowBehavior: { text: 'Cindy / CindyZ / Cindy AI / Cindy Make / Cindy balance / .cindy / /Cindy.app' } },
      other: { text: 'Cindy' },
    };
    const result = withDesktopBrandLabels(bundle);
    expect(result).toMatchObject({
      newChat: { chatInput: { createAgentPlaceholder: 'Hello CindyZ!' } },
      settings: { windowBehavior: { text: 'CindyZ / CindyZ / Cindy AI / Cindy Make / Cindy balance / .cindy / /Cindy.app' } },
    });
    expect(bundle.newChat.chatInput.createAgentPlaceholder).toBe('Hello {{appName}}!');
    expect(result.other).toBe(bundle.other);
    expect(withDesktopBrandLabels(result)).toEqual(result);
  });
});
