/* Sage Native AgenticOS 原生可交互 SVG 图表：五端六仓桑基图、宪法金字塔、过渡时钟 */
(function (global) {
  'use strict';

  const SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');

  function svgEl(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      }
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function htmlEl(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (k === 'className') node.className = attrs[k];
        else if (k === 'text') node.textContent = String(attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      }
    }
    if (Array.isArray(children)) {
      for (let i = 0; i < children.length; i += 1) {
        const c = children[i];
        if (c === null || c === undefined || c === false) continue;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  function clearNode(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function pickSealBadge(sealStatus) {
    const raw = String(sealStatus || '').trim();
    const low = raw.toLowerCase();
    if (!raw) return { cls: 'pill pill-neutral', text: '未标注状态' };
    if (low.indexOf('frozen') >= 0 || low.indexOf('sealed') >= 0 || low.indexOf('locked') >= 0 || low.indexOf('pinned') >= 0 || low.indexOf('active') >= 0 || raw.indexOf('封版') >= 0 || raw.indexOf('已锁') >= 0) {
      return { cls: 'pill pill-green', text: raw };
    }
    if (low.indexOf('preparing') >= 0 || low.indexOf('pending') >= 0 || low.indexOf('conditional') >= 0 || low.indexOf('gap') >= 0 || raw.indexOf('待') >= 0 || raw.indexOf('条件') >= 0) {
      return { cls: 'pill pill-warn', text: raw };
    }
    return { cls: 'pill pill-info', text: raw };
  }

  function truncateLabel(text, maxChars) {
    const s = String(text || '');
    return s.length <= maxChars ? s : s.slice(0, maxChars - 1) + '…';
  }

  const TIER_COLORS = [
    { fill: '#1E3A5F', text: '#FFFFFF', sub: '#C7DCFF', link: '#D6E6FF', linkActive: '#2A5DA8' },
    { fill: '#2B4C7E', text: '#FFFFFF', sub: '#D2E4FF', link: '#DCE7FB', linkActive: '#3B64B2' },
    { fill: '#533AFD', text: '#FFFFFF', sub: '#E6DFFF', link: '#E1D9FF', linkActive: '#533AFD' },
    { fill: '#0D253D', text: '#FFFFFF', sub: '#BEFFDB', link: '#CDEFE0', linkActive: '#007B4A' },
    { fill: '#006B47', text: '#FFFFFF', sub: '#BEFFDB', link: '#C6F5DC', linkActive: '#006B47' },
  ];

  function renderSankey(host, legendHost, inspectorHost, sankeyData) {
    clearNode(host);
    clearNode(legendHost);
    clearNode(inspectorHost);
    const nodes = sankeyData && Array.isArray(sankeyData.nodes) ? sankeyData.nodes.slice() : [];
    const links = sankeyData && Array.isArray(sankeyData.links) ? sankeyData.links.slice() : [];
    const tiersRaw = sankeyData && Array.isArray(sankeyData.tiers) ? sankeyData.tiers : [];
    if (!nodes.length) {
      host.appendChild(htmlEl('p', { className: 'muted-note', text: '当前快照暂无桑基节点数据。' }));
      inspectorHost.appendChild(htmlEl('p', { className: 'muted-note', text: '无可展示的节点明细。' }));
      return;
    }

    const tierBuckets = {};
    const tierOrder = [];
    for (let i = 0; i < nodes.length; i += 1) {
      const tKey = String(nodes[i].tier !== undefined ? nodes[i].tier : 0);
      if (!tierBuckets[tKey]) { tierBuckets[tKey] = []; tierOrder.push(tKey); }
      tierBuckets[tKey].push(nodes[i]);
    }
    tierOrder.sort(function (a, b) {
      const na = Number(a); const nb = Number(b);
      return (!Number.isNaN(na) && !Number.isNaN(nb)) ? na - nb : a.localeCompare(b);
    });

    const W = 900; const H = 392; const padX = 20; const topHead = 46; const bottomPad = 24;
    const usableH = H - topHead - bottomPad;
    const nodeW = tierOrder.length >= 5 ? 142 : 162;
    const colSpan = tierOrder.length > 1 ? (W - padX * 2 - nodeW) / (tierOrder.length - 1) : 0;
    const nodeGap = 18; const nodeBox = {}; const orderedIds = [];
    let maxColWeight = 1;
    for (let c = 0; c < tierOrder.length; c += 1) {
      const colNodes = tierBuckets[tierOrder[c]];
      let sum = 0;
      for (let r = 0; r < colNodes.length; r += 1) sum += Math.max(1, Number(colNodes[r].weight) || 1);
      if (sum > maxColWeight) maxColWeight = sum;
    }

    for (let c = 0; c < tierOrder.length; c += 1) {
      const colNodes = tierBuckets[tierOrder[c]];
      const x = padX + c * colSpan;
      const palette = TIER_COLORS[c % TIER_COLORS.length];
      const maxTotalH = usableH - nodeGap * Math.max(0, colNodes.length - 1);
      const rawHeights = []; let sumRaw = 0;
      for (let r = 0; r < colNodes.length; r += 1) {
        const w = Math.max(1, Number(colNodes[r].weight) || 1);
        const h = Math.max(68, Math.round(Math.sqrt(w / maxColWeight) * Math.min(200, maxTotalH)));
        rawHeights.push(h); sumRaw += h;
      }
      if (sumRaw > maxTotalH && sumRaw > 0) {
        const scale = maxTotalH / sumRaw; sumRaw = 0;
        for (let r = 0; r < rawHeights.length; r += 1) {
          rawHeights[r] = Math.max(54, Math.floor(rawHeights[r] * scale)); sumRaw += rawHeights[r];
        }
      }
      let cursorY = topHead + Math.max(0, (usableH - (sumRaw + nodeGap * Math.max(0, colNodes.length - 1))) / 2);
      for (let r = 0; r < colNodes.length; r += 1) {
        const n = colNodes[r]; const h = rawHeights[r];
        nodeBox[n.id] = { node: n, col: c, x: x, y: cursorY, w: nodeW, h: h, palette: palette, outOffset: 0, inOffset: 0 };
        orderedIds.push(n.id); cursorY += h + nodeGap;
      }
    }

    const outSum = {}; const inSum = {};
    for (let i = 0; i < links.length; i += 1) {
      const v = Math.max(1, Number(links[i].value) || 1);
      outSum[links[i].source] = (outSum[links[i].source] || 0) + v;
      inSum[links[i].target] = (inSum[links[i].target] || 0) + v;
    }

    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'L0 到 L3 五端六仓供给桑基流向图' });
    for (let c = 0; c < tierOrder.length; c += 1) {
      const firstNode = tierBuckets[tierOrder[c]][0];
      const tierObj = tiersRaw[c];
      const tierLabel = (typeof tierObj === 'string' ? tierObj : (tierObj && (tierObj.label || tierObj.name))) || firstNode.tier_label || ('Tier ' + tierOrder[c]);
      svg.appendChild(svgEl('rect', { x: padX + c * colSpan, y: 8, width: nodeW, height: 24, rx: 12, fill: '#EAF1FF' }));
      svg.appendChild(svgEl('text', { x: padX + c * colSpan + nodeW / 2, y: 24, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 11, 'font-weight': 600 }, truncateLabel(tierLabel, 14)));
    }

    const linkLayer = svgEl('g', { 'aria-hidden': 'true' });
    const linkEls = [];
    for (let i = 0; i < links.length; i += 1) {
      const l = links[i]; const src = nodeBox[l.source]; const dst = nodeBox[l.target];
      if (!src || !dst) continue;
      const val = Math.max(1, Number(l.value) || 1);
      const srcAvail = Math.max(16, src.h - 16); const dstAvail = Math.max(16, dst.h - 16);
      const srcBand = Math.max(8, Math.min(srcAvail, (val / (outSum[l.source] || val)) * srcAvail));
      const dstBand = Math.max(8, Math.min(dstAvail, (val / (inSum[l.target] || val)) * dstAvail));
      const sy0 = src.y + 8 + src.outOffset; const sy1 = sy0 + srcBand;
      const ty0 = dst.y + 8 + dst.inOffset; const ty1 = ty0 + dstBand;
      src.outOffset += srcBand; dst.inOffset += dstBand;
      const x0 = src.x + src.w; const x1 = dst.x; const mx = (x0 + x1) / 2;
      const d = ['M', x0.toFixed(1), sy0.toFixed(1), 'C', mx.toFixed(1), sy0.toFixed(1), mx.toFixed(1), ty0.toFixed(1), x1.toFixed(1), ty0.toFixed(1),
        'L', x1.toFixed(1), ty1.toFixed(1), 'C', mx.toFixed(1), ty1.toFixed(1), mx.toFixed(1), sy1.toFixed(1), x0.toFixed(1), sy1.toFixed(1), 'Z'].join(' ');
      const path = svgEl('path', { d: d, fill: src.palette.link, stroke: '#FFFFFF', 'stroke-width': 0.8 });
      path.appendChild(svgEl('title', null, (l.label ? l.label + ' · ' : '') + src.node.name + ' → ' + dst.node.name + ' (' + val + ')'));
      linkLayer.appendChild(path); linkEls.push({ el: path, link: l, src: src, dst: dst });
    }
    svg.appendChild(linkLayer);

    const nodeLayer = svgEl('g'); const nodeEls = {};
    let lockedId = orderedIds[0];
    for (let i = 0; i < orderedIds.length; i += 1) {
      if (String(nodeBox[orderedIds[i]].node.name || '').indexOf('Sage-Native-soul') >= 0) { lockedId = orderedIds[i]; break; }
    }

    function renderInspector(nodeId) {
      const entry = nodeBox[nodeId]; if (!entry) return;
      const n = entry.node; clearNode(inspectorHost);
      const badge = pickSealBadge(n.seal_status);
      const assets = Array.isArray(n.assets) ? n.assets : [];
      const gates = Array.isArray(n.gates) ? n.gates : [];
      inspectorHost.appendChild(htmlEl('div', { className: 'stack-item-head' }, [
        htmlEl('span', { className: 'pill pill-neutral', text: n.tier_label || ('Tier ' + n.tier) }),
        htmlEl('span', { className: badge.cls, text: badge.text }),
      ]));
      inspectorHost.appendChild(htmlEl('h3', { className: 'inspector-title', text: n.name || n.id }));
      if (n.subtitle) inspectorHost.appendChild(htmlEl('p', { className: 'muted-note', text: n.subtitle }));
      inspectorHost.appendChild(htmlEl('div', { className: 'role-metric-chip', text: '拓扑权重：' + (n.weight !== undefined ? n.weight : '—') }));
      const inLinks = links.filter(function (l) { return l.target === n.id; });
      const outLinks = links.filter(function (l) { return l.source === n.id; });
      inspectorHost.appendChild(htmlEl('div', null, [
        htmlEl('div', { className: 'inspector-block-label', text: '流向连接' }),
        htmlEl('p', { className: 'muted-note tabular-nums', text: '上游输入 ' + inLinks.length + ' 条 · 下游供给 ' + outLinks.length + ' 条' }),
      ]));
      if (assets.length) {
        inspectorHost.appendChild(htmlEl('div', null, [
          htmlEl('div', { className: 'inspector-block-label', text: '核心资产' }),
          htmlEl('ul', { className: 'inspector-list' }, assets.map(function (a) { return htmlEl('li', { text: String(a) }); })),
        ]));
      }
      if (gates.length) {
        inspectorHost.appendChild(htmlEl('div', null, [
          htmlEl('div', { className: 'inspector-block-label', text: '上下游门禁' }),
          htmlEl('div', { className: 'inspector-chip-wrap' }, gates.map(function (g) { return htmlEl('span', { className: 'pill pill-neutral', text: String(g) }); })),
        ]));
      }
      const actions = htmlEl('div', { className: 'chip-group' });
      const lineageTarget = n.lineage_id || (n.doc_path ? String(n.doc_path).split('/').pop() : n.id);
      if (lineageTarget) {
        actions.appendChild(htmlEl('button', { type: 'button', className: 'btn-secondary', 'data-lineage-id': lineageTarget, text: '查看节点血缘' }));
      }
      const resolvedHref = global.SoulPortalLinks ? global.SoulPortalLinks.resolvePortalHref(n.portal_href, n.doc_path) : (n.portal_href || '');
      if (resolvedHref) actions.appendChild(htmlEl('a', { className: 'chip-btn', href: resolvedHref, text: '权威文档 →' }));
      inspectorHost.appendChild(actions);
    }

    function applyHighlight(activeId) {
      for (let i = 0; i < linkEls.length; i += 1) {
        const it = linkEls[i]; const conn = it.link.source === activeId || it.link.target === activeId;
        it.el.setAttribute('fill', conn ? it.src.palette.linkActive : '#EEF2F7');
        it.el.setAttribute('stroke', conn ? '#FFFFFF' : '#F6F9FC');
      }
      for (let i = 0; i < orderedIds.length; i += 1) {
        const id = orderedIds[i]; const active = id === activeId;
        nodeEls[id].rect.setAttribute('stroke', active ? '#533AFD' : '#FFFFFF');
        nodeEls[id].rect.setAttribute('stroke-width', active ? '3' : '1.5');
        nodeEls[id].g.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      renderInspector(activeId);
    }

    for (let i = 0; i < orderedIds.length; i += 1) {
      const id = orderedIds[i]; const box = nodeBox[id]; const n = box.node;
      const g = svgEl('g', { class: 'sankey-node', role: 'button', tabindex: '0', 'data-node-id': id, 'aria-label': (n.name || id) + '（' + (n.tier_label || ('Tier ' + n.tier)) + '）' });
      const rect = svgEl('rect', { x: box.x, y: box.y, width: box.w, height: box.h, rx: 10, fill: box.palette.fill, stroke: '#FFFFFF', 'stroke-width': 1.5 });
      g.appendChild(rect);
      g.appendChild(svgEl('text', { x: box.x + 11, y: box.y + 24, fill: box.palette.text, 'font-size': 12.2, 'font-weight': 600 }, truncateLabel(n.name || id, 16)));
      if (n.subtitle) g.appendChild(svgEl('text', { x: box.x + 11, y: box.y + 42, fill: box.palette.sub, 'font-size': 10.5 }, truncateLabel(n.subtitle, 19)));
      if (box.h >= 64) g.appendChild(svgEl('text', { x: box.x + 11, y: box.y + box.h - 12, fill: box.palette.sub, 'font-size': 10.5, 'font-weight': 600 }, '权重 ' + (n.weight !== undefined ? n.weight : '—')));
      g.addEventListener('mouseenter', function () { applyHighlight(id); });
      g.addEventListener('mouseleave', function () { applyHighlight(lockedId); });
      g.addEventListener('click', function () { lockedId = id; applyHighlight(lockedId); });
      g.addEventListener('keydown', function (ev) {
        const idx = orderedIds.indexOf(id);
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); lockedId = id; applyHighlight(lockedId); }
        else if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); lockedId = orderedIds[(idx + 1) % orderedIds.length]; applyHighlight(lockedId); nodeEls[lockedId].g.focus(); }
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); lockedId = orderedIds[(idx - 1 + orderedIds.length) % orderedIds.length]; applyHighlight(lockedId); nodeEls[lockedId].g.focus(); }
      });
      nodeLayer.appendChild(g); nodeEls[id] = { g: g, rect: rect };
    }
    svg.appendChild(nodeLayer); host.appendChild(svg);

    [
      { color: '#1E3A5F', label: 'L0 原始供给池' }, { color: '#2B4C7E', label: 'L1 外源候选仓' },
      { color: '#533AFD', label: 'L2 宪法与契约真源' }, { color: '#0D253D', label: 'L2.5 商业 Store' },
      { color: '#006B47', label: 'L3 桌面运行端' },
    ].forEach(function (item) {
      legendHost.appendChild(htmlEl('span', { className: 'legend-item' }, [htmlEl('span', { className: 'legend-swatch', style: 'background:' + item.color }), item.label]));
    });
    applyHighlight(lockedId);
  }

  function renderPyramid(host, inspectorHost, pyramidData) {
    clearNode(host); clearNode(inspectorHost);
    const layers = pyramidData && Array.isArray(pyramidData.layers) ? pyramidData.layers.slice() : [];
    const invariants = pyramidData && Array.isArray(pyramidData.invariants) ? pyramidData.invariants : [];
    const invMap = {};
    for (let i = 0; i < invariants.length; i += 1) invMap[invariants[i].id] = invariants[i];
    if (!layers.length) {
      host.appendChild(htmlEl('p', { className: 'muted-note', text: '当前快照暂无宪法金字塔数据。' }));
      return;
    }

    const W = 540; const H = 290; const rowH = 58; const gap = 8; const topY = 16;
    const fills = ['#0D253D', '#24416A', '#533AFD', '#6D58F8'];
    const subFills = ['#BEFFDB', '#D2E4FF', '#E9E3FF', '#F3EEFF'];
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '四层工程宪法金字塔' });
    const layerEls = []; let selectedIdx = 0;

    function renderInspector(idx) {
      const layer = layers[idx]; clearNode(inspectorHost);
      inspectorHost.appendChild(htmlEl('div', { className: 'stack-item-head' }, [
        htmlEl('strong', { text: (layer.layer || ('Layer ' + (idx + 1))) + ' · ' + (layer.title || '') }),
        htmlEl('span', { className: 'pill pill-info', text: ((layer.doc_links || []).length) + ' 份权威文档' }),
      ]));
      if (layer.summary) inspectorHost.appendChild(htmlEl('p', { className: 'muted-note', text: layer.summary }));
      const docs = Array.isArray(layer.doc_links) ? layer.doc_links : [];
      if (docs.length) {
        inspectorHost.appendChild(htmlEl('div', null, [
          htmlEl('div', { className: 'inspector-block-label', text: '本层权威文档' }),
          htmlEl('div', { className: 'inspector-chip-wrap' }, docs.map(function (d) {
            const href = global.SoulPortalLinks ? global.SoulPortalLinks.resolvePortalHref(d.href, d.repo_path) : (d.href || '');
            return href ? htmlEl('a', { className: 'chip-btn', href: href, text: d.label || d.repo_path || '查看文档' }) : null;
          })),
        ]));
      }
      const layerInvs = Array.isArray(layer.invariants) ? layer.invariants : [];
      if (layerInvs.length) {
        inspectorHost.appendChild(htmlEl('div', null, [
          htmlEl('div', { className: 'inspector-block-label', text: '关联架构不变量（点击查血缘）' }),
          htmlEl('div', { className: 'inspector-chip-wrap' }, layerInvs.map(function (iv) {
            const invId = typeof iv === 'string' ? iv : iv.id;
            const detail = invMap[invId];
            return htmlEl('button', {
              type: 'button',
              className: 'pill pill-neutral',
              'data-lineage-id': invId,
              title: detail ? (detail.name + '：' + detail.constraint) : invId,
              text: detail ? (invId + ' ' + detail.name) : invId,
            });
          })),
        ]));
      }
    }

    function selectLayer(idx) {
      selectedIdx = idx;
      for (let i = 0; i < layerEls.length; i += 1) {
        const active = i === idx;
        layerEls[i].poly.setAttribute('stroke', active ? '#BEFFDB' : '#FFFFFF');
        layerEls[i].poly.setAttribute('stroke-width', active ? '3' : '1.5');
        layerEls[i].g.setAttribute('aria-pressed', active ? 'true' : 'false');
        layerEls[i].marker.setAttribute('fill', active ? '#533AFD' : '#F6F9FC');
      }
      renderInspector(idx);
    }

    for (let i = 0; i < layers.length; i += 1) {
      const layer = layers[i]; const y0 = topY + i * (rowH + gap); const y1 = y0 + rowH;
      const topHalf = 115 + i * 44; const botHalf = 115 + (i + 1) * 44; const cx = W / 2;
      const pts = [(cx - topHalf).toFixed(1) + ',' + y0, (cx + topHalf).toFixed(1) + ',' + y0, (cx + botHalf).toFixed(1) + ',' + y1, (cx - botHalf).toFixed(1) + ',' + y1].join(' ');
      const g = svgEl('g', { class: 'pyramid-layer-btn', role: 'button', tabindex: '0', 'aria-label': (layer.layer || ('Layer ' + (i + 1))) + ' ' + (layer.title || '') });
      const poly = svgEl('polygon', { points: pts, fill: fills[i % fills.length], stroke: '#FFFFFF', 'stroke-width': 1.5 });
      const marker = svgEl('polygon', { points: '10,' + (y0 + rowH / 2 - 6) + ' 22,' + (y0 + rowH / 2) + ' 10,' + (y0 + rowH / 2 + 6), fill: '#F6F9FC' });
      g.appendChild(poly);
      g.appendChild(svgEl('text', { x: cx, y: y0 + 25, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 13.5, 'font-weight': 600 }, (layer.layer || ('Layer ' + (i + 1))) + ' · ' + (layer.title || '')));
      g.appendChild(svgEl('text', { x: cx, y: y0 + 44, 'text-anchor': 'middle', fill: subFills[i % subFills.length], 'font-size': 11 }, truncateLabel(layer.subtitle || '', 30)));
      svg.appendChild(marker); svg.appendChild(g);
      g.addEventListener('click', function () { selectLayer(i); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectLayer(i); }
        else if (ev.key === 'ArrowDown') { ev.preventDefault(); const n = (i + 1) % layers.length; selectLayer(n); layerEls[n].g.focus(); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); const p = (i - 1 + layers.length) % layers.length; selectLayer(p); layerEls[p].g.focus(); }
      });
      layerEls.push({ g: g, poly: poly, marker: marker });
    }
    host.appendChild(svg); selectLayer(selectedIdx);
  }

  function renderTransitionClocks(listHost, statusPill, clocks) {
    clearNode(listHost);
    const items = Array.isArray(clocks) ? clocks : [];
    if (!items.length) {
      listHost.appendChild(htmlEl('p', { className: 'muted-note', text: '当前快照暂无活跃过渡时钟。' }));
      if (statusPill) { statusPill.className = 'pill pill-neutral'; statusPill.textContent = '0 个时钟'; }
      return;
    }

    let allValid = true;
    for (let i = 0; i < items.length; i += 1) {
      const c = items[i];
      const days = typeof c.days_remaining === 'number' ? c.days_remaining : null;
      const rawRatio = typeof c.safety_ratio === 'number' ? c.safety_ratio : 0;
      const pct = Math.max(4, Math.min(100, Math.round(rawRatio * 100)));
      let fillCls = 'progress-fill'; let dayText = '未知';
      if (days !== null) {
        dayText = days >= 0 ? ('余 ' + days + ' 天') : ('超期 ' + Math.abs(days) + ' 天');
        if (days < 0) { fillCls += ' is-danger'; allValid = false; }
        else if (days <= 14 || rawRatio < 0.25) fillCls += ' is-warn';
        else if (days <= 45 || rawRatio < 0.5) fillCls += ' is-accent';
      }
      const policyId = String(c.policy_id || '未命名时钟');
      const row = htmlEl('button', {
        type: 'button',
        className: 'clock-row',
        'data-lineage-id': policyId,
        'aria-label': policyId + ' ' + dayText + '，点击打开血缘抽屉',
      }, [
        htmlEl('div', { className: 'clock-head' }, [
          htmlEl('div', null, [
            htmlEl('div', { className: 'clock-id mono', text: policyId }),
            htmlEl('div', { className: 'clock-meta', text: [c.decision_ref, c.owner_repo, c.sunset_date ? ('日落 ' + c.sunset_date) : ''].filter(Boolean).join(' · ') }),
          ]),
          htmlEl('div', { className: 'stack-item-head', style: 'gap:6px' }, [
            htmlEl('span', { className: 'pill pill-info', text: '血缘' }),
            htmlEl('span', { className: 'clock-days tabular-nums', text: dayText }),
          ]),
        ]),
        htmlEl('div', { className: 'progress-track', role: 'progressbar', 'aria-label': policyId + ' 安全余量', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [
          htmlEl('div', { className: fillCls, style: 'width:' + pct + '%' }),
        ]),
        c.description ? htmlEl('div', { className: 'clock-meta', text: c.description }) : null,
      ]);
      listHost.appendChild(row);
    }

    if (statusPill) {
      statusPill.className = allValid ? 'pill pill-green' : 'pill pill-warn';
      statusPill.textContent = allValid ? (items.length + '/' + items.length + ' 时钟有效') : '存在超期时钟';
    }
  }

  global.SoulPanoramaCharts = {
    renderSankey: renderSankey,
    renderPyramid: renderPyramid,
    renderTransitionClocks: renderTransitionClocks,
    svgEl: svgEl,
    htmlEl: htmlEl,
    clearNode: clearNode,
    pickSealBadge: pickSealBadge,
    truncateLabel: truncateLabel,
  };
}(window));
