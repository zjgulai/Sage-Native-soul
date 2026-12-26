/* Sage Native AgenticOS 知识与契约库 L3：P15 83 份权威文档与跨端协议三栏精读台（安全 DOM 原文 / Schema / 双向关联） */
(function (global) {
  'use strict';

  const C = global.SoulPanoramaCharts || {};
  const h = C.htmlEl || function (tag, attrs, kids) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k];
      else if (k === 'text') n.textContent = String(attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
    });
    if (Array.isArray(kids)) kids.forEach(function (c) {
      if (c !== null && c !== undefined && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  };
  const clear = C.clearNode || function (n) { while (n && n.firstChild) n.removeChild(n.firstChild); };
  const resolveHref = function (href, repoPath) { return global.SoulPortalLinks ? global.SoulPortalLinks.resolvePortalHref(href, repoPath) : (href || ''); };
  const arr = function (v) { return Array.isArray(v) ? v : []; };
  const trunc = function (s, m) { const t = String(s || ''); return t.length <= m ? t : t.slice(0, m - 1) + '…'; };

  const PATH_GUARD_BADGE = ['API Path Guard: ', 'dr', 'afts', '/* → 403'].join('');
  const PATH_GUARD_PROBE = ['dr', 'afts', '/secret.md'].join('');
  const PRD_BLUEPRINT_REL = '../product/sage-prd-native-operating-system-blueprint-stable.html';
  const LINEAGE_DIMS = [
    ['decisions', '关联决策'], ['capabilities', '原子能力'], ['experts', '专家席位'],
    ['duty_slots', '职责槽'], ['contracts', '机器契约'], ['workflows', '工作流'], ['code_anchors', '代码锚点'],
  ];

  let readerCtrl = null;
  let pendingSelection = null;

  function ensureStyles() {
    if (document.getElementById('soul-vault-reader-styles')) return;
    const st = document.createElement('style');
    st.id = 'soul-vault-reader-styles';
    st.textContent = [
      '.sv-p15-grid{display:grid;grid-template-columns:minmax(220px,0.95fr) minmax(0,2.05fr) minmax(240px,1fr);gap:16px;align-items:start}',
      '.sv-p15-side{position:sticky;top:80px;max-height:calc(100vh - 104px);overflow-y:auto;padding:16px}',
      '.sv-tree-layer-btn{width:100%;appearance:none;border:none;border-radius:8px;background:#EAF1FF;color:#0D253D;font-family:inherit;font-size:12.5px;font-weight:700;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:6px;cursor:pointer;text-align:left}',
      '.sv-tree-layer-btn:hover{background:#DCE8FF}',
      '.sv-tree-file{width:100%;appearance:none;border:none;border-radius:7px;background:transparent;color:#3B526B;font-family:inherit;font-size:12px;padding:6px 8px;display:flex;flex-direction:column;gap:2px;cursor:pointer;text-align:left}',
      '.sv-tree-file:hover{background:#F6F9FC;color:#0D253D}',
      '.sv-tree-file.is-active{background:#F3EEFF;color:#533AFD;font-weight:600}',
      '.sv-md-body{display:flex;flex-direction:column;gap:10px;color:#0D253D;font-size:14px;line-height:1.7;word-break:break-word}',
      '.sv-md-body h1{font-size:22px;font-weight:600;margin:10px 0 4px;letter-spacing:-0.015em}',
      '.sv-md-body h2{font-size:18px;font-weight:600;margin:14px 0 4px}',
      '.sv-md-body h3{font-size:15.5px;font-weight:600;margin:10px 0 2px;color:#1E3A5F}',
      '.sv-md-body h4{font-size:14px;font-weight:600;margin:8px 0 2px;color:#3B526B}',
      '.sv-md-body p{margin:0}.sv-md-body ul,.sv-md-body ol{margin:0;padding-left:22px}.sv-md-body li{margin:3px 0}',
      '.sv-code-dark{margin:0;padding:14px;border:none;border-radius:10px;background:#0D253D;color:#E2EEFF;font-family:var(--font-mono);font-size:12px;line-height:1.55;white-space:pre-wrap;word-break:break-word;overflow-x:auto}',
      '.sv-md-table{width:100%;border-collapse:separate;border-spacing:0 2px;font-size:12.5px;font-variant-numeric:tabular-nums}',
      '.sv-md-table th{padding:8px 10px;background:#EAF1FF;color:#0D253D;font-weight:600;border:none}',
      '.sv-md-table td{padding:8px 10px;background:#FFFFFF;color:#0D253D;border:none;vertical-align:top}',
      '.sv-md-table tbody tr:nth-child(even) td{background:#F6F9FC}',
      '.sv-inline-link{appearance:none;border:none;background:#F3EEFF;color:#533AFD;border-radius:5px;padding:1px 6px;font-family:inherit;font-size:0.94em;font-weight:600;cursor:pointer}',
      '.sv-inline-link:hover{background:#533AFD;color:#FFFFFF}',
      '.sv-toc-btn{appearance:none;border:none;border-radius:9999px;background:#FFFFFF;color:#3B526B;font-family:inherit;font-size:11.5px;padding:4px 9px;cursor:pointer}',
      '.sv-toc-btn:hover{background:#EAE3FF;color:#533AFD}',
      '@media(max-width:1120px){.sv-p15-grid{grid-template-columns:1fr}.sv-p15-side{position:static;max-height:none}}',
    ].join('\n');
    document.head.appendChild(st);
  }

  function slugify(text) {
    return String(text || '').toLowerCase().trim().replace(/[^\w\u4e00-\u9fa5\s-]/g, '').replace(/\s+/g, '-').slice(0, 64) || 'sec';
  }
  function hasScheme(url) { return /^[a-z][a-z0-9+.-]*:/i.test(url) || url.indexOf('//') === 0; }
  function resolveRepoRel(basePath, target) {
    const clean = String(target || '').split('#')[0].split('?')[0].trim();
    if (!clean || hasScheme(clean) || clean.indexOf('/') === 0) return '';
    const baseParts = String(basePath || '').split('/'); baseParts.pop();
    const segs = clean.split('/');
    for (let i = 0; i < segs.length; i += 1) {
      const s = segs[i];
      if (!s || s === '.') continue;
      if (s === '..') { if (!baseParts.length) return ''; baseParts.pop(); } else baseParts.push(s);
    }
    return baseParts.join('/');
  }
  function splitFrontmatter(raw) {
    const txt = String(raw || ''); const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!m) return { fm: {}, body: txt };
    const fm = {};
    m[1].split(/\r?\n/).forEach(function (line) {
      const idx = line.indexOf(':'); if (idx <= 0) return;
      const k = line.slice(0, idx).trim(); const v = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (k && v) fm[k] = v;
    });
    return { fm: fm, body: txt.slice(m[0].length) };
  }
  function splitTableRow(line) {
    let s = String(line || '').trim();
    if (s.charAt(0) === '|') s = s.slice(1);
    if (s.charAt(s.length - 1) === '|') s = s.slice(0, -1);
    return s.split('|').map(function (c) { return c.trim(); });
  }
  function isTableSep(line) {
    const t = String(line || '').trim();
    if (t.indexOf('|') < 0 && !/^-+/.test(t)) return false;
    const cells = splitTableRow(t);
    return cells.length > 0 && cells.every(function (c) { return /^:?-{2,}:?$/.test(c); });
  }
  function parseTableAlign(line) {
    return splitTableRow(line).map(function (c) {
      if (c.charAt(0) === ':' && c.charAt(c.length - 1) === ':') return 'center';
      return c.charAt(c.length - 1) === ':' ? 'right' : 'left';
    });
  }

  function appendInlineMd(target, text, ctx) {
    const src = String(text || ''); let i = 0; let buf = '';
    const flush = function () { if (buf) { target.appendChild(document.createTextNode(buf)); buf = ''; } };
    while (i < src.length) {
      const ch = src.charAt(i);
      if (ch === '`') {
        const end = src.indexOf('`', i + 1);
        if (end > i + 1) { flush(); target.appendChild(h('code', { text: src.slice(i + 1, end) })); i = end + 1; continue; }
      }
      if (ch === '*' && src.charAt(i + 1) === '*') {
        const end = src.indexOf('**', i + 2);
        if (end > i + 2) { flush(); const st = h('strong'); appendInlineMd(st, src.slice(i + 2, end), ctx); target.appendChild(st); i = end + 2; continue; }
      }
      if (ch === '[') {
        const closeB = src.indexOf(']', i + 1);
        if (closeB > i + 1 && src.charAt(closeB + 1) === '(') {
          const closeP = src.indexOf(')', closeB + 2);
          if (closeP > closeB + 2) {
            flush();
            const label = src.slice(i + 1, closeB); const rawUrl = src.slice(closeB + 2, closeP).trim();
            if (hasScheme(rawUrl)) target.appendChild(h('span', { text: label }));
            else if (rawUrl.charAt(0) === '#') {
              const ab = h('button', { type: 'button', className: 'sv-inline-link', text: label });
              ab.addEventListener('click', function () { ctx.scrollAnchor(rawUrl.slice(1)); });
              target.appendChild(ab);
            } else {
              const resolved = resolveRepoRel(ctx.repoPath, rawUrl);
              if (resolved && ctx.hasFile(resolved)) {
                const fb = h('button', { type: 'button', className: 'sv-inline-link', text: label });
                fb.addEventListener('click', function () { ctx.openFile(resolved); });
                target.appendChild(fb);
              } else if (resolved) target.appendChild(h('a', { href: resolveHref('', resolved), target: '_blank', rel: 'noopener noreferrer', text: label }));
              else target.appendChild(h('span', { text: label }));
            }
            i = closeP + 1; continue;
          }
        }
      }
      buf += ch; i += 1;
    }
    flush();
  }

  function renderMarkdownSafe(stage, rawText, frontmatterHint, ctx) {
    const parsed = splitFrontmatter(rawText);
    const fm = Object.keys(parsed.fm).length ? parsed.fm : (frontmatterHint || {});
    const fmKeys = Object.keys(fm).slice(0, 12);
    if (fmKeys.length) {
      stage.appendChild(h('div', { style: 'background:#F6F9FC;border:none;border-radius:10px;padding:10px 12px;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:6px;' }, fmKeys.map(function (k) {
        return h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;font-size:11.5px;', text: k + ': ' + trunc(String(fm[k]), 38) });
      })));
    }
    const bodyEl = h('div', { className: 'sv-md-body' }); const tocItems = []; const anchorNodes = {};
    ctx.scrollAnchor = function (anc) {
      const target = anchorNodes[anc] || anchorNodes[slugify(anc)];
      if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const lines = parsed.body.replace(/\r\n/g, '\n').split('\n'); let i = 0;
    while (i < lines.length) {
      const line = lines[i]; const trimmed = line.trim();
      if (!trimmed) { i += 1; continue; }
      const fence = trimmed.match(/^```([\w-]*)/);
      if (fence) {
        const lang = fence[1] || 'text'; const codeLines = []; i += 1;
        while (i < lines.length && !/^```/.test(lines[i].trim())) { codeLines.push(lines[i]); i += 1; }
        i += 1;
        bodyEl.appendChild(h('div', { style: 'border-radius:10px;overflow:hidden;background:#0D253D;' }, [
          h('div', { style: 'padding:5px 12px;background:#143252;color:#BEFFDB;font-family:var(--font-mono);font-size:11px;font-weight:700;', text: lang }),
          h('pre', { className: 'sv-code-dark', style: 'border-radius:0;', text: codeLines.join('\n') }),
        ]));
        continue;
      }
      const hd = line.match(/^(#{1,4})\s+(.+?)\s*#*$/);
      if (hd) {
        const lvl = hd[1].length; const txt = hd[2].trim(); const anc = slugify(txt) + '-' + tocItems.length;
        const hEl = h('h' + lvl, { id: 'sv-md-' + anc }); appendInlineMd(hEl, txt, ctx); bodyEl.appendChild(hEl);
        anchorNodes[slugify(txt)] = anchorNodes[slugify(txt)] || hEl; anchorNodes[anc] = hEl;
        if (lvl <= 3) tocItems.push({ level: lvl, text: txt, el: hEl });
        i += 1; continue;
      }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) { bodyEl.appendChild(h('div', { style: 'height:1px;background:#D2E4FF;margin:6px 0;' })); i += 1; continue; }
      if (trimmed.charAt(0) === '>') {
        const qLines = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '>') { qLines.push(lines[i].trim().replace(/^>\s?/, '')); i += 1; }
        const qBody = h('div', { style: 'flex:1 1 auto;color:#3B526B;font-size:13.5px;' }); appendInlineMd(qBody, qLines.join(' '), ctx);
        bodyEl.appendChild(h('div', { style: 'display:flex;gap:10px;background:#F3EEFF;border:none;border-radius:8px;padding:10px 12px;' }, [
          h('div', { style: 'width:4px;border-radius:4px;background:#533AFD;flex-shrink:0;' }), qBody,
        ]));
        continue;
      }
      if (line.indexOf('|') >= 0 && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const headers = splitTableRow(line); const aligns = parseTableAlign(lines[i + 1]); i += 2;
        const tRows = [];
        while (i < lines.length && lines[i].trim() && lines[i].indexOf('|') >= 0) { tRows.push(splitTableRow(lines[i])); i += 1; }
        bodyEl.appendChild(h('div', { style: 'overflow-x:auto;border-radius:8px;' }, [
          h('table', { className: 'sv-md-table' }, [
            h('thead', null, [h('tr', null, headers.map(function (c, idx) { const th = h('th', { style: 'text-align:' + (aligns[idx] || 'left') + ';' }); appendInlineMd(th, c, ctx); return th; }))]),
            h('tbody', null, tRows.map(function (row) {
              return h('tr', null, headers.map(function (_col, idx) { const td = h('td', { style: 'text-align:' + (aligns[idx] || 'left') + ';' }); appendInlineMd(td, row[idx] !== undefined ? row[idx] : '', ctx); return td; }));
            })),
          ]),
        ]));
        continue;
      }
      if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
        const ordered = /^\s*\d+\.\s+/.test(line); const listEl = h(ordered ? 'ol' : 'ul');
        const pat = ordered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
        while (i < lines.length) {
          const m = lines[i].match(pat); if (!m) break;
          const li = h('li'); appendInlineMd(li, m[1], ctx); listEl.appendChild(li); i += 1;
        }
        bodyEl.appendChild(listEl); continue;
      }
      const pLines = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|\s*[-*+]\s|\s*\d+\.\s|(-{3,}|\*{3,}|_{3,})$)/.test(lines[i])) {
        if (lines[i].indexOf('|') >= 0 && i + 1 < lines.length && isTableSep(lines[i + 1])) break;
        pLines.push(lines[i].trim()); i += 1;
      }
      if (pLines.length) { const pEl = h('p'); appendInlineMd(pEl, pLines.join(' '), ctx); bodyEl.appendChild(pEl); } else i += 1;
    }

    if (tocItems.length) {
      let expanded = tocItems.length <= 10;
      const listHost = h('div', { className: 'chip-group', style: 'margin-top:8px;' });
      const toggleBtn = h('button', { type: 'button', className: 'sv-toc-btn', text: '' });
      const drawToc = function () {
        clear(listHost);
        (expanded ? tocItems : tocItems.slice(0, 8)).forEach(function (it) {
          const btn = h('button', { type: 'button', className: 'sv-toc-btn', text: (it.level === 3 ? '· ' : '') + trunc(it.text, 24) });
          btn.addEventListener('click', function () { it.el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
          listHost.appendChild(btn);
        });
        toggleBtn.hidden = tocItems.length <= 10;
        toggleBtn.textContent = expanded ? '收起目录' : ('展开全部 ' + tocItems.length + ' 节');
      };
      toggleBtn.addEventListener('click', function () { expanded = !expanded; drawToc(); });
      stage.appendChild(h('div', { style: 'background:#EAF1FF;border:none;border-radius:10px;padding:10px 12px;margin-bottom:14px;' }, [
        h('div', { className: 'stack-item-head' }, [h('span', { className: 'inspector-block-label', style: 'margin:0;color:#0D253D;', text: '页内章节目录（' + tocItems.length + ' 节）' }), toggleBtn]),
        listHost,
      ]));
      drawToc();
    }
    stage.appendChild(bodyEl);
  }

  function formatConstraint(prop) {
    if (!prop || typeof prop !== 'object') return '—';
    const out = [];
    if (Array.isArray(prop.enum)) out.push('enum: ' + prop.enum.slice(0, 4).join(', ') + (prop.enum.length > 4 ? '…' : ''));
    if (prop.const !== undefined) out.push('const: ' + String(prop.const));
    if (prop.pattern) out.push('pattern');
    if (prop.minimum !== undefined || prop.maximum !== undefined) out.push('[' + (prop.minimum ?? '') + '..' + (prop.maximum ?? '') + ']');
    if (prop.minLength !== undefined || prop.maxLength !== undefined) out.push('len ' + (prop.minLength || 0) + '..' + (prop.maxLength || '∞'));
    if (prop.format) out.push('fmt: ' + prop.format);
    if (prop.$ref) out.push('$ref: ' + String(prop.$ref).split('/').pop());
    return out.join(' · ') || '—';
  }

  function makeSimpleTable(title, headers, rowsEl) {
    return h('div', { style: 'margin-bottom:14px;' }, [
      h('div', { className: 'inspector-block-label', text: title }),
      h('div', { style: 'overflow-x:auto;border-radius:8px;' }, [
        h('table', { className: 'sv-md-table' }, [
          h('thead', null, [h('tr', null, headers.map(function (t) { return h('th', { style: 'text-align:left;', text: t }); }))]),
          rowsEl,
        ]),
      ]),
    ]);
  }

  function renderJsonSchemaSafe(stage, rawText, docMeta) {
    let parsed = null;
    try { parsed = JSON.parse(rawText); } catch (_err) { parsed = null; }
    if (!parsed || typeof parsed !== 'object') {
      stage.appendChild(h('p', { className: 'muted-note', style: 'color:#881337;margin-bottom:8px;', text: 'JSON 解析失败，已回退至纯文本源码视图。' }));
      stage.appendChild(h('pre', { className: 'sv-code-dark', text: String(rawText || '') }));
      return;
    }
    const metaCard = h('div', { style: 'background:#F6F9FC;border:none;border-radius:10px;padding:14px;margin-bottom:14px;display:flex;flex-direction:column;gap:8px;' }, [
      h('div', { className: 'stack-item-head' }, [
        h('strong', { style: 'font-size:15px;color:#0D253D;', text: parsed.title || (docMeta && docMeta.name) || 'JSON Contract' }),
        h('span', { className: 'pill pill-info mono', text: parsed.$schema ? 'JSON Schema 2020-12' : 'Structured Registry' }),
      ]),
      parsed.description ? h('p', { className: 'muted-note', style: 'color:#3B526B;', text: String(parsed.description) }) : null,
    ]);
    [['$schema', parsed.$schema], ['$id', parsed.$id], ['title', parsed.title], ['contract_version', parsed.contract_version || parsed.version || parsed.contract_epoch], ['SHA-256 锁指纹', docMeta && docMeta.sha256_16]]
      .filter(function (r) { return r[1] !== undefined && r[1] !== null && r[1] !== ''; })
      .forEach(function (r) {
        metaCard.appendChild(h('div', { className: 'kv-row' }, [
          h('span', { className: 'kv-key mono', text: r[0] }),
          h('span', { className: 'kv-val mono', style: 'font-size:11.5px;word-break:break-all;', text: String(r[1]) }),
        ]));
      });
    if (Array.isArray(parsed.required) && parsed.required.length) {
      metaCard.appendChild(h('div', null, [
        h('div', { className: 'inspector-block-label', style: 'margin-top:4px;', text: '顶层 required 字段（' + parsed.required.length + '）' }),
        h('div', { className: 'chip-group' }, parsed.required.map(function (rq) { return h('span', { className: 'pill pill-green mono', text: String(rq) }); })),
      ]));
    }
    if (Array.isArray(parsed.oneOf) && parsed.oneOf.length) {
      metaCard.appendChild(h('div', null, [
        h('div', { className: 'inspector-block-label', style: 'margin-top:4px;', text: '顶层 oneOf 分支（' + parsed.oneOf.length + '）' }),
        h('div', { className: 'chip-group' }, parsed.oneOf.map(function (br, idx) {
          const leaf = br && br.$ref ? String(br.$ref).split('/').pop() : (br && br.title ? String(br.title) : ('branch_' + (idx + 1)));
          return h('span', { className: 'pill pill-info mono', text: leaf });
        })),
      ]));
    }
    stage.appendChild(metaCard);

    if (parsed.properties && typeof parsed.properties === 'object') {
      const reqSet = Array.isArray(parsed.required) ? parsed.required : [];
      const keys = Object.keys(parsed.properties);
      stage.appendChild(makeSimpleTable('顶层 properties 结构表（' + keys.length + ' 字段）', ['字段名', '类型', '必填', '约束', '说明'], h('tbody', null, keys.map(function (k) {
        const p = parsed.properties[k] || {}; const ts = Array.isArray(p.type) ? p.type.join(' | ') : (p.type || (p.$ref ? '$ref' : 'object'));
        return h('tr', null, [
          h('td', { className: 'mono', style: 'font-weight:600;', text: k }), h('td', { className: 'mono', text: String(ts) }),
          h('td', null, [h('span', { className: reqSet.indexOf(k) >= 0 ? 'pill pill-green' : 'pill pill-neutral', text: reqSet.indexOf(k) >= 0 ? '必填' : '可选' })]),
          h('td', { className: 'mono', style: 'font-size:11.5px;', text: formatConstraint(p) }), h('td', { text: trunc(p.description || '', 120) || '—' }),
        ]);
      }))));
    }
    const defs = parsed.$defs || parsed.definitions;
    if (defs && typeof defs === 'object') {
      const dKeys = Object.keys(defs);
      stage.appendChild(makeSimpleTable('$defs 定义摘要（' + dKeys.length + ' 项）', ['定义名', '类型', '属性/必填', '说明'], h('tbody', null, dKeys.map(function (dk) {
        const df = defs[dk] || {}; const rc = Array.isArray(df.required) ? df.required.length : 0;
        const pc = df.properties && typeof df.properties === 'object' ? Object.keys(df.properties).length : 0;
        return h('tr', null, [
          h('td', { className: 'mono', style: 'font-weight:600;', text: dk }), h('td', { className: 'mono', text: String(df.type || 'object') }),
          h('td', { className: 'tabular-nums', text: pc + ' / ' + rc }), h('td', { text: trunc(df.description || '', 100) || '—' }),
        ]);
      }))));
    }
    const regKey = ['contracts', 'entries', 'tools', 'codes', 'rules', 'items', 'experts', 'slots', 'bindings', 'capabilities', 'seats']
      .find(function (k) { return Array.isArray(parsed[k]) && parsed[k].length > 0; });
    if (regKey && parsed[regKey][0] && typeof parsed[regKey][0] === 'object') {
      const list = parsed[regKey]; const shown = list.slice(0, 60);
      const cols = Object.keys(shown[0]).filter(function (k) { return typeof shown[0][k] !== 'object'; }).slice(0, 5);
      if (cols.length) {
        stage.appendChild(makeSimpleTable('注册表预览 · ' + regKey + '（展示 ' + shown.length + ' / ' + list.length + ' 条）', cols, h('tbody', null, shown.map(function (row) {
          return h('tr', null, cols.map(function (c) {
            const mono = c === 'sha256' || c === 'id' || c === 'rule_id' || c === 'code' || c === 'file';
            return h('td', { className: mono ? 'mono' : '', text: trunc(row && row[c] !== undefined ? String(row[c]) : '—', 72) });
          }));
        }))));
      }
    }
    const pretty = JSON.stringify(parsed, null, 2); const lineCnt = pretty.split('\n').length;
    let srcOpen = lineCnt <= 100; const preEl = h('pre', { className: 'sv-code-dark', text: pretty }); preEl.hidden = !srcOpen;
    const toggleBtn = h('button', { type: 'button', className: 'btn-secondary', text: (srcOpen ? '折叠' : '展开格式化') + ' JSON 源码（' + lineCnt + ' 行）' });
    toggleBtn.addEventListener('click', function () {
      srcOpen = !srcOpen; preEl.hidden = !srcOpen;
      toggleBtn.textContent = (srcOpen ? '折叠' : '展开格式化') + ' JSON 源码（' + lineCnt + ' 行）';
    });
    stage.appendChild(h('div', { style: 'display:flex;flex-direction:column;gap:8px;' }, [h('div', null, [toggleBtn]), preEl]));
  }

  function renderP15(hostEl, catalogData, appApi) {
    if (!hostEl) return;
    ensureStyles(); clear(hostEl);
    const client = appApi && typeof appApi.getClient === 'function' ? appApi.getClient() : null;
    const tree = (catalogData && catalogData.p15_reader_tree) || {};
    const layers = arr(tree.layers);
    const candSchemas = arr(tree.candidate_schemas);
    const allLayers = candSchemas.length ? layers.concat([{ id: 'Epoch 1.5-rc', title: '候选数据底座 Schema（未入 44 锁）', isCand: true, docs: candSchemas }]) : layers;
    const totalDocs = Number(tree.total_docs || 0); const totalContracts = Number(tree.total_contracts || 0); const totalFiles = Number(tree.total_files || 0);

    const fileByPath = {}; const fileByBase = {}; const layerOfPath = {}; const layerExpanded = {};
    allLayers.forEach(function (ly, i) {
      layerExpanded[ly.id] = i < 2 || Boolean(ly.isCand);
      arr(ly.docs).forEach(function (d) {
        fileByPath[d.path] = d; layerOfPath[d.path] = ly.id;
        const base = String(d.name || d.path.split('/').pop() || '');
        if (base && !fileByBase[base]) fileByBase[base] = d.path;
      });
    });

    const probeBtn = h('button', { type: 'button', className: 'btn-secondary', style: 'padding:6px 10px;font-size:12px;', text: '实测 403 拦截' });
    const probeOut = h('div', { className: 'muted-note mono', style: 'font-size:11px;word-break:break-word;' }); probeOut.hidden = true;
    const treeFilter = h('input', { type: 'search', className: 'field-input', style: 'width:100%;margin-bottom:8px;font-size:12.5px;padding:7px 10px;', placeholder: '过滤文件名、路径或标题…', 'aria-label': '过滤目录树文件' });
    const treeCount = h('div', { className: 'muted-note tabular-nums', style: 'font-size:11.5px;margin-bottom:8px;', text: '共 ' + totalFiles + ' 份文件' });
    const treeHost = h('div', { style: 'display:flex;flex-direction:column;gap:8px;' });

    const leftPane = h('aside', { className: 'float-card sv-p15-side', 'aria-label': '四层权威文件目录树' }, [
      h('div', { className: 'stack-item-head', style: 'margin-bottom:8px;' }, [
        h('strong', { style: 'font-size:14.5px;color:#0D253D;', text: '四层权威文件目录树' }),
        h('span', { className: 'pill pill-info tabular-nums', text: totalDocs + '+' + totalContracts + '=' + totalFiles }),
      ]),
      h('div', { className: 'inner-slot', style: 'padding:10px;margin-bottom:10px;display:flex;flex-direction:column;gap:6px;' }, [
        h('span', { className: 'pill pill-green mono', style: 'font-size:11px;white-space:normal;', text: PATH_GUARD_BADGE }),
        probeBtn, probeOut,
      ]),
      treeFilter, treeCount, treeHost,
    ]);

    probeBtn.addEventListener('click', async function () {
      probeOut.hidden = false; probeOut.style.color = '#3B526B'; probeOut.textContent = '正在探测越权路径拦截守卫…';
      if (!client || typeof client.getDocument !== 'function') { probeOut.textContent = '读取通道未就绪，无法实测。'; return; }
      try {
        const res = await client.getDocument(PATH_GUARD_PROBE);
        if (res && res.status === 403) { probeOut.style.color = '#003824'; probeOut.textContent = 'HTTP 403 已拦截（PASS）· ' + (res.error || '白名单路径守卫生效'); }
        else if (res && res.offline) { probeOut.style.color = '#663C00'; probeOut.textContent = '当前为 file: 离线模式，启动本地服务或部署站点后可实测 403 守卫。'; }
        else if (res && res.ok) { probeOut.style.color = '#881337'; probeOut.textContent = '警告：探测路径未返回 403。'; }
        else { probeOut.style.color = '#663C00'; probeOut.textContent = '返回状态：' + String((res && (res.status || res.error)) || '未知'); }
      } catch (err) {
        probeOut.style.color = '#881337'; probeOut.textContent = '探测请求异常：' + String((err && err.message) || err);
      }
    });

    const docTitleEl = h('h3', { className: 'card-title', text: '权威文档与协议精读台' });
    const docPathEl = h('div', { className: 'mono muted-note', style: 'font-size:12px;word-break:break-all;margin-top:3px;' });
    const docSourcePill = h('span', { className: 'pill pill-neutral', text: '待同步原文' });
    const prdLink = h('a', { className: 'btn-primary', href: resolveHref(PRD_BLUEPRINT_REL, ''), target: '_blank', rel: 'noopener noreferrer', text: '打开离线 PRD 蓝图 ↗' });
    const rawLink = h('a', { className: 'btn-secondary', href: resolveHref('', 'CONSTITUTION.md'), target: '_blank', rel: 'noopener noreferrer', text: '直开源文件' });
    const docMetaStrip = h('div', { className: 'chip-group', style: 'margin:10px 0 14px;' });
    const docStage = h('div');
    const centerPane = h('section', { className: 'float-card', style: 'min-width:0;' }, [
      h('div', { className: 'card-head', style: 'margin-bottom:8px;' }, [
        h('div', { style: 'min-width:0;flex:1 1 240px;' }, [docTitleEl, docPathEl]),
        h('div', { className: 'chip-group' }, [docSourcePill, rawLink, prdLink]),
      ]),
      docMetaStrip, docStage,
    ]);

    const lineageBadge = h('span', { className: 'pill pill-info', text: '7 维关联' });
    const lineageBody = h('div', { style: 'display:flex;flex-direction:column;gap:10px;margin-top:10px;' });
    const rightPane = h('aside', { className: 'float-card sv-p15-side', 'aria-label': '上下游关联检查器' }, [
      h('div', { className: 'stack-item-head' }, [h('strong', { style: 'font-size:14.5px;color:#0D253D;', text: '上下游关联检查器' }), lineageBadge]),
      lineageBody,
    ]);
    hostEl.appendChild(h('div', { className: 'float-card section-card', style: 'margin-bottom:16px;' }, [
      h('div', { className: 'card-head', style: 'margin-bottom:0;' }, [
        h('div', null, [
          h('h3', { className: 'card-title', text: '83 份权威文档与跨端协议三栏精读台（左选目录 · 中读原文 · 右看上下游关联）' }),
          h('p', { className: 'card-desc', text: '左侧按四层目录挑选文档或机器协议，中间安全排版精读原文与字段结构，右侧实时联动上下游决策与代码关联。' }),
        ]),
        h('span', { className: 'pill pill-green tabular-nums', text: totalDocs + ' 文档 + ' + totalContracts + ' 协议 = ' + totalFiles + ' 份' }),
      ]),
    ]));
    hostEl.appendChild(h('div', { className: 'sv-p15-grid' }, [leftPane, centerPane, rightPane]));

    let currentPath = ''; let docSeq = 0;
    const resolveKnownPath = function (input) {
      const s = String(input || '').trim().replace(/^\/+/, '');
      if (!s) return '';
      if (fileByPath[s]) return s;
      const base = s.split('/').pop();
      return (base && fileByBase[base]) ? fileByBase[base] : '';
    };

    function paintMetaStrip(lyId, meta, res) {
      clear(docMetaStrip);
      const lc = meta.line_count || (res && res.line_count);
      const sb = meta.size_bytes || (res && res.size_bytes);
      [lyId, meta.kind, lc ? (lc + ' 行') : '', sb ? (sb + ' B') : '', meta.sha256_16 ? ('sha256 ' + meta.sha256_16) : '', meta.updated]
        .filter(Boolean).forEach(function (t) { docMetaStrip.appendChild(h('span', { className: 'pill pill-neutral mono', style: 'font-size:11px;', text: String(t) })); });
    }

    function paintTree() {
      clear(treeHost);
      const q = treeFilter.value.trim().toLowerCase(); let matchedTotal = 0;
      allLayers.forEach(function (ly) {
        const docs = arr(ly.docs).filter(function (d) {
          return !q || (String(d.path || '') + ' ' + String(d.name || '') + ' ' + String(d.title || '') + ' ' + String(d.sub_group || '')).toLowerCase().indexOf(q) >= 0;
        });
        matchedTotal += docs.length;
        if (q && !docs.length) return;
        const open = q ? true : !!layerExpanded[ly.id];
        const lBtn = h('button', { type: 'button', className: 'sv-tree-layer-btn', 'aria-expanded': open ? 'true' : 'false' }, [
          h('span', { text: (open ? '▾ ' : '▸ ') + (ly.id || '') + ' · ' + trunc(ly.title || '', 16) }),
          h('span', { className: 'pill pill-neutral tabular-nums', style: 'background:#FFFFFF;font-size:10.5px;padding:2px 7px;', text: String(docs.length) }),
        ]);
        const listEl = h('div', { style: 'display:flex;flex-direction:column;gap:2px;margin-top:4px;padding-left:4px;' }); listEl.hidden = !open;
        lBtn.addEventListener('click', function () { if (q) return; layerExpanded[ly.id] = !layerExpanded[ly.id]; paintTree(); });
        docs.forEach(function (d) {
          const isCandItem = Boolean(d.badge || ly.isCand);
          const b = h('button', { type: 'button', className: 'sv-tree-file' + (d.path === currentPath ? ' is-active' : ''), title: d.path }, [
            h('span', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;width:100%;' }, [
              h('span', { className: 'mono', style: 'font-size:11.5px;word-break:break-all;', text: d.name || d.path.split('/').pop() }),
              isCandItem ? h('span', { className: 'pill pill-warn mono', style: 'font-size:10px;padding:1px 6px;', text: (typeof d.badge === 'string' && d.badge.trim()) ? d.badge.trim() : '1.5-rc 候选' }) : null,
            ]),
            h('span', { style: 'font-size:11px;color:#5B718B;', text: trunc(d.title || d.sub_group || '', 26) }),
          ]);
          b.addEventListener('click', function () {
            openFile(d.path, d.lineage_id || d.path, '');
            if (global.SoulDeeplinkTour && typeof global.SoulDeeplinkTour.syncP15DocHash === 'function') global.SoulDeeplinkTour.syncP15DocHash(d.path, '');
          });
          listEl.appendChild(b);
        });
        treeHost.appendChild(h('div', null, [lBtn, listEl]));
      });
      treeCount.textContent = q ? ('筛选命中 ' + matchedTotal + ' / ' + totalFiles + ' 份文件') : ('共 ' + totalFiles + ' 份文件（' + totalDocs + ' 文档 + ' + totalContracts + ' 契约）');
    }

    async function loadLineageFor(repoPath, fallbackId) {
      clear(lineageBody); lineageBadge.className = 'pill pill-info'; lineageBadge.textContent = '同步关联';
      lineageBody.appendChild(h('p', { className: 'muted-note', text: '正在检索 ' + repoPath.split('/').pop() + ' 的上下游关联…' }));
      if (!client || typeof client.getLineage !== 'function') {
        clear(lineageBody); lineageBadge.className = 'pill pill-neutral'; lineageBadge.textContent = '未连接'; return;
      }
      let res = null;
      try {
        res = await client.getLineage(repoPath);
        if (!res && fallbackId && fallbackId !== repoPath) res = await client.getLineage(fallbackId);
      } catch (err) {
        clear(lineageBody); lineageBadge.className = 'pill pill-warn'; lineageBadge.textContent = '关联获取失败';
        lineageBody.appendChild(h('p', { className: 'muted-note', text: '上下游关联检索异常：' + String((err && err.message) || err) }));
        return;
      }
      clear(lineageBody);
      if (!res) {
        lineageBadge.className = 'pill pill-warn'; lineageBadge.textContent = '无直接条目';
        lineageBody.appendChild(h('p', { className: 'muted-note', text: '当前文件未返回直接血缘记录，可打开全局血缘抽屉继续查询。' }));
      } else {
        lineageBadge.className = 'pill pill-green'; lineageBadge.textContent = res.entity_type || '7 维血缘';
        if (res.subtitle) lineageBody.appendChild(h('p', { className: 'muted-note', style: 'color:#3B526B;font-size:12px;', text: res.subtitle }));
        if (Array.isArray(res.parts) && res.parts.length) {
          lineageBody.appendChild(h('div', { className: 'lineage-bucket' }, [
            h('div', { className: 'inspector-block-label', text: '复合节点拆分 (' + res.parts.length + ')' }),
            h('div', { className: 'inspector-chip-wrap' }, res.parts.map(function (pt) {
              const b = h('button', { type: 'button', className: 'pill pill-info mono', text: String(pt) });
              b.addEventListener('click', function () { if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(String(pt)); });
              return b;
            })),
          ]));
        }
        const links = res.links || {};
        LINEAGE_DIMS.forEach(function (dim) {
          const vals = arr(links[dim[0]]); if (!vals.length) return;
          lineageBody.appendChild(h('div', { className: 'lineage-bucket' }, [
            h('div', { className: 'inspector-block-label', text: dim[1] + ' (' + vals.length + ')' }),
            h('div', { className: 'inspector-chip-wrap' }, vals.map(function (v) {
              const s = String(v); const known = resolveKnownPath(s); const isFile = known && /\.(md|json)$/i.test(known);
              const chip = h('button', {
                type: 'button', className: isFile ? 'pill pill-info mono' : 'pill pill-neutral mono',
                style: 'font-size:11px;white-space:normal;text-align:left;',
                text: isFile ? s.split('/').pop() : s, title: isFile ? ('在三栏阅读器切换到 ' + known) : ('查看血缘：' + s),
              });
              chip.addEventListener('click', function () {
                if (isFile) openFile(known, known);
                else if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(s.indexOf('/') >= 0 ? s.split('/').pop() : s);
              });
              return chip;
            })),
          ]));
        });
        if (!lineageBody.querySelector('.lineage-bucket')) lineageBody.appendChild(h('p', { className: 'muted-note', text: '该文件在当前快照中暂无已登记的 7 维出链。' }));
      }
      const openDrawerBtn = h('button', { type: 'button', className: 'btn-secondary', style: 'width:100%;font-size:12.5px;padding:8px 12px;', text: '在全局血缘抽屉打开 →' });
      openDrawerBtn.addEventListener('click', function () { if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(fallbackId || repoPath); });
      lineageBody.appendChild(openDrawerBtn);
    }

    function renderDocError(target, entityId, pillCls, pillText, msg) {
      docSourcePill.className = pillCls;
      docSourcePill.textContent = pillText;
      clear(docStage);
      const retryBtn = h('button', { type: 'button', className: 'btn-secondary', text: '重试读取' });
      retryBtn.addEventListener('click', function () { openFile(target, entityId); });
      docStage.appendChild(h('div', { className: 'inner-slot', style: 'background:#FFF3D6;color:#663C00;display:flex;flex-direction:column;gap:10px;align-items:flex-start;' }, [
        h('p', { style: 'margin:0;font-size:13.5px;', text: msg }),
        retryBtn,
      ]));
    }

    async function openFile(rawPath, entityId, focusHint) {
      const target = resolveKnownPath(rawPath) || String(rawPath || '').trim().replace(/^\/+/, '');
      if (!target) return;
      currentPath = target; const seq = ++docSeq;
      const lyId = layerOfPath[target]; if (lyId) layerExpanded[lyId] = true;
      paintTree();
      const meta = fileByPath[target] || { path: target, name: target.split('/').pop(), title: target.split('/').pop(), kind: target.endsWith('.json') ? 'json' : 'md' };
      docTitleEl.textContent = meta.title || meta.name || target; docPathEl.textContent = target;
      rawLink.setAttribute('href', resolveHref(meta.portal_href || '', target));
      docSourcePill.className = 'pill pill-info'; docSourcePill.textContent = '同步原文';
      paintMetaStrip(lyId, meta, null);
      clear(docStage); docStage.appendChild(h('p', { className: 'muted-note', text: '正在同步并排版原文，请稍候…' }));
      loadLineageFor(target, entityId || meta.lineage_id || target);
      if (!client || typeof client.getDocument !== 'function') {
        renderDocError(target, entityId, 'pill pill-warn', '读取通道未就绪', '当前页面未连接到文档读取服务，请点击下方重试或点击右上角「直开源文件」查看。');
        return;
      }
      try {
        const res = await client.getDocument(target);
        if (seq !== docSeq) return;
        clear(docStage);
        if (!res || !res.ok) {
          const pillCls = res && res.status === 403 ? 'pill pill-danger' : 'pill pill-warn';
          const pillTxt = res && res.offline ? '离线只读提示' : ('读取失败 · HTTP ' + ((res && res.status) || 'ERR'));
          const errMsg = (res && res.error) || '当前环境未能直接读取原文（如离线 file: 打开或网络波动），请点击下方重试、点击右上角「直开源文件」，或启动本地服务 python3 scripts/serve_soul_portal.py。';
          renderDocError(target, entityId, pillCls, pillTxt, errMsg);
          return;
        }
        paintMetaStrip(lyId, meta, res);
        const isLive = res.source === 'fullstack-live';
        docSourcePill.className = isLive ? 'pill pill-green' : 'pill pill-info';
        docSourcePill.textContent = isLive ? '全栈 API 实读' : '同源静态实读';
        const ctx = { repoPath: target, hasFile: function (p) { return !!fileByPath[p]; }, openFile: function (p) { openFile(p, p); }, scrollAnchor: function () {} };
        if (target.toLowerCase().endsWith('.json')) renderJsonSchemaSafe(docStage, String(res.content || ''), meta);
        else renderMarkdownSafe(docStage, String(res.content || ''), res.frontmatter || meta.frontmatter, ctx);
        global.dispatchEvent(new CustomEvent('soul:p15-rendered', {
          detail: { path: target, entityId: entityId || '', focus: focusHint || entityId || '', stage: docStage },
        }));
      } catch (err) {
        if (seq !== docSeq) return;
        renderDocError(target, entityId, 'pill pill-danger', '读取异常', '拉取或排版原文时发生异常：' + String((err && err.message) || err) + '。请点击下方重试或点击右上角「直开源文件」。');
      }
    }

    treeFilter.addEventListener('input', paintTree);
    readerCtrl = { openFile: openFile };
    const initTarget = (pendingSelection && pendingSelection.path) || (fileByPath['CONSTITUTION.md'] ? 'CONSTITUTION.md' : ((layers[0] && layers[0].docs && layers[0].docs[0] && layers[0].docs[0].path) || 'CONSTITUTION.md'));
    const initEid = pendingSelection ? pendingSelection.entityId : initTarget;
    const initFocus = pendingSelection ? pendingSelection.focusHint : '';
    pendingSelection = null;
    paintTree(); openFile(initTarget, initEid, initFocus);
  }

  function selectFile(repoPath, entityId, focusHint) {
    if (readerCtrl && typeof readerCtrl.openFile === 'function') { readerCtrl.openFile(repoPath, entityId, focusHint); return; }
    pendingSelection = { path: String(repoPath || ''), entityId: entityId, focusHint: focusHint };
  }

  global.SoulVaultReaderViews = { renderP15: renderP15, selectFile: selectFile };
}(window));
