/* Sage Native AgenticOS 全站矢量图表无级放大器（自动挂载、矢量缩放、拖拽平移、节点交互与词典联动） */
(function (global) {
  'use strict';

  const STAGE_SEL = '.svg-host, .svg-stage, .treemap-stage';
  const SKIP_SEL = '#pane-catalog-l3, #soul-svg-lightbox, #plain-glossary-popover, #global-lineage-drawer, header, footer, .hero-band';
  const INTERACTIVE_SEL = '[data-lineage-id], [role="button"], [tabindex="0"]';
  const ZOOM_PRESETS = [100, 130, 160, 200];
  const ZOOM_LADDER = [70, 85, 100, 130, 160, 200, 240];
  const DRAG_THRESHOLD_PX = 5;

  const stageToBtn = new WeakMap();
  const btnToStage = new WeakMap();

  let modalEl = null, titleEl = null, viewportEl = null, canvasEl = null;
  let presetBtns = [], activeOrigNodes = [];
  let activeBaseW = 960, activeZoom = 100, activeClonedSvg = null, lastTriggerEl = null;
  let isScanning = false, scanTimer = null, suppressNextClick = false;
  const drag = { active: false, moved: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 };

  function makeEl(tag, cls, text, attrs) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function clearNode(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }

  function parseViewBoxWidth(svg) {
    if (!svg || !svg.getAttribute) return 0;
    const parts = String(svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/);
    const w = parts.length >= 4 ? parseFloat(parts[2]) : 0;
    return Number.isFinite(w) && w > 0 ? w : 0;
  }

  function isExcludedSvg(svg) {
    if (!svg || !svg.closest) return true;
    if (svg.classList.contains('brand-icon') || svg.classList.contains('hero-top-ribbon')) return true;
    if (svg.closest(SKIP_SEL)) return true;
    const inStage = Boolean(svg.closest(STAGE_SEL));
    const vbW = parseViewBoxWidth(svg);
    return (!inStage && vbW < 200) || (inStage && vbW > 0 && vbW < 200);
  }

  function findCardHead(card) {
    if (!card || !card.querySelectorAll) return null;
    const heads = card.querySelectorAll('.card-head');
    for (let i = 0; i < heads.length; i += 1) {
      if (heads[i].closest('.float-card') === card) return heads[i];
    }
    return null;
  }

  function resolveChartTitle(stageEl, svg, multiInCard) {
    const svgLabel = svg && svg.getAttribute ? String(svg.getAttribute('aria-label') || '').trim() : '';
    const card = stageEl && stageEl.closest ? stageEl.closest('.float-card') : null;
    const titleNode = card ? card.querySelector('.card-title') : null;
    const cardTitle = titleNode ? String(titleNode.textContent || '').trim() : '';
    if (multiInCard && svgLabel) return svgLabel;
    return cardTitle || svgLabel || '矢量图表全图视图';
  }

  function createExpandButton(stageEl, multiInCard) {
    const chartTitle = resolveChartTitle(stageEl, stageEl.querySelector('svg'), multiInCard);
    const btn = makeEl('button', 'chip-btn svg-expand-btn', '⤢ 放大看全图', {
      type: 'button',
      'data-svg-expand': 'true',
      'aria-label': '放大查看全图：' + chartTitle,
    });
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      const liveSvg = stageEl.querySelector('svg');
      if (!liveSvg) return;
      lastTriggerEl = btn;
      open(stageEl, resolveChartTitle(stageEl, liveSvg, multiInCard));
    });
    stageToBtn.set(stageEl, btn);
    btnToStage.set(btn, stageEl);
    return btn;
  }

  function pruneStaleHeadButtons(head) {
    const existing = head.querySelectorAll('button[data-svg-expand="true"]');
    for (let i = 0; i < existing.length; i += 1) {
      const bound = btnToStage.get(existing[i]);
      if (!bound || !bound.isConnected) existing[i].remove();
    }
  }

  function scan() {
    if (isScanning || !document.body) return;
    isScanning = true;
    try {
      const rawSvgs = document.querySelectorAll(
        '.seat-panel .svg-host svg, .seat-panel .svg-stage svg, .seat-panel .treemap-stage svg, .seat-panel svg[viewBox]'
      );
      const stages = [];
      const seenStages = new Set();
      for (let i = 0; i < rawSvgs.length; i += 1) {
        const svg = rawSvgs[i];
        if (isExcludedSvg(svg)) continue;
        const stageEl = svg.closest(STAGE_SEL) || svg.parentElement;
        if (!stageEl || stageEl === document.body || seenStages.has(stageEl)) continue;
        seenStages.add(stageEl);
        stages.push(stageEl);
      }

      const cardStageCount = new Map();
      for (let i = 0; i < stages.length; i += 1) {
        const card = stages[i].closest('.float-card');
        if (card) cardStageCount.set(card, (cardStageCount.get(card) || 0) + 1);
      }

      for (let i = 0; i < stages.length; i += 1) {
        const stageEl = stages[i];
        const prevBtn = stageToBtn.get(stageEl);
        if (prevBtn && prevBtn.isConnected) continue;

        const card = stageEl.closest('.float-card');
        const multiInCard = Boolean(card && (cardStageCount.get(card) || 0) > 1);
        const head = findCardHead(card);
        if (head) pruneStaleHeadButtons(head);

        if (head && !head.querySelector('button[data-svg-expand="true"]')) {
          head.classList.add('has-svg-expand');
          head.appendChild(createExpandButton(stageEl, multiInCard));
        } else if (stageEl.parentNode) {
          const prevSib = stageEl.previousElementSibling;
          if (prevSib && prevSib.classList.contains('svg-subhead-bar')) {
            const existingBtn = prevSib.querySelector('button[data-svg-expand="true"]');
            if (existingBtn && btnToStage.get(existingBtn) === stageEl) continue;
            prevSib.remove();
          }
          const svg = stageEl.querySelector('svg');
          const bar = makeEl('div', 'svg-subhead-bar', null);
          bar.appendChild(makeEl('span', 'svg-subhead-label', (svg && svg.getAttribute('aria-label')) || '独立图幅'));
          bar.appendChild(createExpandButton(stageEl, true));
          stageEl.parentNode.insertBefore(bar, stageEl);
        }
      }
    } finally {
      isScanning = false;
    }
  }

  function scheduleScan() {
    if (scanTimer) global.clearTimeout(scanTimer);
    scanTimer = global.setTimeout(function () { scanTimer = null; scan(); }, 60);
  }

  function applyZoom(pct) {
    const clamped = Math.max(ZOOM_LADDER[0], Math.min(ZOOM_LADDER[ZOOM_LADDER.length - 1], Math.round(Number(pct) || 100)));
    activeZoom = clamped;
    if (modalEl) modalEl.setAttribute('data-zoom-pct', String(clamped));
    if (activeClonedSvg) {
      activeClonedSvg.style.width = Math.round(activeBaseW * (clamped / 100)) + 'px';
      activeClonedSvg.style.height = 'auto';
      activeClonedSvg.style.maxWidth = 'none';
    }
    for (let i = 0; i < presetBtns.length; i += 1) {
      const matched = Number(presetBtns[i].getAttribute('data-zoom-set')) === clamped;
      presetBtns[i].classList.toggle('is-active', matched);
      presetBtns[i].setAttribute('aria-pressed', matched ? 'true' : 'false');
    }
  }

  function stepZoom(delta) {
    if (Number(delta) >= 0) {
      for (let i = 0; i < ZOOM_LADDER.length; i += 1) {
        if (ZOOM_LADDER[i] > activeZoom) { applyZoom(ZOOM_LADDER[i]); return; }
      }
      applyZoom(ZOOM_LADDER[ZOOM_LADDER.length - 1]);
    } else {
      for (let i = ZOOM_LADDER.length - 1; i >= 0; i -= 1) {
        if (ZOOM_LADDER[i] < activeZoom) { applyZoom(ZOOM_LADDER[i]); return; }
      }
      applyZoom(ZOOM_LADDER[0]);
    }
  }

  function resetView() {
    applyZoom(100);
    if (viewportEl) { viewportEl.scrollLeft = 0; viewportEl.scrollTop = 0; }
  }

  function close() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    activeClonedSvg = null;
    activeOrigNodes = [];
    drag.active = false;
    drag.moved = false;
    if (viewportEl) viewportEl.classList.remove('is-dragging');
    clearNode(canvasEl);
    if (lastTriggerEl && lastTriggerEl.isConnected && typeof lastTriggerEl.focus === 'function') lastTriggerEl.focus();
    lastTriggerEl = null;
  }

  function handleCanvasActivate(rawTarget) {
    if (!rawTarget || !rawTarget.closest || !canvasEl) return;
    const lineageEl = rawTarget.closest('[data-lineage-id]');
    if (lineageEl && canvasEl.contains(lineageEl)) return;
    const idxEl = rawTarget.closest('[data-lb-idx]');
    if (!idxEl || !canvasEl.contains(idxEl)) return;
    const idx = Number(idxEl.getAttribute('data-lb-idx'));
    const orig = Number.isInteger(idx) ? activeOrigNodes[idx] : null;
    if (orig) {
      try { orig.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }
      catch (e) { if (typeof orig.click === 'function') orig.click(); }
    }
    const probe = idxEl.getAttribute('data-glossary-key') || idxEl.getAttribute('aria-label') || idxEl.textContent || '';
    const glossary = global.SoulPlainGlossary;
    const entry = (glossary && typeof glossary.lookup === 'function') ? glossary.lookup(probe) : null;
    if (entry && entry.lineage_id && global.SoulApp && typeof global.SoulApp.openLineage === 'function') {
      global.SoulApp.openLineage(entry.lineage_id);
    }
  }

  function ensureModal() {
    if (modalEl && modalEl.parentNode) return modalEl;

    modalEl = makeEl('div', null, null, {
      id: 'soul-svg-lightbox',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'svg-lightbox-title',
      'data-zoom-pct': '100',
    });
    modalEl.hidden = true;

    const sheet = makeEl('div', 'svg-lb-sheet', null);
    const toolbar = makeEl('div', 'svg-lb-toolbar', null);
    titleEl = makeEl('h2', 'svg-lb-title', '全图视图', { id: 'svg-lightbox-title' });
    const controls = makeEl('div', 'svg-lb-controls', null);

    const zoomOutBtn = makeEl('button', 'chip-btn', '缩小 -', { type: 'button', 'data-zoom-step': '-1', 'aria-label': '缩小视图' });
    zoomOutBtn.addEventListener('click', function () { stepZoom(-1); });
    controls.appendChild(zoomOutBtn);

    presetBtns = ZOOM_PRESETS.map(function (pct) {
      const btn = makeEl('button', 'chip-btn mono', pct + '%', {
        type: 'button',
        'data-zoom-set': String(pct),
        'aria-pressed': pct === 100 ? 'true' : 'false',
      });
      if (pct === 100) btn.classList.add('is-active');
      btn.addEventListener('click', function () { applyZoom(pct); });
      controls.appendChild(btn);
      return btn;
    });

    const zoomInBtn = makeEl('button', 'chip-btn', '放大 +', { type: 'button', 'data-zoom-step': '1', 'aria-label': '放大视图' });
    zoomInBtn.addEventListener('click', function () { stepZoom(1); });
    controls.appendChild(zoomInBtn);

    const resetBtn = makeEl('button', 'chip-btn', '重置视图', { type: 'button', 'data-zoom-reset': 'true' });
    resetBtn.addEventListener('click', resetView);
    controls.appendChild(resetBtn);

    const closeBtn = makeEl('button', 'btn-secondary', '✕ 关闭 (Esc)', { type: 'button', id: 'svg-lightbox-close', 'aria-label': '关闭放大视图' });
    closeBtn.addEventListener('click', close);
    controls.appendChild(closeBtn);

    toolbar.appendChild(titleEl);
    toolbar.appendChild(controls);
    viewportEl = makeEl('div', 'svg-lb-viewport', null);
    canvasEl = makeEl('div', 'svg-lb-canvas', null);
    viewportEl.appendChild(canvasEl);
    sheet.appendChild(toolbar);
    sheet.appendChild(viewportEl);
    modalEl.appendChild(sheet);
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', function (ev) { if (ev.target === modalEl) close(); });

    viewportEl.addEventListener('mousedown', function (ev) {
      if (ev.button !== 0) return;
      drag.active = true;
      drag.moved = false;
      drag.startX = ev.clientX;
      drag.startY = ev.clientY;
      drag.scrollLeft = viewportEl.scrollLeft;
      drag.scrollTop = viewportEl.scrollTop;
    });

    global.addEventListener('mousemove', function (ev) {
      if (!drag.active || !viewportEl) return;
      const dx = ev.clientX - drag.startX;
      const dy = ev.clientY - drag.startY;
      if (!drag.moved && (Math.abs(dx) >= DRAG_THRESHOLD_PX || Math.abs(dy) >= DRAG_THRESHOLD_PX)) {
        drag.moved = true;
        viewportEl.classList.add('is-dragging');
      }
      if (drag.moved) {
        viewportEl.scrollLeft = drag.scrollLeft - dx;
        viewportEl.scrollTop = drag.scrollTop - dy;
      }
    });

    global.addEventListener('mouseup', function () {
      if (!drag.active) return;
      const wasDragged = drag.moved;
      drag.active = false;
      drag.moved = false;
      if (viewportEl) viewportEl.classList.remove('is-dragging');
      if (wasDragged) {
        suppressNextClick = true;
        global.setTimeout(function () { suppressNextClick = false; }, 0);
      }
    });

    canvasEl.addEventListener('click', function (ev) {
      if (suppressNextClick) { suppressNextClick = false; return; }
      handleCanvasActivate(ev.target);
    });

    canvasEl.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        const idxEl = ev.target && ev.target.closest ? ev.target.closest('[data-lb-idx]') : null;
        if (idxEl && canvasEl.contains(idxEl)) { ev.preventDefault(); handleCanvasActivate(idxEl); }
      }
    });

    return modalEl;
  }

  function enrichCloneGlossary(clonedSvg) {
    const glossary = global.SoulPlainGlossary;
    if (!glossary || typeof glossary.lookup !== 'function') return;
    const nodes = clonedSvg.querySelectorAll(INTERACTIVE_SEL + ', text');
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      if (node.getAttribute('data-glossary-key')) continue;
      const entry = glossary.lookup(node.getAttribute('aria-label') || node.textContent || '');
      if (entry && entry.code) node.setAttribute('data-glossary-key', entry.code);
    }
    if (typeof glossary.refresh === 'function') glossary.refresh(clonedSvg);
  }

  function open(stageOrSvg, titleText) {
    const origSvg = (stageOrSvg && String(stageOrSvg.tagName || '').toLowerCase() === 'svg')
      ? stageOrSvg
      : (stageOrSvg && stageOrSvg.querySelector ? stageOrSvg.querySelector('svg') : null);
    if (!origSvg) return false;

    ensureModal();
    activeOrigNodes = Array.from(origSvg.querySelectorAll(INTERACTIVE_SEL));
    const clonedSvg = origSvg.cloneNode(true);
    const cloneNodes = Array.from(clonedSvg.querySelectorAll(INTERACTIVE_SEL));
    for (let i = 0; i < cloneNodes.length; i += 1) cloneNodes[i].setAttribute('data-lb-idx', String(i));

    const vbW = parseViewBoxWidth(clonedSvg);
    activeBaseW = Math.max(960, vbW || 960);
    if (vbW > 0) { clonedSvg.removeAttribute('width'); clonedSvg.removeAttribute('height'); }
    activeClonedSvg = clonedSvg;
    enrichCloneGlossary(clonedSvg);

    titleEl.textContent = titleText || origSvg.getAttribute('aria-label') || '矢量图表全图视图';
    clearNode(canvasEl);
    canvasEl.appendChild(clonedSvg);
    modalEl.hidden = false;
    resetView();

    const closeBtn = document.getElementById('svg-lightbox-close');
    if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
    return true;
  }

  function init() {
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modalEl && !modalEl.hidden) close();
    });
    global.addEventListener('soul:route-changed', scheduleScan);
    global.addEventListener('hashchange', scheduleScan);

    if (typeof MutationObserver === 'function' && document.body) {
      const obs = new MutationObserver(function (mutations) {
        if (isScanning) return;
        for (let i = 0; i < mutations.length; i += 1) {
          const target = mutations[i].target;
          if (target && target.closest && target.closest('#soul-svg-lightbox, #plain-glossary-popover, #global-lineage-drawer')) continue;
          if (mutations[i].addedNodes && mutations[i].addedNodes.length) { scheduleScan(); return; }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
    scan();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.SoulSvgLightbox = { scan: scan, open: open, close: close, setZoom: applyZoom, resetView: resetView };
}(window));
