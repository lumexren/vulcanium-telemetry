import {DASHBOARD_HTML} from './dashboard';

interface Env {
  DB: D1Database;
}

interface TelemetryPayload {
  client_id: string | null;
  schema_version: number;
  app_version: string;
  variant: string;
  distro: string;
  kernel: string;
  session_type: string;
  compositor: string;
  gpu_vendor: string;
  gpu_device: string;
  gpu_name: string;
  driver_vendor: string;
  driver_version: string;
  vulkan_api: string;
  backend: string;
  wayland_explicit_sync: string;
  wayland_hdr: string;
  webgpu_status: string;
  software_fallback: number;
  decode_10bit: number;
  encode_10bit: number;
  dmabuf_modifiers: string;
  codecs_decode: string;
  codecs_encode: string;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const DAILY_INSERT_QUOTA = 5000;
const rateBuckets = new Map<string, {count: number; resetAt: number}>();

const ALLOWED_VARIANTS = new Set(['vulcanium', 'ungoogled-vulcanium', 'helcanium']);
const ALLOWED_BACKENDS = new Set(['GaneshVulkan', 'SkiaGraphite', 'OpenGL']);
const ALLOWED_SESSIONS = new Set(['wayland', 'x11', 'other', '']);
const ALLOWED_COMPOSITORS = new Set([
  'kwin', 'hyprland', 'mutter', 'sway', 'cosmic', 'niri', 'xfce', 'x11', 'other', '',
]);
const ALLOWED_SYNC = new Set(['enabled', 'disabled', 'n/a', 'unknown', '']);
const ALLOWED_HDR = new Set(['supported', 'unknown', 'n/a', '']);
const ALLOWED_WEBGPU = new Set(['enabled', 'disabled', '']);
const ALLOWED_MODS = new Set(['supported', 'unsupported', 'unknown', '']);

function sanitizeStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') {
    return '';
  }
  return val.replace(/[\r\n\t]/g, ' ').trim().slice(0, maxLen);
}

function sanitizeBoolInt(val: unknown): number {
  return val === true || val === 1 ? 1 : 0;
}

async function hashEdgeKey(ip: string): Promise<string> {
  const data = new TextEncoder().encode(ip);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 8; i++) {
    hex += bytes[i]!.toString(16).padStart(2, '0');
  }
  return hex;
}

function checkRateLimit(key: string, now: number): boolean {
  const entry = rateBuckets.get(key);
  if (!entry || now >= entry.resetAt) {
    rateBuckets.set(key, {count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS});
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function jsonResponse(
    body: unknown, status = 200, extraHeaders?: Record<string, string>,
    pretty = false): Response {
  return new Response(
      pretty ? JSON.stringify(body, null, 2) : JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '')) {
      return new Response(DASHBOARD_HTML, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      });
    }

    if (request.method === 'POST' && url.pathname === '/v1/report') {
      // Reject cross-origin browser fetch/XHR attempts.
      if (request.headers.get('origin')) {
        return jsonResponse({ok: false, error: 'forbidden_origin'}, 403);
      }

      const clientHdr = request.headers.get('x-vulcanium-client') ?? '';
      if (!clientHdr.startsWith('vulcanium-telemetry/')) {
        return jsonResponse({ok: false, error: 'invalid_client'}, 403);
      }

      const contentType = request.headers.get('content-type') ?? '';
      if (!contentType.toLowerCase().includes('application/json')) {
        return jsonResponse({ok: false, error: 'invalid_content_type'}, 415);
      }

      const raw = await request.text();
      if (raw.length === 0 || raw.length > 4096) {
        return jsonResponse({ok: false, error: 'invalid_payload_size'}, 413);
      }

      const clientIp = request.headers.get('cf-connecting-ip') ?? 'unknown';
      const rateKey = await hashEdgeKey(clientIp);
      if (!checkRateLimit(rateKey, Date.now())) {
        return jsonResponse({ok: false, error: 'rate_limited'}, 429);
      }

      let parsed: Record<string, unknown>;
      try {
        const val = JSON.parse(raw);
        if (!val || typeof val !== 'object' || Array.isArray(val)) {
          return jsonResponse({ok: false, error: 'invalid_json'}, 400);
        }
        parsed = val as Record<string, unknown>;
      } catch {
        return jsonResponse({ok: false, error: 'invalid_json'}, 400);
      }

      const schemaVersion =
          typeof parsed['schema_version'] === 'number' &&
                  Number.isInteger(parsed['schema_version'])
              ? (parsed['schema_version'] as number)
              : 0;
      if (schemaVersion !== 1 && schemaVersion !== 2) {
        return jsonResponse({ok: false, error: 'invalid_schema_version'}, 400);
      }

      const rawClientId = sanitizeStr(parsed['client_id'], 64).toLowerCase();
      if (rawClientId && !/^[0-9a-f]{32}$/.test(rawClientId)) {
        return jsonResponse({ok: false, error: 'invalid_client_id'}, 400);
      }

      const payload: TelemetryPayload = {
        client_id: rawClientId || null,
        schema_version: schemaVersion,
        app_version: sanitizeStr(parsed['app_version'], 32),
        variant: sanitizeStr(parsed['variant'], 32),
        distro: sanitizeStr(parsed['distro'], 32),
        kernel: sanitizeStr(parsed['kernel'], 24),
        session_type: sanitizeStr(parsed['session_type'], 16),
        compositor: sanitizeStr(parsed['compositor'], 32),
        gpu_vendor: sanitizeStr(parsed['gpu_vendor'], 16),
        gpu_device: sanitizeStr(parsed['gpu_device'], 16),
        gpu_name: sanitizeStr(parsed['gpu_name'], 128),
        driver_vendor: sanitizeStr(parsed['driver_vendor'], 32),
        driver_version: sanitizeStr(parsed['driver_version'], 64),
        vulkan_api: sanitizeStr(parsed['vulkan_api'], 32),
        backend: sanitizeStr(parsed['backend'], 32),
        wayland_explicit_sync: sanitizeStr(parsed['wayland_explicit_sync'], 24),
        wayland_hdr: sanitizeStr(parsed['wayland_hdr'], 24),
        webgpu_status: sanitizeStr(parsed['webgpu_status'], 24),
        software_fallback: sanitizeBoolInt(parsed['software_fallback']),
        decode_10bit: sanitizeBoolInt(parsed['decode_10bit']),
        encode_10bit: sanitizeBoolInt(parsed['encode_10bit']),
        dmabuf_modifiers: sanitizeStr(parsed['dmabuf_modifiers'], 24),
        codecs_decode: sanitizeStr(parsed['codecs_decode'], 128),
        codecs_encode: sanitizeStr(parsed['codecs_encode'], 128),
      };

      if (!/^\d{2,3}\.\d+\.\d+\.\d+$/.test(payload.app_version) ||
          !ALLOWED_VARIANTS.has(payload.variant) ||
          !/^0x[0-9a-f]{4}$/.test(payload.gpu_vendor) ||
          (payload.gpu_device && !/^0x[0-9a-f]{4}$/.test(payload.gpu_device)) ||
          !ALLOWED_BACKENDS.has(payload.backend) ||
          !ALLOWED_SESSIONS.has(payload.session_type) ||
          !ALLOWED_COMPOSITORS.has(payload.compositor) ||
          !ALLOWED_SYNC.has(payload.wayland_explicit_sync) ||
          !ALLOWED_HDR.has(payload.wayland_hdr) ||
          !ALLOWED_WEBGPU.has(payload.webgpu_status) ||
          !ALLOWED_MODS.has(payload.dmabuf_modifiers)) {
        return jsonResponse({ok: false, error: 'validation_failed'}, 400);
      }

      const daily = await env.DB
          .prepare(
              `SELECT COUNT(*) AS cnt FROM reports
               WHERE received_at >= strftime('%Y-%m-%dT00:00:00Z', 'now')`)
          .first<{cnt: number}>();
      if ((daily?.cnt ?? 0) >= DAILY_INSERT_QUOTA) {
        return jsonResponse({ok: false, error: 'daily_quota_reached'}, 429);
      }

      if (payload.client_id) {
        await env.DB.prepare(
            `INSERT INTO reports (
              client_id, schema_version, app_version, variant, distro, kernel,
              session_type, compositor, gpu_vendor, gpu_device, gpu_name,
              driver_vendor, driver_version, vulkan_api, backend,
              wayland_explicit_sync, wayland_hdr, webgpu_status,
              software_fallback, decode_10bit, encode_10bit,
              dmabuf_modifiers, codecs_decode, codecs_encode
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(client_id) DO UPDATE SET
              schema_version = excluded.schema_version,
              app_version = excluded.app_version,
              variant = excluded.variant,
              distro = excluded.distro,
              kernel = excluded.kernel,
              session_type = excluded.session_type,
              compositor = excluded.compositor,
              gpu_vendor = excluded.gpu_vendor,
              gpu_device = excluded.gpu_device,
              gpu_name = excluded.gpu_name,
              driver_vendor = excluded.driver_vendor,
              driver_version = excluded.driver_version,
              vulkan_api = excluded.vulkan_api,
              backend = excluded.backend,
              wayland_explicit_sync = excluded.wayland_explicit_sync,
              wayland_hdr = excluded.wayland_hdr,
              webgpu_status = excluded.webgpu_status,
              software_fallback = excluded.software_fallback,
              decode_10bit = excluded.decode_10bit,
              encode_10bit = excluded.encode_10bit,
              dmabuf_modifiers = excluded.dmabuf_modifiers,
              codecs_decode = excluded.codecs_decode,
              codecs_encode = excluded.codecs_encode,
              last_seen = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'),
              report_count = reports.report_count + 1`)
            .bind(
                payload.client_id, payload.schema_version, payload.app_version,
                payload.variant, payload.distro, payload.kernel,
                payload.session_type, payload.compositor, payload.gpu_vendor,
                payload.gpu_device, payload.gpu_name, payload.driver_vendor,
                payload.driver_version, payload.vulkan_api, payload.backend,
                payload.wayland_explicit_sync, payload.wayland_hdr,
                payload.webgpu_status, payload.software_fallback,
                payload.decode_10bit, payload.encode_10bit,
                payload.dmabuf_modifiers, payload.codecs_decode,
                payload.codecs_encode)
            .run();
      } else {
        await env.DB.prepare(
            `INSERT INTO reports (
              schema_version, app_version, variant, distro, kernel,
              session_type, compositor, gpu_vendor, gpu_device, gpu_name,
              driver_vendor, driver_version, vulkan_api, backend,
              wayland_explicit_sync, wayland_hdr, webgpu_status,
              software_fallback, decode_10bit, encode_10bit,
              dmabuf_modifiers, codecs_decode, codecs_encode
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
            .bind(
                payload.schema_version, payload.app_version, payload.variant,
                payload.distro, payload.kernel, payload.session_type,
                payload.compositor, payload.gpu_vendor, payload.gpu_device,
                payload.gpu_name, payload.driver_vendor, payload.driver_version,
                payload.vulkan_api, payload.backend,
                payload.wayland_explicit_sync, payload.wayland_hdr,
                payload.webgpu_status, payload.software_fallback,
                payload.decode_10bit, payload.encode_10bit,
                payload.dmabuf_modifiers, payload.codecs_decode,
                payload.codecs_encode)
            .run();
      }

      return jsonResponse({ok: true}, 201);
    }

    if (request.method === 'GET' && url.pathname === '/v1/stats') {
      const [summary, rows] = await Promise.all([
        env.DB
            .prepare(
                `SELECT
                   COUNT(*) AS unique_clients,
                   COALESCE(SUM(report_count), 0) AS total_submissions,
                   COALESCE(SUM(software_fallback), 0) AS software_fallback_count,
                   COALESCE(SUM(CASE WHEN webgpu_status = 'enabled' THEN 1 ELSE 0 END), 0) AS webgpu_enabled_count,
                   COALESCE(SUM(decode_10bit), 0) AS decode_10bit_count,
                   COALESCE(SUM(encode_10bit), 0) AS encode_10bit_count
                 FROM reports`)
            .first(),
        env.DB
            .prepare(
                `SELECT id, received_at, first_seen, last_seen, report_count,
                        app_version, variant, distro, kernel,
                        session_type, compositor, gpu_vendor, gpu_device,
                        gpu_name, driver_vendor, driver_version, vulkan_api,
                        backend, wayland_explicit_sync, wayland_hdr,
                        webgpu_status, software_fallback, decode_10bit,
                        encode_10bit, dmabuf_modifiers, codecs_decode,
                        codecs_encode
                 FROM reports
                 ORDER BY last_seen DESC, id DESC
                 LIMIT 100`)
            .all<Record<string, unknown>>(),
      ]);

      const splitCodecs = (val: unknown): string[] => {
        if (typeof val !== 'string' || !val.trim()) {
          return [];
        }
        return val.split(',').map(s => s.trim()).filter(Boolean);
      };

      const clients: Record<string, unknown> = {};
      for (const r of rows.results) {
        const id = String(r['id']);
        const receivedAt = (r['received_at'] as string) || '';
        clients[id] = {
          reports: Number(r['report_count'] ?? 1),
          first_seen: (r['first_seen'] as string) || receivedAt,
          last_seen: (r['last_seen'] as string) || receivedAt,
          app: {
            version: r['app_version'],
            variant: r['variant'],
          },
          system: {
            distro: r['distro'],
            kernel: r['kernel'],
            session: r['session_type'],
            compositor: r['compositor'],
          },
          gpu: {
            vendor: r['gpu_vendor'],
            device: r['gpu_device'],
            name: r['gpu_name'],
            driver_vendor: r['driver_vendor'],
            driver_version: r['driver_version'],
            vulkan_api: r['vulkan_api'],
          },
          render: {
            backend: r['backend'],
            explicit_sync: r['wayland_explicit_sync'],
            hdr: r['wayland_hdr'],
            dmabuf_modifiers: r['dmabuf_modifiers'],
            webgpu: r['webgpu_status'],
            software_fallback: Boolean(r['software_fallback']),
          },
          video: {
            decode: splitCodecs(r['codecs_decode']),
            encode: splitCodecs(r['codecs_encode']),
            decode_10bit: Boolean(r['decode_10bit']),
            encode_10bit: Boolean(r['encode_10bit']),
          },
        };
      }

      return jsonResponse(
          {
            summary,
            clients,
          },
          200,
          {
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'public, max-age=300',
          },
          true);
    }

    return jsonResponse({ok: false, error: 'not_found'}, 404);
  },
};
