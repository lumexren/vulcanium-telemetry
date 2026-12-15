export const DASHBOARD_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Vulcanium Hardware Compatibility</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f6f8fa;
      --card: #ffffff;
      --border: #d0d7de;
      --text: #1f2328;
      --muted: #656d76;
      --green-bg: rgba(26, 127, 55, 0.12);
      --green: #1a7f37;
      --yellow-bg: rgba(154, 103, 0, 0.12);
      --yellow: #9a6700;
      --red-bg: rgba(207, 34, 46, 0.12);
      --red: #cf222e;
      --accent: #0969da;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0d1117;
        --card: #161b22;
        --border: #30363d;
        --text: #e6edf3;
        --muted: #8b949e;
        --green-bg: rgba(63, 185, 80, 0.15);
        --green: #3fb950;
        --yellow-bg: rgba(210, 153, 34, 0.15);
        --yellow: #d29922;
        --red-bg: rgba(248, 81, 73, 0.15);
        --red: #f85149;
        --accent: #58a6ff;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 40px;
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      font-size: 14px;
      line-height: 1.45;
    }
    .wrap { max-width: 1180px; margin: 0 auto; }
    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 18px;
    }
    h1 { margin: 0; font-size: 20px; font-weight: 600; }
    .links { display: flex; gap: 14px; font-size: 13px; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 12px;
      margin-bottom: 18px;
    }
    .stat {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 14px;
    }
    .stat-label { font-size: 12px; color: var(--muted); }
    .stat-val { font-size: 22px; font-weight: 600; font-variant-numeric: tabular-nums; margin-top: 2px; }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-bottom: 14px;
    }
    .btn-group { display: inline-flex; border: 1px solid var(--border); border-radius: 6px; overflow: hidden; }
    .btn-group button {
      border: 0;
      border-right: 1px solid var(--border);
      background: var(--card);
      color: var(--text);
      padding: 6px 11px;
      font-size: 13px;
      cursor: pointer;
    }
    .btn-group button:last-child { border-right: 0; }
    .btn-group button.active { background: var(--accent); color: #fff; }
    select, input[type="search"] {
      background: var(--card);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 13px;
    }
    input[type="search"] { min-width: 220px; flex: 1; max-width: 320px; }
    label.chk { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; cursor: pointer; }
    .table-wrap {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow-x: auto;
    }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td {
      text-align: left;
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    th { font-size: 12px; color: var(--muted); font-weight: 600; white-space: nowrap; }
    tr:last-child td { border-bottom: 0; }
    .sub { color: var(--muted); font-size: 12px; margin-top: 2px; }
    .badges { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 3px; }
    .badge {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 11.5px;
      font-weight: 500;
      white-space: nowrap;
      border: 1px solid transparent;
    }
    .b-ok { background: var(--green-bg); color: var(--green); }
    .b-warn { background: var(--yellow-bg); color: var(--yellow); }
    .b-bad { background: var(--red-bg); color: var(--red); }
    .b-muted { background: transparent; border-color: var(--border); color: var(--muted); }
    .empty { padding: 28px; text-align: center; color: var(--muted); }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Vulcanium Hardware Compatibility</h1>
        <div class="sub">Anonymous GPU, driver, Wayland, and Vulkan Video telemetry reported by Vulcanium builds</div>
      </div>
      <div class="links">
        <a href="/v1/stats">Raw JSON</a>
        <a href="https://github.com/lumexren/vulcanium" target="_blank" rel="noopener">GitHub</a>
      </div>
    </header>

    <section class="stats" id="stats">
      <div class="stat"><div class="stat-label">Unique Installs</div><div class="stat-val" id="s-clients">-</div></div>
      <div class="stat"><div class="stat-label">Total Reports</div><div class="stat-val" id="s-total">-</div></div>
      <div class="stat"><div class="stat-label">WebGPU Enabled</div><div class="stat-val" id="s-webgpu">-</div></div>
      <div class="stat"><div class="stat-label">Software Fallbacks</div><div class="stat-val" id="s-sw">-</div></div>
    </section>

    <div class="controls">
      <div class="btn-group" id="vendor-btns">
        <button type="button" data-vendor="all" class="active">All</button>
        <button type="button" data-vendor="0x10de">NVIDIA</button>
        <button type="button" data-vendor="0x1002">AMD</button>
        <button type="button" data-vendor="0x8086">Intel</button>
      </div>
      <select id="backend-filter" aria-label="Render backend">
        <option value="all">All Backends</option>
        <option value="GaneshVulkan">GaneshVulkan</option>
        <option value="SkiaGraphite">SkiaGraphite</option>
        <option value="OpenGL">OpenGL</option>
      </select>
      <label class="chk"><input type="checkbox" id="issues-only"> Issues only</label>
      <input type="search" id="search" placeholder="Search GPU, driver, compositor, distro...">
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>GPU &amp; Driver</th>
            <th>System</th>
            <th>Render &amp; Wayland</th>
            <th>Vulkan Video</th>
            <th>Build</th>
          </tr>
        </thead>
        <tbody id="tbody">
          <tr><td colspan="5" class="empty">Loading telemetry...</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <script>
    const state = { rows: [], vendor: 'all', backend: 'all', issuesOnly: false, q: '' };

    function cleanGpuName(raw) {
      if (!raw) return 'Unknown GPU';
      const m = /^ANGLE \\(([^,]+),\\s*([^,(]+)/.exec(raw);
      if (m) return m[2].split('/PCIe')[0].trim();
      return raw;
    }

    function badge(text, cls) {
      const el = document.createElement('span');
      el.className = 'badge ' + cls;
      el.textContent = text;
      return el;
    }

    function line(text, cls) {
      const el = document.createElement('div');
      if (cls) el.className = cls;
      el.textContent = text;
      return el;
    }

    function render() {
      const tbody = document.getElementById('tbody');
      tbody.textContent = '';
      const q = state.q.toLowerCase();
      const filtered = state.rows.filter(({ entry }) => {
        if (state.vendor !== 'all' && entry.gpu.vendor !== state.vendor) return false;
        if (state.backend !== 'all' && entry.render.backend !== state.backend) return false;
        if (state.issuesOnly && !entry.render.software_fallback && entry.video.decode.length > 0) return false;
        if (q) {
          const hay = [
            entry.gpu.name, entry.gpu.driver_vendor, entry.gpu.driver_version,
            entry.system.distro, entry.system.compositor, entry.app.variant,
            entry.app.version, entry.render.backend
          ].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.className = 'empty';
        td.textContent = 'No matching reports.';
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }

      for (const { id, entry } of filtered) {
        const tr = document.createElement('tr');

        // GPU & Driver
        const tdGpu = document.createElement('td');
        const gpuTitle = line(cleanGpuName(entry.gpu.name));
        gpuTitle.title = entry.gpu.name || '';
        tdGpu.appendChild(gpuTitle);
        const drvText = [
          entry.gpu.driver_vendor || entry.gpu.vendor,
          entry.gpu.driver_version,
          entry.gpu.vulkan_api ? 'Vulkan ' + entry.gpu.vulkan_api : ''
        ].filter(Boolean).join(' · ');
        tdGpu.appendChild(line(drvText, 'sub'));
        tr.appendChild(tdGpu);

        // System
        const tdSys = document.createElement('td');
        tdSys.appendChild(line((entry.system.compositor || 'unknown') + ' (' + (entry.system.session || '?') + ')'));
        tdSys.appendChild(line((entry.system.distro || 'linux') + ' · kernel ' + (entry.system.kernel || '?'), 'sub'));
        tr.appendChild(tdSys);

        // Render & Wayland
        const tdRen = document.createElement('td');
        const rb = document.createElement('div');
        rb.className = 'badges';
        rb.appendChild(badge(entry.render.backend, entry.render.software_fallback ? 'b-bad' : 'b-ok'));
        if (entry.render.software_fallback) rb.appendChild(badge('SW Fallback', 'b-bad'));
        if (entry.render.explicit_sync === 'enabled') rb.appendChild(badge('Sync', 'b-ok'));
        else if (entry.render.explicit_sync === 'disabled') rb.appendChild(badge('No Sync', 'b-warn'));
        if (entry.render.hdr === 'supported') rb.appendChild(badge('HDR', 'b-ok'));
        if (entry.render.webgpu === 'enabled') rb.appendChild(badge('WebGPU', 'b-ok'));
        if (entry.render.dmabuf_modifiers === 'supported') rb.appendChild(badge('DMA-BUF', 'b-ok'));
        else if (entry.render.dmabuf_modifiers === 'unsupported') rb.appendChild(badge('No Modifiers', 'b-warn'));
        tdRen.appendChild(rb);
        tr.appendChild(tdRen);

        // Video
        const tdVid = document.createElement('td');
        const vbDec = document.createElement('div');
        vbDec.className = 'badges';
        vbDec.appendChild(badge('Dec: ' + (entry.video.decode.join(', ') || 'none'), entry.video.decode.length ? 'b-ok' : 'b-warn'));
        if (entry.video.decode_10bit) vbDec.appendChild(badge('10-bit', 'b-ok'));
        tdVid.appendChild(vbDec);
        const vbEnc = document.createElement('div');
        vbEnc.className = 'badges';
        vbEnc.appendChild(badge('Enc: ' + (entry.video.encode.join(', ') || 'none'), entry.video.encode.length ? 'b-ok' : 'b-muted'));
        if (entry.video.encode_10bit) vbEnc.appendChild(badge('10-bit', 'b-ok'));
        tdVid.appendChild(vbEnc);
        tr.appendChild(tdVid);

        // Build
        const tdBld = document.createElement('td');
        tdBld.appendChild(line(entry.app.variant + ' ' + entry.app.version));
        const seen = (entry.last_seen || '').slice(0, 10);
        tdBld.appendChild(line('#' + id + ' · ' + entry.reports + 'x · ' + seen, 'sub'));
        tr.appendChild(tdBld);

        tbody.appendChild(tr);
      }
    }

    document.getElementById('vendor-btns').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-vendor]');
      if (!btn) return;
      for (const b of e.currentTarget.querySelectorAll('button')) b.classList.remove('active');
      btn.classList.add('active');
      state.vendor = btn.dataset.vendor;
      render();
    });
    document.getElementById('backend-filter').addEventListener('change', (e) => {
      state.backend = e.target.value;
      render();
    });
    document.getElementById('issues-only').addEventListener('change', (e) => {
      state.issuesOnly = e.target.checked;
      render();
    });
    document.getElementById('search').addEventListener('input', (e) => {
      state.q = e.target.value;
      render();
    });

    fetch('/v1/stats')
      .then((r) => r.json())
      .then((data) => {
        const s = data.summary || {};
        document.getElementById('s-clients').textContent = String(s.unique_clients ?? 0);
        document.getElementById('s-total').textContent = String(s.total_submissions ?? 0);
        document.getElementById('s-webgpu').textContent = String(s.webgpu_enabled_count ?? 0);
        document.getElementById('s-sw').textContent = String(s.software_fallback_count ?? 0);
        const clients = data.clients || {};
        state.rows = Object.keys(clients).map((id) => ({ id, entry: clients[id] }));
        render();
      })
      .catch(() => {
        const tbody = document.getElementById('tbody');
        tbody.textContent = '';
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.className = 'empty';
        td.textContent = 'Failed to load telemetry stats.';
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
  </script>
</body>
</html>
`;
