import assert from 'node:assert/strict';
import composer from '../companion-composer/ui-page.mjs';

export default {
  name: 'cindyz-draft',
  entry: './fixture.tsx',
  viewport: { width: 760, height: 340 },
  real: 'ThemeBrandLockup, ChatInput, Tiptap placeholder, desktop resources and localized greeting',
  notCovered: 'Only the branding and composer are mounted. No device, user profile, model calls or message delivery.',
  stubs: composer.stubs,
  cases: {
    default: { about: 'Personal theme and greeting' },
    classic: { about: 'Default artwork when the theme has no custom brand' },
  },
  async check(page, ui) {
    const header = page.getByTestId('create-agent-brand-lockup');
    await header.waitFor();
    assert.equal(await header.getByRole('img', { name: 'CindyZ', exact: true }).count(), 1);
    assert.equal(await header.locator('img').count(), 2);
    await header.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    const greeting = await ui.t('newChat.chatInput.createAgentPlaceholder');
    assert.match(greeting, /CindyZ(?!Z)/);
    const editor = page.locator('[contenteditable="true"]').first();
    await editor.waitFor();
    assert.equal(await editor.getAttribute('aria-label'), greeting);
    assert.equal(await editor.locator('[data-placeholder]').first().getAttribute('data-placeholder'), greeting);
  },
};
