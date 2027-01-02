import { createHash } from 'node:crypto';
import { NEXUS_GATEWAY } from '../../shared/nexusUsage.js';

const users = new Map<string, string>();
const id = /^[a-zA-Z0-9_-][a-zA-Z0-9_.@+-]{0,255}$/;
const fingerprint = (key: string) => createHash('sha256').update(key).digest('hex');

function validUser(input: unknown, account?: string): input is string {
  if (typeof input !== 'string') return false;
  const parts = input.split('/');
  return parts.length === 4 && parts[0] === 'accounts' && parts[2] === 'users'
    && id.test(parts[1]!) && id.test(parts[3]!) && (!account || account === parts[1]);
}

export function rememberNexusUser(key: string, user: string): void {
  if (!validUser(user)) return;
  if (users.size >= 32) users.delete(users.keys().next().value!);
  users.set(fingerprint(key), user);
}

export function clearNexusUsers(): void {
  users.clear();
}

export async function requestNexusUsage(
  outbound: typeof fetch,
  key: string,
  signal: AbortSignal,
  readJson: (response: Response) => Promise<unknown>,
  current: () => boolean,
): Promise<Response | null> {
  const get = (path: string) => outbound(NEXUS_GATEWAY + path, {
    method: 'GET', signal, redirect: 'error', credentials: 'omit', cache: 'no-store',
    headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' },
  });
  if (!current()) return null;
  const tag = fingerprint(key);
  let user = users.get(tag);
  if (!user) {
    const verified = await get('/verifyApiKey');
    if (!verified.ok) return verified;
    await verified.body?.cancel();
    const account = verified.headers.get('x-fireworks-account-id')?.trim().replace(/^accounts\//, '');
    const email = verified.headers.get('x-fireworks-developer-email')?.trim();
    if (!account || !id.test(account) || !email || email.length > 320
      || !/^[^"\\\s@]+@[^"\\\s@]+$/.test(email) || !current()) return null;
    const query = new URLSearchParams({ filter: 'email="' + email + '"', pageSize: '2' });
    const lookup = await get('/v1/accounts/' + encodeURIComponent(account) + '/users?' + query);
    if (!lookup.ok) return lookup;
    const payload = await readJson(lookup) as { users?: unknown; nextPageToken?: unknown } | null;
    if (!Array.isArray(payload?.users) || payload.users.length !== 1 || payload.nextPageToken) return null;
    const match = payload.users[0];
    if (!validUser(match?.name, account) || !current()
      || (match.email != null && (typeof match.email !== 'string' || match.email.toLowerCase() !== email.toLowerCase()))) return null;
    user = match.name as string;
    rememberNexusUser(key, user);
  }
  const result = await get('/v1/' + user.split('/').map(encodeURIComponent).join('/') + '/nexusPlanUsage');
  if (result.status === 401 || result.status === 403 || result.status === 404) users.delete(tag);
  return result;
}
