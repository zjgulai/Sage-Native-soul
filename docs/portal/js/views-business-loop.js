/* Sage Native AgenticOS 全景业务闭环与客户端/控制面模块地图（P01 八步闭环 + 版本清晰横幅 + P02 M01-M13 / SVC-01-08） */
(function (global) {
  'use strict';

  const SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
  const C = global.SoulPanoramaCharts || {};

  function svgEl(tag, attrs, text) {
    if (typeof C.svgEl === 'function') return C.svgEl(tag, attrs, text);
    const n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, String(attrs[k])); });
    if (text != null) n.textContent = String(text);
    return n;
  }

  function h(tag, attrs, kids) {
    if (typeof C.htmlEl === 'function') return C.htmlEl(tag, attrs, kids);
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k];
      else if (k === 'text') n.textContent = String(attrs[k]);
      else if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
    });
    if (Array.isArray(kids)) kids.forEach(function (c) {
      if (c !== null && c !== undefined && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }

  function clear(node) {
    if (typeof C.clearNode === 'function') { C.clearNode(node); return; }
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function trunc(s, m) { const t = String(s || ''); return t.length <= m ? t : t.slice(0, m - 1) + '…'; }
  function arr(v) { return Array.isArray(v) ? v.filter(Boolean) : []; }

  function bindLineage(node, id, appApi) {
    const key = String(id || '').trim();
    if (!node || !key) return node;
    node.setAttribute('data-lineage-id', key);
    if (!node.getAttribute('title')) node.setAttribute('title', '查看上下游关联：' + key);
    node.style.cursor = 'pointer';
    node.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(key);
    });
    return node;
  }

  function lChip(id, label, cls, appApi, extraStyle) {
    return bindLineage(h('button', {
      type: 'button', className: cls || 'chip-btn mono', text: label || id,
      style: 'padding:4px 9px;font-size:11.5px;border:none;' + (extraStyle || ''),
    }), id, appApi);
  }

  function renderErrorCard(hostEl, title, err) {
    if (!hostEl) return;
    hostEl.appendChild(h('article', { className: 'float-card section-card', role: 'alert' }, [
      h('h3', { className: 'card-title', text: title || '业务闭环视图渲染受阻' }),
      h('p', { className: 'muted-note', text: (err && err.message) ? String(err.message) : '数据格式异常，请稍后刷新或重新编译快照。' }),
    ]));
  }

  function renderVersionClarityBanner(hostEl, vcData, appApi) {
    if (!hostEl) return null;
    const vc = vcData && typeof vcData === 'object' ? vcData : {};
    const epoch = String(vc.contract_epoch || '1.5');
    const pinned = Number(vc.pinned_contracts_count) || 48;
    const pinShort = String(vc.pin_sha256_short || (vc.pin_sha256 ? String(vc.pin_sha256).slice(0, 8) : 'f897a7b8'));
    const track = String(vc.release_train_track || 'v0.3.1 → v0.3.2 → v0.3.3/v0.3.4+');
    const anchor = String(vc.soul_seal_anchor || 'v0.3.1 GA 契约封典 → v0.3.4 GA 同源封典');
    const freezeId = String(vc.current_freeze_id || 'FREEZE-D76-epoch1.5-20261229');
    const refs = arr(vc.decision_refs).length ? arr(vc.decision_refs) : ['D-68', 'D-84', 'D-88'];
    const headline = String(vc.headline || '跨端协议封典基线锁定与三仓发版列车口径说明');
    const summary = String(vc.plain_summary || (
      '跨端协议封典基线锁定为 Contract Epoch ' + epoch + '（灵魂仓 v0.3.1 GA 封典，' + pinned + '/' + pinned
      + ' 锁 ' + pinShort + '），在此锁步协议之上，客户端 Sanbao 与云端商城 Sage-2.0 按 D-84 发版列车持续向前演进（' + track + '）。'
    ));
    const vers = [];
    if (vc.soul_version) vers.push('Soul ' + vc.soul_version);
    if (vc.sanbao_version) vers.push('Sanbao ' + vc.sanbao_version);
    if (vc.store_version) vers.push('Sage-2.0 ' + vc.store_version);

    const banner = h('div', {
      className: 'inner-slot version-clarity-bar',
      role: 'note', 'aria-label': '跨端协议锁步基线与发版列车版本口径说明',
      style: 'background:#EAF1FF;border:none;margin-bottom:16px;',
    }, [
      h('div', { className: 'stack-item-head', style: 'margin-bottom:8px;' }, [
        h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
          h('span', { className: 'pill pill-info', style: 'background:#FFFFFF;color:#533AFD;border:none;', text: '版本口径澄清' }),
          h('strong', { style: 'font-size:14px;color:#0D253D;', text: headline }),
        ]),
        h('div', { className: 'chip-group' }, [
          h('span', { className: 'pill pill-green mono', style: 'border:none;', text: 'Epoch ' + epoch + ' · ' + pinned + '/' + pinned + ' · ' + pinShort }),
        ].concat(refs.map(function (r) { return lChip(r, r, 'pill pill-info mono', appApi, 'background:#FFFFFF;color:#533AFD;'); }))),
      ]),
      h('p', { style: 'margin:0 0 10px;font-size:13px;color:#0D253D;line-height:1.6;', text: summary }),
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill pill-neutral', style: 'background:#FFFFFF;border:none;', text: '封典锚点：' + anchor }),
        h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;border:none;', text: '发版轨道：' + track }),
        h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;border:none;', text: '冻结批次：' + freezeId }),
        vers.length ? h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;border:none;', text: vers.join(' · ') }) : null,
      ]),
    ]);
    hostEl.appendChild(banner);
    return banner;
  }

  function renderP01Loop(hostEl, panoData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    try {
      const data = panoData && typeof panoData === 'object' ? panoData : {};
      if (data.version_clarity) renderVersionClarityBanner(hostEl, data.version_clarity, appApi);

      const steps = arr(data.operating_loop);
      const card = h('article', { className: 'float-card section-card', id: 'p01-operating-loop-card', 'aria-labelledby': 'p01-loop-heading' });
      let activeId = steps.length ? String(steps[0].id || 'LOOP-01') : 'LOOP-01';
      let highlightFirst = false;

      const fcToggle = h('button', {
        type: 'button', id: 'p01-first-chain-toggle', className: 'chip-btn', 'aria-pressed': 'false',
        style: 'border:none;background:#F3EEFF;color:#533AFD;font-weight:600;', text: '高亮首链关键步 (D-85)',
      });
      card.appendChild(h('div', { className: 'card-head' }, [
        h('div', null, [
          h('h2', { id: 'p01-loop-heading', className: 'card-title', text: 'Sage 到底解决什么问题？—— 跨境品牌端到端八步经营闭环' }),
          h('p', { className: 'card-desc', text: '把跨境卖家从定目标、看信号、拆工单、专家协作到复核执行与复盘沉淀的全链条串成闭环；点击任意一步查看真实痛点与落点模块。' }),
        ]),
        h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-neutral mono', text: 'LOOP-01..08' }), fcToggle]),
      ]));

      if (!steps.length) {
        card.appendChild(h('p', { className: 'muted-note', text: '当前数据快照暂未包含八步经营闭环数据，请重新编译门户快照。' }));
        hostEl.appendChild(card);
        return;
      }

      const svgStage = h('div', { className: 'svg-stage', 'aria-label': '跨境品牌八步经营闭环交互流向图' });
      const stripHost = h('div', { id: 'p01-loop-strip', style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px;margin-top:12px;' });
      const detailHost = h('div', { id: 'p01-loop-detail', 'aria-live': 'polite', style: 'background:#F6F9FC;border:none;border-radius:10px;padding:16px;margin-top:14px;' });

      function renderLoopSvg() {
        clear(svgStage);
        const W = 960, H = 224, count = steps.length, padX = 16, gap = 14, boxH = 98, topY = 34;
        const boxW = Math.floor((W - padX * 2 - gap * (count - 1)) / count);
        const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '跨境品牌端到端八步经营闭环示意图' });

        // 闭环回流折线（LOOP-08 底部回到 LOOP-01 底部）
        const firstCx = padX + boxW / 2;
        const lastCx = padX + (count - 1) * (boxW + gap) + boxW / 2;
        const loopY = topY + boxH + 50;
        const loopColor = highlightFirst ? '#006B47' : '#533AFD';
        svg.appendChild(svgEl('polyline', {
          points: lastCx + ',' + (topY + boxH) + ' ' + lastCx + ',' + loopY + ' ' + firstCx + ',' + loopY + ' ' + firstCx + ',' + (topY + boxH + 8),
          fill: 'none', stroke: loopColor, 'stroke-width': 2.5, 'stroke-dasharray': '7 5',
        }));
        svg.appendChild(svgEl('polygon', {
          points: firstCx + ',' + (topY + boxH + 1) + ' ' + (firstCx - 6) + ',' + (topY + boxH + 12) + ' ' + (firstCx + 6) + ',' + (topY + boxH + 12),
          fill: loopColor,
        }));
        svg.appendChild(svgEl('rect', { x: Math.round(W / 2 - 196), y: loopY - 13, width: 392, height: 26, rx: 13, fill: highlightFirst ? '#BEFFDB' : '#EAF1FF' }));
        svg.appendChild(svgEl('text', {
          x: Math.round(W / 2), y: loopY + 4, 'text-anchor': 'middle', fill: highlightFirst ? '#003824' : '#0D253D', 'font-size': 11, 'font-weight': 600,
        }, '经营结果回流校准目标 · 形成持续自进化闭环 (LOOP-08 → LOOP-01)'));

        steps.forEach(function (st, idx) {
          const sid = String(st.id || ('LOOP-0' + (idx + 1)));
          const x = padX + idx * (boxW + gap);
          const isSel = sid === activeId;
          const isFc = Boolean(st.is_first_chain);
          if (idx < count - 1) {
            const ax1 = x + boxW + 2, ax2 = x + boxW + gap - 3, ay = topY + Math.round(boxH / 2);
            const cc = (highlightFirst && isFc && steps[idx + 1] && steps[idx + 1].is_first_chain) ? '#00A86B' : '#94A9C7';
            svg.appendChild(svgEl('line', { x1: ax1, y1: ay, x2: ax2 - 4, y2: ay, stroke: cc, 'stroke-width': 2 }));
            svg.appendChild(svgEl('polygon', { points: ax2 + ',' + ay + ' ' + (ax2 - 6) + ',' + (ay - 4) + ' ' + (ax2 - 6) + ',' + (ay + 4), fill: cc }));
          }

          let boxFill = '#FFFFFF', badgeFill = isFc ? '#006B47' : '#0D253D', badgeInk = '#FFFFFF', titleInk = '#0D253D', subInk = '#5B718B', stroke = '#FFFFFF';
          if (isSel) { boxFill = '#533AFD'; badgeFill = '#3B26C9'; titleInk = '#FFFFFF'; subInk = '#E6DFFF'; stroke = '#0D253D'; }
          else if (highlightFirst && isFc) { boxFill = '#BEFFDB'; badgeFill = '#006B47'; titleInk = '#003824'; subInk = '#005136'; stroke = '#00A86B'; }
          else if (highlightFirst) { boxFill = '#F6F9FC'; badgeFill = '#EAF1FF'; badgeInk = '#5B718B'; titleInk = '#5B718B'; subInk = '#7D92AF'; stroke = '#EAF1FF'; }

          const g = svgEl('g', {
            role: 'button', tabindex: '0', 'data-loop-svg-step': sid, 'aria-pressed': isSel ? 'true' : 'false',
            'aria-label': sid + ' ' + (st.short_title || st.raw_stage || ''), style: 'cursor:pointer;',
          });
          g.appendChild(svgEl('rect', { x: x, y: topY, width: boxW, height: boxH, rx: 10, fill: boxFill, stroke: stroke, 'stroke-width': isSel ? 2.5 : 1.5 }));
          g.appendChild(svgEl('rect', { x: x + 8, y: topY + 9, width: boxW - 16, height: 20, rx: 6, fill: badgeFill }));
          g.appendChild(svgEl('text', { x: x + boxW / 2, y: topY + 22.5, 'text-anchor': 'middle', fill: badgeInk, 'font-size': 10, 'font-weight': 700 }, sid + (isFc ? ' · 首链' : '')));
          const cleanShort = String(st.short_title || st.raw_stage || sid).replace(/^[①-⑧]\s*/, '');
          g.appendChild(svgEl('text', { x: x + boxW / 2, y: topY + 51, 'text-anchor': 'middle', fill: titleInk, 'font-size': 11.5, 'font-weight': 600 }, trunc(cleanShort, 8)));
          g.appendChild(svgEl('text', { x: x + boxW / 2, y: topY + 70, 'text-anchor': 'middle', fill: subInk, 'font-size': 9.8 }, trunc(st.raw_stage || '', 9)));
          const modSum = arr(st.module_ids).slice(0, 2).join('/');
          g.appendChild(svgEl('text', { x: x + boxW / 2, y: topY + 87, 'text-anchor': 'middle', fill: subInk, 'font-size': 9.2, 'font-weight': 600 }, modSum || ('Step ' + (st.step_num || (idx + 1)))));
          g.addEventListener('click', function () { selectStep(sid); });
          g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectStep(sid); } });
          svg.appendChild(g);
        });
        svgStage.appendChild(svg);
      }

      function renderStrip() {
        clear(stripHost);
        steps.forEach(function (st, idx) {
          const sid = String(st.id || ('LOOP-0' + (idx + 1)));
          const isSel = sid === activeId, isFc = Boolean(st.is_first_chain);
          let bg = '#F6F9FC', fg = '#0D253D';
          if (isSel) { bg = '#533AFD'; fg = '#FFFFFF'; }
          else if (highlightFirst && isFc) { bg = '#BEFFDB'; fg = '#003824'; }
          else if (highlightFirst) { fg = '#7D92AF'; }
          const btn = h('button', {
            type: 'button', 'data-loop-step': sid, 'aria-pressed': isSel ? 'true' : 'false',
            style: 'text-align:left;border:none;border-radius:10px;padding:10px 11px;cursor:pointer;font-family:inherit;display:flex;flex-direction:column;gap:4px;background:' + bg + ';color:' + fg + ';',
          }, [
            h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:4px;' }, [
              h('span', { className: 'mono', style: 'font-size:11px;font-weight:700;', text: sid }),
              isFc ? h('span', { className: 'pill', style: 'padding:2px 6px;font-size:10px;border:none;background:' + (isSel ? '#3B26C9' : '#006B47') + ';color:#FFFFFF;', text: 'D-85' }) : null,
            ]),
            h('strong', { style: 'font-size:12.5px;line-height:1.35;', text: st.short_title || st.raw_stage || sid }),
          ]);
          btn.addEventListener('click', function () { selectStep(sid); });
          stripHost.appendChild(btn);
        });
      }

      function renderDetail() {
        clear(detailHost);
        const st = steps.find(function (s) { return String(s.id) === activeId; }) || steps[0];
        if (!st) return;
        const jumpBtn = h('button', { type: 'button', className: 'btn-primary', style: 'padding:8px 14px;font-size:12.5px;', text: (st.target_label || '前往对应工作台查看详案') + ' →' });
        jumpBtn.addEventListener('click', function () {
          if (appApi && typeof appApi.navigate === 'function') appApi.navigate(st.target_seat || 'pm', st.target_level || 'l1');
        });
        detailHost.appendChild(h('div', { className: 'stack-item-head', style: 'margin-bottom:8px;' }, [
          h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
            h('span', { className: 'pill pill-info mono', style: 'background:#533AFD;color:#FFFFFF;border:none;', text: st.id || 'LOOP-01' }),
            h('strong', { style: 'font-size:16px;color:#0D253D;', text: st.short_title || st.raw_stage || '' }),
            st.raw_stage ? h('span', { className: 'pill pill-neutral', style: 'background:#EAF1FF;border:none;', text: st.raw_stage }) : null,
            st.is_first_chain ? h('span', { className: 'pill pill-green', style: 'border:none;', text: 'D-85 首链必经步' }) : null,
          ]),
          jumpBtn,
        ]));
        if (st.plain_goal) detailHost.appendChild(h('p', { style: 'margin:0 0 12px;font-size:13.5px;color:#3B526B;line-height:1.6;', text: st.plain_goal }));

        const boxS = 'background:#FFFFFF;border:none;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;';
        const invs = arr(st.invariant_ids);
        detailHost.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;' }, [
          h('div', { style: boxS }, [
            h('div', { className: 'inspector-block-label', text: '① 卖家真实痛点与业务举例' }),
            h('p', { style: 'margin:0;font-size:13px;color:#0D253D;line-height:1.6;', text: st.seller_pain_example || '暂无补充痛点举例。' }),
          ]),
          h('div', { style: boxS }, [
            h('div', { className: 'inspector-block-label', text: '② 对应客户端页面 (Mxx) & 云端后台服务 (SVC-xx)' }),
            h('div', { className: 'inspector-chip-wrap' }, arr(st.module_ids).map(function (m) { return lChip(m, m, 'pill pill-info mono', appApi); })
              .concat(arr(st.service_ids).map(function (s) { return lChip(s, s, 'pill pill-neutral mono', appApi); }))),
          ]),
          h('div', { style: boxS }, [
            h('div', { className: 'inspector-block-label', text: '③ 协同数字员工 & 核心领域实体' }),
            h('div', { className: 'inspector-chip-wrap' }, arr(st.lead_seat_ids).map(function (e) { return lChip(e, e, 'pill pill-green mono', appApi); })
              .concat(arr(st.entity_names).map(function (en) { return h('span', { className: 'pill pill-neutral', style: 'background:#F6F9FC;border:none;', text: String(en) }); }))),
          ]),
          h('div', { style: boxS }, [
            h('div', { className: 'inspector-block-label', text: '④ 守护红线 (INV-xx)' }),
            h('div', { className: 'inspector-chip-wrap' }, invs.length
              ? invs.map(function (iid) { return lChip(iid, iid, 'pill pill-warn mono', appApi); })
              : [h('span', { className: 'muted-note', text: '遵循全局 12 条安全红线' })]),
          ]),
        ]));
      }

      function selectStep(stepId) { activeId = String(stepId || activeId); renderLoopSvg(); renderStrip(); renderDetail(); }

      fcToggle.addEventListener('click', function () {
        highlightFirst = !highlightFirst;
        fcToggle.setAttribute('aria-pressed', highlightFirst ? 'true' : 'false');
        fcToggle.style.background = highlightFirst ? '#006B47' : '#F3EEFF';
        fcToggle.style.color = highlightFirst ? '#FFFFFF' : '#533AFD';
        renderLoopSvg();
        renderStrip();
      });

      card.appendChild(svgStage);
      card.appendChild(stripHost);
      card.appendChild(detailHost);
      hostEl.appendChild(card);
      selectStep(activeId);
    } catch (err) {
      renderErrorCard(hostEl, '八步经营闭环渲染受阻', err);
    }
  }

  function renderP02ModulesAndServices(hostEl, panoData, appApi) {
    if (!hostEl) return;
    try {
      const prev = hostEl.querySelector('#p02-modules-services-grid');
      if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

      const house = panoData && panoData.p02_house ? panoData.p02_house : {};
      const zones = arr(house.desktop_shell_zones);
      const modules = arr(house.desktop_modules);
      const services = arr(house.platform_services);
      if (!modules.length && !services.length) return;

      const modById = {};
      modules.forEach(function (m) { if (m && m.id) modById[m.id] = m; });
      const grid = h('div', { id: 'p02-modules-services-grid', className: 'dual-grid', style: 'margin-top:20px;' });

      // 左卡：客户端四区固定布局 × 十三大业务界面地图
      const leftCard = h('article', { id: 'p02-desktop-modules-card', className: 'float-card section-card', 'aria-labelledby': 'p02-modules-heading' });
      const leftFocusTag = h('span', { id: 'p02-4f-focus-tag', className: 'pill', hidden: true, style: 'background:#F3EEFF;color:#533AFD;border:none;', text: '已聚焦 · 4F 桌面壳层' });
      leftCard.appendChild(h('div', { className: 'card-head', style: 'border-radius:10px;padding:6px 8px;margin:-6px -8px 14px;' }, [
        h('div', null, [
          h('h3', { id: 'p02-modules-heading', className: 'card-title', text: '客户端四区固定布局 × 十三大业务界面地图' }),
          h('p', { className: 'card-desc', text: '桌面端壳层固定四分区承载 13 个业务界面；点击任意界面查看五大主桶归属、调用的后台服务与验收判据。' }),
        ]),
        h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-neutral mono', text: 'Sanbao · M01–M13' }), leftFocusTag]),
      ]));

      let activeZone = 'all';
      let activeModId = modules.length ? String(modules[0].id || 'M01') : 'M01';
      const zoneFilterHost = h('div', { className: 'chip-group', style: 'margin-bottom:12px;' });
      const schematicHost = h('div', { style: 'display:flex;flex-direction:column;gap:10px;' });
      const modDetailHost = h('div', { id: 'p02-module-detail', 'aria-live': 'polite', style: 'background:#F6F9FC;border:none;border-radius:10px;padding:14px;margin-top:12px;' });

      function renderZoneFilters() {
        clear(zoneFilterHost);
        const defs = [{ id: 'all', label: '全部 ' + modules.length + ' 页' }].concat(zones.map(function (z) {
          return { id: String(z.id || ''), label: (z.label || z.id) + ' (' + arr(z.module_ids).length + ')' };
        }));
        defs.forEach(function (d) {
          const btn = h('button', { type: 'button', className: d.id === activeZone ? 'chip-btn is-active' : 'chip-btn', 'data-p02-zone': d.id, text: d.label });
          btn.addEventListener('click', function () { activeZone = d.id; renderZoneFilters(); renderSchematic(); });
          zoneFilterHost.appendChild(btn);
        });
      }

      function renderModuleDetail() {
        clear(modDetailHost);
        const m = modById[activeModId] || modules[0];
        if (!m) return;
        const svcs = arr(m.service_ids), ents = arr(m.entity_names), seats = arr(m.seat_ids), refs = arr(m.decision_refs), accs = arr(m.acceptance), routes = arr(m.routes);

        modDetailHost.appendChild(h('div', { className: 'stack-item-head', style: 'margin-bottom:8px;' }, [
          h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
            h('span', { className: 'pill pill-info mono', style: 'background:#533AFD;color:#FFFFFF;border:none;', text: m.id }),
            h('strong', { style: 'font-size:15px;color:#0D253D;', text: m.zh_name || m.id }),
            m.slug ? h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;border:none;', text: m.slug }) : null,
            m.sanbao_bucket ? h('span', { className: 'pill pill-green', style: 'border:none;', text: '桌面主桶：' + m.sanbao_bucket }) : null,
          ]),
          lChip(m.id, '追溯 ' + m.id + ' 血缘 →', 'pill pill-info mono', appApi, 'background:#FFFFFF;color:#533AFD;'),
        ]));
        modDetailHost.appendChild(h('p', { style: 'margin:0 0 8px;font-size:13px;color:#0D253D;line-height:1.6;', text: m.plain_purpose || m.positioning || '该界面承接对应业务流程操作与状态展示。' }));
        if (m.positioning && m.positioning !== m.plain_purpose) modDetailHost.appendChild(h('p', { className: 'muted-note', style: 'margin-bottom:8px;', text: '规范定位：' + m.positioning }));

        const meta = [];
        if (m.zone_label) meta.push(h('span', { className: 'pill pill-neutral', style: 'background:#FFFFFF;border:none;', text: '壳层区：' + m.zone_label }));
        if (m.nav_group) meta.push(h('span', { className: 'pill pill-neutral', style: 'background:#FFFFFF;border:none;', text: '导航组：' + m.nav_group }));
        routes.slice(0, 3).forEach(function (rt) { meta.push(h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;border:none;', text: String(rt) })); });
        if (meta.length) modDetailHost.appendChild(h('div', { className: 'chip-group', style: 'margin-bottom:8px;' }, meta));

        if (svcs.length || seats.length || refs.length) {
          modDetailHost.appendChild(h('div', { style: 'margin-bottom:8px;' }, [
            h('div', { className: 'inspector-block-label', text: '联动后台服务、专家与决策' }),
            h('div', { className: 'inspector-chip-wrap' }, svcs.map(function (s) { return lChip(s, s, 'pill pill-info mono', appApi); })
              .concat(seats.map(function (e) { return lChip(e, e, 'pill pill-green mono', appApi); }))
              .concat(refs.map(function (d) { return lChip(d, d, 'pill pill-neutral mono', appApi, 'background:#FFFFFF;'); }))),
          ]));
        }
        if (ents.length) {
          modDetailHost.appendChild(h('div', { style: 'margin-bottom:8px;' }, [
            h('div', { className: 'inspector-block-label', text: '涉及核心领域实体 (' + ents.length + ')' }),
            h('div', { className: 'inspector-chip-wrap' }, ents.map(function (en) { return h('span', { className: 'pill pill-neutral', style: 'background:#FFFFFF;border:none;', text: String(en) }); })),
          ]));
        }
        if (accs.length) {
          modDetailHost.appendChild(h('div', { style: 'background:#FFFFFF;border:none;border-radius:8px;padding:10px 12px;' }, [
            h('div', { className: 'inspector-block-label', text: '页面验收判据 (AC-' + m.id + ')' }),
            h('ul', { className: 'inspector-list' }, accs.map(function (ac) { return h('li', { text: String(ac) }); })),
          ]));
        }
      }

      function renderSchematic() {
        clear(schematicHost);
        const vis = activeZone === 'all' ? zones : zones.filter(function (z) { return String(z.id) === activeZone; });
        const list = vis.length ? vis : [{ id: 'ALL', label: '全部业务界面', module_ids: modules.map(function (m) { return m.id; }) }];
        list.forEach(function (z) {
          const zMods = arr(z.module_ids).map(function (mid) { return modById[mid]; }).filter(Boolean);
          schematicHost.appendChild(h('div', { style: 'background:#F6F9FC;border:none;border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;' }, [
            h('div', { className: 'stack-item-head' }, [
              h('strong', { style: 'font-size:12.5px;color:#0D253D;', text: z.label || z.id }),
              h('span', { className: 'pill pill-neutral mono', style: 'background:#EAF1FF;border:none;', text: (z.id || '') + ' · ' + zMods.length + ' 页' }),
            ]),
            h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:8px;' }, zMods.map(function (m) {
              const isSel = String(m.id) === activeModId;
              const btn = h('button', {
                type: 'button', 'data-module-id': m.id, 'aria-pressed': isSel ? 'true' : 'false',
                style: 'text-align:left;border:none;border-radius:8px;padding:8px 10px;cursor:pointer;font-family:inherit;display:flex;flex-direction:column;gap:4px;background:' + (isSel ? '#533AFD' : '#FFFFFF') + ';color:' + (isSel ? '#FFFFFF' : '#0D253D') + ';',
              }, [
                h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:4px;' }, [
                  h('span', { className: 'mono', style: 'font-size:11px;font-weight:700;', text: m.id }),
                  m.sanbao_bucket ? h('span', { className: 'pill', style: 'padding:1px 6px;font-size:10px;border:none;background:' + (isSel ? '#3B26C9' : '#EAF1FF') + ';color:' + (isSel ? '#FFFFFF' : '#0D253D') + ';', text: trunc(m.sanbao_bucket, 5) }) : null,
                ]),
                h('strong', { style: 'font-size:12.5px;line-height:1.3;', text: m.zh_name || m.id }),
              ]);
              btn.addEventListener('click', function () { activeModId = String(m.id); renderSchematic(); renderModuleDetail(); });
              return btn;
            })),
          ]));
        });
      }

      leftCard.appendChild(zoneFilterHost);
      leftCard.appendChild(schematicHost);
      leftCard.appendChild(modDetailHost);
      renderZoneFilters();
      renderSchematic();
      renderModuleDetail();

      // 右卡：云端企业控制面八大后台服务与租户隔离
      const rightCard = h('article', { id: 'p02-platform-services-card', className: 'float-card section-card', 'aria-labelledby': 'p02-services-heading' });
      const rightFocusTag = h('span', { id: 'p02-3f-focus-tag', className: 'pill', hidden: true, style: 'background:#F3EEFF;color:#533AFD;border:none;', text: '已聚焦 · 3F 企业控制面' });
      rightCard.appendChild(h('div', { className: 'card-head', style: 'border-radius:10px;padding:6px 8px;margin:-6px -8px 14px;' }, [
        h('div', null, [
          h('h3', { id: 'p02-services-heading', className: 'card-title', text: '云端企业控制面八大后台服务与租户隔离' }),
          h('p', { className: 'card-desc', text: '按 D-70 物理隔离治理租户（Tenant）与计费账户（BillingAccount），支撑客户端 13 页的权限、事项、知识与计费。' }),
        ]),
        h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-neutral mono', text: 'SVC-01–08 · D-70' }), rightFocusTag]),
      ]));

      const svcStack = h('div', { className: 'stack-list' });
      services.forEach(function (svc) {
        const sid = String(svc.id || ''), isSvc07 = sid === 'SVC-07';
        const modRefs = arr(svc.module_ids), cRefs = arr(svc.contract_refs), dRefs = arr(svc.decision_refs), methods = arr(svc.api_methods);
        svcStack.appendChild(h('div', { 'data-service-id': sid, style: 'background:#F6F9FC;border:none;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:7px;' }, [
          h('div', { className: 'stack-item-head' }, [
            h('div', { style: 'display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;' }, [
              h('strong', { style: 'font-size:14px;color:#0D253D;', text: svc.zh_name || svc.en_name || sid }),
              svc.en_name ? h('span', { className: 'muted-note mono', style: 'font-size:11.5px;', text: svc.en_name }) : null,
            ]),
            lChip(sid, sid, 'pill pill-info mono', appApi),
          ]),
          h('p', { style: 'margin:0;font-size:12.5px;color:#3B526B;line-height:1.55;', text: svc.plain_duty || svc.resp || '' }),
          svc.d70_tenant_boundary ? h('div', {
            style: 'background:' + (isSvc07 ? '#FFF3D6' : '#EAF1FF') + ';color:' + (isSvc07 ? '#663C00' : '#0D253D') + ';border:none;border-radius:8px;padding:7px 10px;font-size:12px;line-height:1.5;',
          }, [h('strong', { text: isSvc07 ? 'D-70 物理分离红线：' : 'D-70 租户/计费隔离：' }), String(svc.d70_tenant_boundary)]) : null,
          (modRefs.length || cRefs.length || dRefs.length || methods.length) ? h('div', { className: 'inspector-chip-wrap' },
            modRefs.map(function (m) { return lChip(m, m, 'pill pill-green mono', appApi); })
              .concat(dRefs.map(function (d) { return lChip(d, d, 'pill pill-neutral mono', appApi, 'background:#FFFFFF;'); }))
              .concat(cRefs.map(function (c) { const sc = String(c).split('/').pop(); return lChip(sc, trunc(sc, 26), 'pill pill-neutral mono', appApi, 'background:#FFFFFF;'); }))
              .concat(methods.slice(0, 3).map(function (mt) { return h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;border:none;font-size:11px;', text: trunc(mt, 26) }); }))
          ) : null,
        ]));
      });

      rightCard.appendChild(svcStack);
      grid.appendChild(leftCard);
      grid.appendChild(rightCard);
      hostEl.appendChild(grid);
    } catch (err) {
      renderErrorCard(hostEl, '客户端界面与云端后台服务地图渲染受阻', err);
    }
  }

  function focusP02Section(kind) {
    const k = String(kind || '').toUpperCase();
    const leftCard = document.getElementById('p02-desktop-modules-card');
    const rightCard = document.getElementById('p02-platform-services-card');
    const tag4F = document.getElementById('p02-4f-focus-tag');
    const tag3F = document.getElementById('p02-3f-focus-tag');
    if (leftCard) { const h4 = leftCard.querySelector('.card-head'); if (h4) h4.style.background = k === '4F' ? '#F3EEFF' : 'transparent'; }
    if (rightCard) { const h3 = rightCard.querySelector('.card-head'); if (h3) h3.style.background = k === '3F' ? '#F3EEFF' : 'transparent'; }
    if (tag4F) tag4F.hidden = k !== '4F';
    if (tag3F) tag3F.hidden = k !== '3F';
    const target = k === '4F' ? leftCard : (k === '3F' ? rightCard : null);
    if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  global.SoulBusinessLoopViews = {
    renderVersionClarityBanner: renderVersionClarityBanner,
    renderP01Loop: renderP01Loop,
    renderP02ModulesAndServices: renderP02ModulesAndServices,
    focusP02Section: focusP02Section,
  };
}(window));
