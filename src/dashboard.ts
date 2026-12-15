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
      --card-alt: #f0f3f6;
      --border: #d0d7de;
      --text: #1f2328;
      --muted: #656d76;
      --green-bg: rgba(26, 127, 55, 0.12);
      --green: #1a7f37;
      --yellow-bg: rgba(154, 103, 0, 0.12);
      --yellow: #9a6700;
      --red-bg: rgba(207, 34, 46, 0.12);
      --red: #cf222e;
      --blue-bg: rgba(9, 105, 218, 0.11);
      --blue: #0969da;
      --purple-bg: rgba(130, 80, 223, 0.12);
      --purple: #8250df;
      --accent: #0969da;
      --nv: #76b900;
      --amd: #ed1c24;
      --intel: #0071c5;
      --other: #8b949e;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0d1117;
        --card: #161b22;
        --card-alt: #12171e;
        --border: #30363d;
        --text: #e6edf3;
        --muted: #8b949e;
        --green-bg: rgba(63, 185, 80, 0.14);
        --green: #3fb950;
        --yellow-bg: rgba(210, 153, 34, 0.14);
        --yellow: #d29922;
        --red-bg: rgba(248, 81, 73, 0.14);
        --red: #f85149;
        --blue-bg: rgba(88, 166, 255, 0.14);
        --blue: #58a6ff;
        --purple-bg: rgba(188, 140, 255, 0.15);
        --purple: #bc8cff;
        --accent: #58a6ff;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 48px;
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      font-size: 13.5px;
      line-height: 1.45;
    }
    .wrap { max-width: 1220px; margin: 0 auto; }
    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 18px;
    }
    h1 { margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; }
    .links { display: flex; gap: 14px; font-size: 13px; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
    .sub { color: var(--muted); font-size: 12px; margin-top: 2px; }

    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 10px;
      margin-bottom: 12px;
    }
    .stat {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 11px 14px;
    }
    .stat-label { font-size: 12px; color: var(--muted); }
    .stat-val { font-size: 22px; font-weight: 600; font-variant-numeric: tabular-nums; margin-top: 2px; }

    .bars {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 10px;
      margin-bottom: 16px;
    }
    .bar-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 14px;
    }
    .bar-title { font-size: 11.5px; color: var(--muted); font-weight: 600; margin-bottom: 7px; text-transform: uppercase; letter-spacing: 0.04em; }
    .bar-track {
      display: flex;
      height: 7px;
      border-radius: 999px;
      overflow: hidden;
      background: var(--card-alt);
      margin-bottom: 7px;
    }
    .bar-seg { height: 100%; }
    .bar-legend { display: flex; flex-wrap: wrap; gap: 10px; font-size: 11.5px; color: var(--muted); }
    .leg-item { display: inline-flex; align-items: center; gap: 5px; }
    .dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex-shrink: 0; }

    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
    }
    .btn-group { display: inline-flex; border: 1px solid var(--border); border-radius: 6px; overflow: hidden; }
    .btn-group button {
      border: 0;
      border-right: 1px solid var(--border);
      background: var(--card);
      color: var(--text);
      padding: 6px 11px;
      font-size: 12.5px;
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
      font-size: 12.5px;
    }
    input[type="search"] { min-width: 220px; flex: 1; max-width: 340px; }
    label.chk { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; cursor: pointer; }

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
      vertical-align: middle;
    }
    th { font-size: 11.5px; color: var(--muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.03em; white-space: nowrap; }
    tr.data-row { cursor: pointer; transition: background 0.1s ease; }
    tr.data-row:hover { background: var(--card-alt); }
    .status-cell { display: inline-flex; align-items: center; gap: 6px; }
    .chev { display: inline-block; font-size: 10px; color: var(--muted); transition: transform 0.12s ease; }
    tr.data-row.open .chev { transform: rotate(90deg); }
    tr.detail-row td { background: var(--card-alt); padding: 10px 14px 12px; font-size: 12px; }
    tr.detail-row.hidden { display: none; }
    tbody tr:last-child td { border-bottom: 0; }

    .pill {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 11.5px;
      font-weight: 600;
      white-space: nowrap;
    }
    .p-ok { background: var(--green-bg); color: var(--green); }
    .p-warn { background: var(--yellow-bg); color: var(--yellow); }
    .p-bad { background: var(--red-bg); color: var(--red); }
    .p-ganesh { background: var(--blue-bg); color: var(--blue); }
    .p-graphite { background: var(--purple-bg); color: var(--purple); }
    .p-gl { background: var(--yellow-bg); color: var(--yellow); }

    .gpu-name { display: inline-flex; align-items: center; gap: 7px; font-weight: 500; }
    .flags-row { display: flex; flex-wrap: nowrap; white-space: nowrap; gap: 10px; margin-top: 5px; font-size: 12px; }
    .flag-on { display: inline-flex; align-items: center; gap: 4px; color: var(--text); }
    .flag-on .dot { background: var(--green); }
    .flag-warn { display: inline-flex; align-items: center; gap: 4px; color: var(--yellow); }
    .flag-warn .dot { background: var(--yellow); }
    .flag-off { display: inline-flex; align-items: center; gap: 4px; color: var(--muted); opacity: 0.65; }
    .flag-off .dot { background: transparent; border: 1px solid var(--muted); }

    .codec-grid { display: flex; gap: 6px; flex-wrap: nowrap; }
    .codec-cell {
      border: 1px solid var(--border);
      border-radius: 5px;
      padding: 3px 6px;
      min-width: 52px;
      text-align: center;
      background: var(--bg);
    }
    .codec-lbl { font-size: 10.5px; color: var(--muted); font-weight: 600; margin-bottom: 2px; }
    .codec-de { display: flex; justify-content: center; gap: 4px; font-size: 10.5px; font-weight: 600; }
    .de-on { color: var(--green); }
    .de-off { color: var(--muted); opacity: 0.4; }

    .detail-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 12px 32px;
    }
    .detail-k { color: var(--muted); font-size: 11px; text-transform: uppercase; letter-spacing: 0.03em; }
    .detail-v { margin-top: 1px; word-break: break-word; }
    .detail-meta .detail-v { white-space: nowrap; }
    .detail-full { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--border); }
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

    <section class="stats">
      <div class="stat"><div class="stat-label">Unique Installs</div><div class="stat-val" id="s-clients">-</div></div>
      <div class="stat"><div class="stat-label">Total Reports</div><div class="stat-val" id="s-total">-</div></div>
      <div class="stat"><div class="stat-label">WebGPU Active</div><div class="stat-val" id="s-webgpu">-</div></div>
      <div class="stat"><div class="stat-label">Software Fallbacks</div><div class="stat-val" id="s-sw">-</div></div>
    </section>

    <section class="bars">
      <div class="bar-card">
        <div class="bar-title">GPU Vendors</div>
        <div class="bar-track" id="bar-vendor"></div>
        <div class="bar-legend" id="leg-vendor"></div>
      </div>
      <div class="bar-card">
        <div class="bar-title">Render Backends</div>
        <div class="bar-track" id="bar-backend"></div>
        <div class="bar-legend" id="leg-backend"></div>
      </div>
      <div class="bar-card">
        <div class="bar-title">Compositors</div>
        <div class="bar-track" id="bar-comp"></div>
        <div class="bar-legend" id="leg-comp"></div>
      </div>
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
            <th>Status</th>
            <th>GPU &amp; Driver</th>
            <th>Render &amp; Wayland</th>
            <th>Video Codecs</th>
            <th>System &amp; Build</th>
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
    const CODECS = ['H264', 'HEVC', 'VP9', 'AV1'];

    function cleanGpuName(raw) {
      if (!raw) return 'Unknown GPU';
      const m = /^ANGLE \\(([^,]+),\\s*([^,(]+)/.exec(raw);
      if (m) return m[2].split('/PCIe')[0].trim();
      return raw;
    }

    function vendorColor(vendor) {
      if (vendor === '0x10de') return 'var(--nv)';
      if (vendor === '0x1002') return 'var(--amd)';
      if (vendor === '0x8086') return 'var(--intel)';
      return 'var(--other)';
    }

    function vendorLabel(vendor) {
      if (vendor === '0x10de') return 'NVIDIA';
      if (vendor === '0x1002') return 'AMD';
      if (vendor === '0x8086') return 'Intel';
      return 'Other';
    }

    function el(tag, cls, text) {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined) n.textContent = text;
      return n;
    }

    function renderBar(trackId, legId, counts, colorFn) {
      const track = document.getElementById(trackId);
      const leg = document.getElementById(legId);
      track.textContent = '';
      leg.textContent = '';
      const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      const total = entries.reduce((acc, [, v]) => acc + v, 0);
      if (!total) return;
      for (const [label, count] of entries) {
        const pct = Math.round((count / total) * 100);
        const seg = el('div', 'bar-seg');
        seg.style.width = (count / total) * 100 + '%';
        seg.style.background = colorFn(label);
        seg.title = label + ': ' + count + ' (' + pct + '%)';
        track.appendChild(seg);

        const item = el('span', 'leg-item');
        const dot = el('span', 'dot');
        dot.style.background = colorFn(label);
        item.appendChild(dot);
        item.appendChild(document.createTextNode(label + ' ' + pct + '%'));
        leg.appendChild(item);
      }
    }

    function renderBars() {
      const vCounts = {}, bCounts = {}, cCounts = {};
      for (const { entry } of state.rows) {
        const vl = vendorLabel(entry.gpu.vendor);
        vCounts[vl] = (vCounts[vl] || 0) + 1;
        const bk = entry.render.backend || 'Unknown';
        bCounts[bk] = (bCounts[bk] || 0) + 1;
        const cp = entry.system.compositor || 'other';
        cCounts[cp] = (cCounts[cp] || 0) + 1;
      }
      renderBar('bar-vendor', 'leg-vendor', vCounts, (l) => (
        l === 'NVIDIA' ? 'var(--nv)' : l === 'AMD' ? 'var(--amd)' : l === 'Intel' ? 'var(--intel)' : 'var(--other)'
      ));
      renderBar('bar-backend', 'leg-backend', bCounts, (l) => (
        l === 'GaneshVulkan' ? 'var(--blue)' : l === 'SkiaGraphite' ? 'var(--purple)' : 'var(--yellow)'
      ));
      const compPalette = ['var(--accent)', 'var(--green)', 'var(--purple)', 'var(--yellow)', 'var(--other)'];
      const compKeys = Object.keys(cCounts).sort((a, b) => cCounts[b] - cCounts[a]);
      renderBar('bar-comp', 'leg-comp', cCounts, (l) => compPalette[Math.max(0, compKeys.indexOf(l)) % compPalette.length]);
    }

    function rowStatus(entry) {
      if (entry.render.software_fallback) return { text: 'Fallback', cls: 'p-bad' };
      if (!entry.video.decode.length || entry.render.explicit_sync === 'disabled' || entry.render.dmabuf_modifiers === 'unsupported') {
        return { text: 'Partial', cls: 'p-warn' };
      }
      return { text: 'OK', cls: 'p-ok' };
    }

    function flagDot(label, stateCls) {
      const s = el('span', stateCls);
      s.appendChild(el('span', 'dot'));
      s.appendChild(document.createTextNode(label));
      return s;
    }

    function render() {
      const tbody = document.getElementById('tbody');
      tbody.textContent = '';
      const q = state.q.toLowerCase();
      const filtered = state.rows.filter(({ entry }) => {
        if (state.vendor !== 'all' && entry.gpu.vendor !== state.vendor) return false;
        if (state.backend !== 'all' && entry.render.backend !== state.backend) return false;
        if (state.issuesOnly && rowStatus(entry).text === 'OK') return false;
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
        const tr = el('tr');
        const td = el('td', 'empty', 'No matching reports.');
        td.colSpan = 5;
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }

      for (const { id, entry } of filtered) {
        const tr = el('tr', 'data-row');
        const detailTr = el('tr', 'detail-row hidden');

        // 1. Status
        const tdSt = el('td');
        const st = rowStatus(entry);
        const stWrap = el('span', 'status-cell');
        stWrap.appendChild(el('span', 'chev', '▸'));
        stWrap.appendChild(el('span', 'pill ' + st.cls, st.text));
        tdSt.appendChild(stWrap);
        tr.appendChild(tdSt);

        // 2. GPU & Driver
        const tdGpu = el('td');
        const gLine = el('div', 'gpu-name');
        const vDot = el('span', 'dot');
        vDot.style.background = vendorColor(entry.gpu.vendor);
        gLine.appendChild(vDot);
        gLine.appendChild(document.createTextNode(cleanGpuName(entry.gpu.name)));
        tdGpu.appendChild(gLine);
        const drvParts = [
          entry.gpu.driver_vendor || vendorLabel(entry.gpu.vendor),
          entry.gpu.driver_version,
          entry.gpu.vulkan_api ? 'Vulkan ' + entry.gpu.vulkan_api : ''
        ].filter(Boolean);
        tdGpu.appendChild(el('div', 'sub mono', drvParts.join(' · ')));
        tr.appendChild(tdGpu);

        // 3. Render & Wayland
        const tdRen = el('td');
        const bkCls = entry.render.backend === 'SkiaGraphite' ? 'p-graphite'
          : entry.render.backend === 'GaneshVulkan' ? 'p-ganesh' : 'p-gl';
        tdRen.appendChild(el('span', 'pill ' + bkCls, entry.render.backend));
        const fl = el('div', 'flags-row');
        fl.appendChild(flagDot('Sync', entry.render.explicit_sync === 'enabled' ? 'flag-on' : entry.render.explicit_sync === 'disabled' ? 'flag-warn' : 'flag-off'));
        fl.appendChild(flagDot('HDR', entry.render.hdr === 'supported' ? 'flag-on' : 'flag-off'));
        fl.appendChild(flagDot('WebGPU', entry.render.webgpu === 'enabled' ? 'flag-on' : 'flag-off'));
        fl.appendChild(flagDot('DMA-BUF', entry.render.dmabuf_modifiers === 'supported' ? 'flag-on' : entry.render.dmabuf_modifiers === 'unsupported' ? 'flag-warn' : 'flag-off'));
        tdRen.appendChild(fl);
        tr.appendChild(tdRen);

        // 4. Video Codecs (4-column mini matrix)
        const tdVid = el('td');
        const cg = el('div', 'codec-grid');
        const decSet = new Set(entry.video.decode || []);
        const encSet = new Set(entry.video.encode || []);
        for (const c of CODECS) {
          const cell = el('div', 'codec-cell');
          cell.appendChild(el('div', 'codec-lbl', c === 'H264' ? 'H.264' : c));
          const de = el('div', 'codec-de');
          de.appendChild(el('span', decSet.has(c) ? 'de-on' : 'de-off', 'D'));
          de.appendChild(el('span', encSet.has(c) ? 'de-on' : 'de-off', 'E'));
          cell.appendChild(de);
          cg.appendChild(cell);
        }
        tdVid.appendChild(cg);
        tr.appendChild(tdVid);

        // 5. System & Build
        const tdSys = el('td');
        tdSys.appendChild(el('div', '', (entry.system.compositor || 'unknown') + ' · ' + (entry.system.distro || 'linux') + ' ' + (entry.system.kernel || '')));
        tdSys.appendChild(el('div', 'sub mono', entry.app.variant + ' ' + entry.app.version + ' · #' + id + ' (' + entry.reports + 'x)'));
        tr.appendChild(tdSys);

        // Expandable detail drawer
        const dTd = el('td');
        dTd.colSpan = 5;
        const dMeta = el('div', 'detail-meta');
        const metaDetails = [
          ['PCI ID', (entry.gpu.vendor || '?') + ':' + (entry.gpu.device || '?')],
          ['Session', entry.system.session || '-'],
          ['10-bit Video', 'Decode: ' + (entry.video.decode_10bit ? 'yes' : 'no') + ' · Encode: ' + (entry.video.encode_10bit ? 'yes' : 'no')],
          ['Timeline', (entry.first_seen || '').slice(0, 10) + ' → ' + (entry.last_seen || '').slice(0, 10) + ' (' + entry.reports + 'x)']
        ];
        for (const [k, v] of metaDetails) {
          const item = el('div');
          item.appendChild(el('div', 'detail-k', k));
          item.appendChild(el('div', 'detail-v mono', v));
          dMeta.appendChild(item);
        }
        dTd.appendChild(dMeta);
        const rawBox = el('div', 'detail-full');
        rawBox.appendChild(el('div', 'detail-k', 'Raw Renderer'));
        rawBox.appendChild(el('div', 'detail-v mono', entry.gpu.name || '-'));
        dTd.appendChild(rawBox);
        detailTr.appendChild(dTd);

        tr.addEventListener('click', () => {
          tr.classList.toggle('open');
          detailTr.classList.toggle('hidden');
        });
        tbody.appendChild(tr);
        tbody.appendChild(detailTr);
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

    function loadStats(data) {
      const s = data.summary || {};
      document.getElementById('s-clients').textContent = String(s.unique_clients ?? 0);
      document.getElementById('s-total').textContent = String(s.total_submissions ?? 0);
      document.getElementById('s-webgpu').textContent = String(s.webgpu_enabled_count ?? 0);
      document.getElementById('s-sw').textContent = String(s.software_fallback_count ?? 0);
      const clients = data.clients || {};
      state.rows = Object.keys(clients)
        .map((id) => ({ id, entry: clients[id] }))
        .sort((a, b) => (b.entry.last_seen || '').localeCompare(a.entry.last_seen || '') || Number(b.id) - Number(a.id));
      renderBars();
      render();
    }

    if (window.__VULCANIUM_MOCK_STATS__) {
      loadStats(window.__VULCANIUM_MOCK_STATS__);
    } else {
      fetch('/v1/stats')
        .then((r) => r.json())
        .then(loadStats)
        .catch(() => {
          const tbody = document.getElementById('tbody');
          tbody.textContent = '';
          const tr = el('tr');
          const td = el('td', 'empty', 'Failed to load telemetry stats.');
          td.colSpan = 5;
          tr.appendChild(td);
          tbody.appendChild(tr);
        });
    }
  </script>
</body>
</html>
`;
