import { randomBytes } from 'node:crypto';
import { createServer, type Server, type ServerResponse } from 'node:http';
import { BRAND_NAME } from '@cindy/maker-shared/branding';
import { DESKTOP_BRAND_NAME } from '../shared/desktopBrand.js';

type PersonalWindow = { focus: () => boolean; avatar: string };
let personal: PersonalWindow | undefined;
let listener: Server | undefined;
let starting: Promise<void> | undefined;
let idle: NodeJS.Timeout | undefined;
const ticketBytes = 24;
const ticketLength = String('ticket='.length + ticketBytes * 4 / 3);
const tickets = new Map<string, number>();

export function configurePersonalOAuthWindow(window?: PersonalWindow): void {
  stop();
  personal = window;
}

export function personalOAuthActive(): boolean {
  return !!personal;
}

export function oauthAppName(): string {
  return personal ? DESKTOP_BRAND_NAME : BRAND_NAME;
}

export function oauthAvatar(): string | undefined {
  return personal?.avatar;
}

function stop(): void {
  clearTimeout(idle);
  tickets.clear();
  listener?.close();
  listener?.closeAllConnections();
  listener = undefined;
  starting = undefined;
}

function expireIn(ms: number): void {
  clearTimeout(idle);
  idle = setTimeout(stop, ms);
  idle.unref();
}

function host(): string | undefined {
  const addr = listener?.address();
  return addr && typeof addr === 'object' ? '127.0.0.1:' + addr.port : undefined;
}

export function protectOAuthResponse(res: ServerResponse): void {
  if (!personal) return;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

export async function prepareOAuthReturn(): Promise<void> {
  if (!personal) return;
  expireIn(20 * 60_000);
  if (starting) return starting;
  starting = new Promise<void>(resolve => {
    const server = createServer({ maxHeaderSize: 8192, requestTimeout: 5000 }, (req, res) => {
      const reject = () => res.writeHead(404, { Connection: 'close' }).end();
      if (server !== listener || req.method !== 'POST' || req.url !== '/focus' || req.headers.host !== host()
        || !/^http:\/\/(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(req.headers.origin ?? '')
        || !/^application\/x-www-form-urlencoded(?:;\s*charset=utf-8)?$/i.test(req.headers['content-type'] ?? '')
        || req.headers['content-length'] !== ticketLength || req.headers['transfer-encoding']) {
        reject();
        return;
      }
      let body = '';
      req.setEncoding('utf8');
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        const deadline = tickets.get(body);
        if (server !== listener || !deadline || !tickets.delete(body) || deadline <= Date.now()) {
          reject();
          return;
        }
        let focused = false;
        try { focused = personal?.focus() === true; } catch {}
        res.writeHead(focused ? 204 : 410, { 'Cache-Control': 'no-store', Connection: 'close' }).end();
      });
    });
    listener = server;
    server.unref();
    server.on('error', () => {
      if (listener === server) stop();
      resolve();
    });
    server.listen(0, '127.0.0.1', resolve);
  });
  return starting;
}

export function personalOAuthButton(labelHtml: string): string | undefined {
  if (!personal) return undefined;
  const target = host();
  if (!target) return '';
  const token = randomBytes(ticketBytes).toString('base64url');
  const now = Date.now();
  for (const [key, until] of tickets) if (until <= now || tickets.size >= 24) tickets.delete(key);
  tickets.set('ticket=' + token, now + 5 * 60_000);
  expireIn(20 * 60_000);
  return `<form method="post" action="http://${target}/focus"><input type="hidden" name="ticket" value="${token}"><button type="submit" class="cta">${labelHtml}</button></form>`;
}
