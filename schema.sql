CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id TEXT UNIQUE,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  first_seen TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  last_seen TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  report_count INTEGER NOT NULL DEFAULT 1,
  schema_version INTEGER NOT NULL,
  app_version TEXT NOT NULL,
  variant TEXT NOT NULL,
  distro TEXT NOT NULL DEFAULT '',
  kernel TEXT NOT NULL,
  session_type TEXT NOT NULL DEFAULT '',
  compositor TEXT NOT NULL DEFAULT '',
  gpu_vendor TEXT NOT NULL,
  gpu_device TEXT NOT NULL,
  gpu_name TEXT NOT NULL,
  driver_vendor TEXT NOT NULL DEFAULT '',
  driver_version TEXT NOT NULL,
  vulkan_api TEXT NOT NULL,
  backend TEXT NOT NULL,
  wayland_explicit_sync TEXT NOT NULL,
  wayland_hdr TEXT NOT NULL DEFAULT '',
  webgpu_status TEXT NOT NULL DEFAULT '',
  software_fallback INTEGER NOT NULL DEFAULT 0,
  decode_10bit INTEGER NOT NULL DEFAULT 0,
  encode_10bit INTEGER NOT NULL DEFAULT 0,
  dmabuf_modifiers TEXT NOT NULL DEFAULT '',
  codecs_decode TEXT NOT NULL,
  codecs_encode TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reports_gpu_driver
  ON reports (gpu_vendor, gpu_name, driver_version);

CREATE INDEX IF NOT EXISTS idx_reports_app_backend
  ON reports (app_version, backend);

CREATE INDEX IF NOT EXISTS idx_reports_distro_compositor
  ON reports (distro, compositor, session_type);
