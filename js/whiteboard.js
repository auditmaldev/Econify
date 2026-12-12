/**
 * AP Econ Studio — Interactive Whiteboard & Graph Annotation Engine
 * Supports freehand pen, highlighter, straight line, shift arrow, rectangle,
 * ellipse, text annotations, eraser, undo/redo, standalone templates, and PNG export.
 */

export class WhiteboardEngine {
  constructor(canvas, textInput) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.textInput = textInput;

    this.mode = 'sim'; // 'sim' | 'annotate' | 'whiteboard'
    this.tool = 'pen';
    this.color = '#1e293b';
    this.size = 3;
    this.bgTemplate = 'grid';

    // Separate stroke histories for Annotate overlay vs Standalone Whiteboard
    this.strokes = { annotate: [], whiteboard: [] };
    this.redoStack = { annotate: [], whiteboard: [] };

    this.isDrawing = false;
    this.currentStroke = null;
    this.dpr = window.devicePixelRatio || 1;

    this._bindEvents();
    this.resize();
  }

  _activeKey() {
    return this.mode === 'whiteboard' ? 'whiteboard' : 'annotate';
  }

  setMode(mode) {
    this.mode = mode;
    const active = mode === 'annotate' || mode === 'whiteboard';
    this.canvas.classList.toggle('drawing-active', active);
    this.render();
  }

  setTool(tool) {
    this.tool = tool;
    this._commitTextInput();
  }

  setColor(color) {
    this.color = color;
  }

  setSize(size) {
    this.size = Number(size) || 3;
  }

  setTemplate(tpl) {
    this.bgTemplate = tpl;
    this.render();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.render();
  }

  undo() {
    const key = this._activeKey();
    if (!this.strokes[key].length) return;
    this.redoStack[key].push(this.strokes[key].pop());
    this.render();
  }

  redo() {
    const key = this._activeKey();
    if (!this.redoStack[key].length) return;
    this.strokes[key].push(this.redoStack[key].pop());
    this.render();
  }

  clear() {
    const key = this._activeKey();
    this.strokes[key] = [];
    this.redoStack[key] = [];
    this.render();
  }

  _getPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  _bindEvents() {
    let activePointerId = null;

    const start = (e) => {
      if (this.mode === 'sim') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) return;
      e.preventDefault();
      activePointerId = e.pointerId;
      try { this.canvas.setPointerCapture(activePointerId); } catch (_) {}
      const pos = this._getPos(e);

      if (this.tool === 'text') {
        activePointerId = null;
        this._openTextInput(pos.x, pos.y);
        return;
      }

      this.isDrawing = true;
      this.currentStroke = {
        tool: this.tool,
        color: this.color,
        size: this.size,
        points: [pos],
        start: pos,
        end: pos
      };
    };

    const move = (e) => {
      if (!this.isDrawing || !this.currentStroke || e.pointerId !== activePointerId) return;
      e.preventDefault();
      const pos = this._getPos(e);
      if (this.tool === 'pen' || this.tool === 'highlighter' || this.tool === 'eraser') {
        this.currentStroke.points.push(pos);
      } else {
        this.currentStroke.end = pos;
      }
      this.render(this.currentStroke);
    };

    const end = (e) => {
      if (e && activePointerId !== null && e.pointerId !== activePointerId) return;
      activePointerId = null;
      if (!this.isDrawing || !this.currentStroke) return;
      const key = this._activeKey();
      this.strokes[key].push(this.currentStroke);
      this.redoStack[key] = [];
      this.isDrawing = false;
      this.currentStroke = null;
      this.render();
    };

    this.canvas.addEventListener('pointerdown', start);
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    this.canvas.addEventListener('contextmenu', (e) => {
      if (this.mode !== 'sim') e.preventDefault();
    });

    this.textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this._commitTextInput();
      } else if (e.key === 'Escape') {
        this.textInput.classList.add('hidden');
        this.textInput.value = '';
      }
    });

    this.textInput.addEventListener('blur', () => this._commitTextInput());
  }

  _openTextInput(x, y) {
    this._textPos = { x, y };
    this.textInput.style.left = `${x}px`;
    this.textInput.style.top = `${Math.max(4, y - 14)}px`;
    this.textInput.style.color = this.color;
    this.textInput.value = '';
    this.textInput.classList.remove('hidden');
    this.textInput.focus();
  }

  _commitTextInput() {
    if (this.textInput.classList.contains('hidden')) return;
    const text = this.textInput.value.trim();
    this.textInput.classList.add('hidden');
    this.textInput.value = '';
    if (!text || !this._textPos) return;
    const key = this._activeKey();
    this.strokes[key].push({
      tool: 'text',
      color: this.color,
      size: Math.max(14, this.size * 4.5),
      text,
      start: this._textPos
    });
    this.redoStack[key] = [];
    this.render();
  }

  _drawTemplate(ctx, w, h) {
    const theme = document.documentElement.getAttribute('data-theme') || 'light';
    const isGold = theme === 'gold';
    const dark = theme === 'dark' || isGold;
    ctx.fillStyle = isGold ? '#0a0b0e' : (dark ? '#111827' : '#ffffff');
    ctx.fillRect(0, 0, w, h);

    const gridColor = isGold ? '#221c10' : (dark ? '#1f2937' : '#e2e8f0');
    const axisColor = isGold ? '#f5c84c' : (dark ? '#e2e8f0' : '#0f172a');

    if (this.bgTemplate === 'grid') {
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      for (let x = 28; x < w; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 28; y < h; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    } else if (this.bgTemplate === 'dots') {
      ctx.fillStyle = isGold ? '#473a1e' : (dark ? '#334155' : '#cbd5e1');
      for (let x = 24; x < w; x += 24) {
        for (let y = 24; y < h; y += 24) {
          ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (this.bgTemplate === 'axes') {
      this._drawEconAxes(ctx, 80, 44, w - 140, h - 104, axisColor);
    } else if (this.bgTemplate === 'sidebyside') {
      const half = (w - 140) / 2;
      this._drawEconAxes(ctx, 56, 48, half - 20, h - 110, axisColor, 'Market');
      this._drawEconAxes(ctx, 84 + half, 48, half - 20, h - 110, axisColor, 'Firm');
    }
  }

  _drawEconAxes(ctx, x, y, w, h, color, title = '') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();

    // Arrowheads
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 8); ctx.lineTo(x, y - 2); ctx.lineTo(x + 5, y + 8);
    ctx.moveTo(x + w - 8, y + h - 5); ctx.lineTo(x + w + 2, y + h); ctx.lineTo(x + w - 8, y + h + 5);
    ctx.stroke();

    ctx.font = '700 14px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    if (title) ctx.fillText(title, x + w / 2, y - 12);
    ctx.fillText('Quantity', x + w / 2, y + h + 28);
    ctx.save();
    ctx.translate(x - 28, y + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Price / Rate', 0, 0);
    ctx.restore();
    ctx.restore();
  }

  _drawStroke(ctx, s) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (s.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = s.size * 5;
      this._tracePoints(ctx, s.points);
      ctx.restore();
      return;
    }

    if (s.tool === 'highlighter') {
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size * 4.5;
      this._tracePoints(ctx, s.points);
      ctx.restore();
      return;
    }

    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.size;

    if (s.tool === 'pen') {
      this._tracePoints(ctx, s.points);
    } else if (s.tool === 'line') {
      ctx.beginPath();
      ctx.moveTo(s.start.x, s.start.y);
      ctx.lineTo(s.end.x, s.end.y);
      ctx.stroke();
    } else if (s.tool === 'arrow') {
      const dx = s.end.x - s.start.x;
      const dy = s.end.y - s.start.y;
      const angle = Math.atan2(dy, dx);
      const head = Math.max(10, s.size * 3.5);
      ctx.beginPath();
      ctx.moveTo(s.start.x, s.start.y);
      ctx.lineTo(s.end.x, s.end.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s.end.x, s.end.y);
      ctx.lineTo(s.end.x - head * Math.cos(angle - Math.PI / 6), s.end.y - head * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(s.end.x - head * Math.cos(angle + Math.PI / 6), s.end.y - head * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    } else if (s.tool === 'rect') {
      ctx.strokeRect(s.start.x, s.start.y, s.end.x - s.start.x, s.end.y - s.start.y);
    } else if (s.tool === 'ellipse') {
      const cx = (s.start.x + s.end.x) / 2;
      const cy = (s.start.y + s.end.y) / 2;
      const rx = Math.abs(s.end.x - s.start.x) / 2;
      const ry = Math.abs(s.end.y - s.start.y) / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (s.tool === 'text') {
      ctx.font = `700 ${s.size}px -apple-system, BlinkMacSystemFont, sans-serif`;
      ctx.fillText(s.text, s.start.x, s.start.y);
    }
    ctx.restore();
  }

  _tracePoints(ctx, pts) {
    if (!pts || pts.length === 0) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
  }

  render(previewStroke = null) {
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;
    this.ctx.clearRect(0, 0, w, h);

    if (this.mode === 'whiteboard') {
      this._drawTemplate(this.ctx, w, h);
    }

    const key = this._activeKey();
    // Draw strokes onto an offscreen layer if in whiteboard mode so eraser doesn't erase template
    if (this.mode === 'whiteboard') {
      const off = document.createElement('canvas');
      off.width = this.canvas.width;
      off.height = this.canvas.height;
      const octx = off.getContext('2d');
      octx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      for (const s of this.strokes.whiteboard) this._drawStroke(octx, s);
      if (previewStroke) this._drawStroke(octx, previewStroke);
      this.ctx.drawImage(off, 0, 0, w, h);
    } else {
      for (const s of this.strokes.annotate) this._drawStroke(this.ctx, s);
      if (previewStroke) this._drawStroke(this.ctx, previewStroke);
    }
  }

  async _drawSvgToCtx(octx, svg, offsetX, offsetY, drawW, drawH) {
    const clone = svg.cloneNode(true);
    if (!clone.getAttribute('xmlns')) {
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }
    const xml = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        octx.drawImage(img, offsetX, offsetY, drawW, drawH);
        URL.revokeObjectURL(url);
        resolve();
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(); };
      img.src = url;
    });
  }

  _drawHtmlCardToCtx(octx, cardEl, originRect, dark) {
    const r = cardEl.getBoundingClientRect();
    const x = r.left - originRect.left;
    const y = r.top - originRect.top;
    const w = r.width;
    const h = r.height;
    if (w <= 0 || h <= 0) return;

    const bg = dark ? '#0f172a' : '#ffffff';
    const border = dark ? '#334155' : '#cbd5e1';
    const text = dark ? '#f8fafc' : '#0f172a';
    const muted = dark ? '#94a3b8' : '#475569';
    const surface = dark ? '#1e293b' : '#f1f5f9';
    const nashBg = dark ? 'rgba(22, 163, 74, 0.22)' : 'rgba(22, 163, 74, 0.14)';

    octx.save();
    octx.fillStyle = bg;
    octx.strokeStyle = border;
    octx.lineWidth = 1.25;
    octx.beginPath();
    if (typeof octx.roundRect === 'function') {
      octx.roundRect(x, y, w, h, 12);
    } else {
      octx.rect(x, y, w, h);
    }
    octx.fill();
    octx.stroke();

    const titleEl = cardEl.querySelector('h2, h4, .t-account-title');
    if (titleEl && !titleEl.closest('.t-account-box')) {
      const tr = titleEl.getBoundingClientRect();
      octx.fillStyle = text;
      octx.font = '800 16px -apple-system, BlinkMacSystemFont, sans-serif';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(titleEl.textContent.trim(), tr.left - originRect.left + tr.width / 2, tr.top - originRect.top + tr.height / 2);
    }

    // Payoff Matrix (.econ-table)
    const table = cardEl.querySelector('table.econ-table');
    if (table) {
      table.querySelectorAll('tr').forEach((tr) => {
        tr.querySelectorAll('th, td').forEach((cell) => {
          const cr = cell.getBoundingClientRect();
          const cx = cr.left - originRect.left;
          const cy = cr.top - originRect.top;
          const cw = cr.width;
          const ch = cr.height;

          const isNash = cell.classList.contains('nash');
          octx.fillStyle = isNash
            ? nashBg
            : (cell.tagName === 'TH' ? surface : bg);
          octx.strokeStyle = isNash ? '#16a34a' : border;
          octx.lineWidth = isNash ? 1.8 : 1;
          octx.fillRect(cx, cy, cw, ch);
          octx.strokeRect(cx, cy, cw, ch);

          const inputs = cell.querySelectorAll('input');
          octx.textAlign = 'center';
          octx.textBaseline = 'middle';
          if (inputs.length === 2) {
            octx.fillStyle = text;
            octx.font = '800 13px -apple-system, BlinkMacSystemFont, sans-serif';
            octx.fillText(`(${inputs[0].value}, ${inputs[1].value})`, cx + cw / 2, cy + ch / 2 - (isNash ? 8 : 0));
            if (isNash) {
              octx.fillStyle = '#16a34a';
              octx.font = '800 10px -apple-system, BlinkMacSystemFont, sans-serif';
              octx.fillText('★ NASH', cx + cw / 2, cy + ch / 2 + 12);
            }
          } else if (inputs.length === 1) {
            octx.fillStyle = text;
            octx.font = '700 12.5px -apple-system, BlinkMacSystemFont, sans-serif';
            octx.fillText(inputs[0].value, cx + cw / 2, cy + ch / 2);
          } else {
            octx.fillStyle = text;
            octx.font = `${cell.tagName === 'TH' ? '700' : '600'} 12.5px -apple-system, BlinkMacSystemFont, sans-serif`;
            octx.fillText(cell.textContent.trim(), cx + cw / 2, cy + ch / 2);
          }
        });
      });
    }

    // Bank T-Account (.t-account-box)
    const tBox = cardEl.querySelector('.t-account-box');
    if (tBox) {
      const tbRect = tBox.getBoundingClientRect();
      octx.strokeStyle = text;
      octx.lineWidth = 1.6;
      octx.strokeRect(tbRect.left - originRect.left, tbRect.top - originRect.top, tbRect.width, tbRect.height);

      const tTitle = tBox.querySelector('.t-account-title');
      if (tTitle) {
        const ttr = tTitle.getBoundingClientRect();
        octx.fillStyle = surface;
        octx.fillRect(ttr.left - originRect.left, ttr.top - originRect.top, ttr.width, ttr.height);
        octx.fillStyle = text;
        octx.font = '800 14.5px -apple-system, BlinkMacSystemFont, sans-serif';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(tTitle.textContent.trim(), ttr.left - originRect.left + ttr.width / 2, ttr.top - originRect.top + ttr.height / 2);
      }

      tBox.querySelectorAll('.t-account-col').forEach((col) => {
        const cr = col.getBoundingClientRect();
        const cx = cr.left - originRect.left;
        const cy = cr.top - originRect.top;
        octx.strokeStyle = border;
        octx.lineWidth = 1;
        octx.strokeRect(cx, cy, cr.width, cr.height);

        const colTitle = col.querySelector('h4');
        if (colTitle) {
          const ctr = colTitle.getBoundingClientRect();
          octx.fillStyle = muted;
          octx.font = '800 12px -apple-system, BlinkMacSystemFont, sans-serif';
          octx.textAlign = 'left';
          octx.textBaseline = 'middle';
          octx.fillText(colTitle.textContent.trim().toUpperCase(), cx + 14, ctr.top - originRect.top + ctr.height / 2);
        }

        col.querySelectorAll('.t-row').forEach((row) => {
          if (getComputedStyle(row).opacity === '0') return;
          const rr = row.getBoundingClientRect();
          const ry = rr.top - originRect.top + rr.height / 2;
          const leftEl = row.firstElementChild;
          const rightEl = row.lastElementChild;
          let leftLabel = leftEl ? leftEl.textContent.trim() : '';
          const leftInp = leftEl ? leftEl.querySelector('input') : null;
          if (leftInp) leftLabel = `Required Reserves (${leftInp.value}%)`;

          let rightVal = '';
          if (rightEl && rightEl !== leftEl) {
            const inp = rightEl.querySelector('input');
            rightVal = inp ? `CA$${Number(inp.value || 0).toLocaleString()}` : rightEl.textContent.trim();
          }
          const isTotal = row.classList.contains('total');
          octx.fillStyle = isTotal ? text : muted;
          octx.font = `${isTotal ? '800' : '600'} 12.5px -apple-system, BlinkMacSystemFont, sans-serif`;
          octx.textAlign = 'left';
          octx.textBaseline = 'middle';
          octx.fillText(leftLabel, cx + 14, ry);
          octx.fillStyle = text;
          octx.font = `${isTotal ? '800' : '700'} 12.5px -apple-system, BlinkMacSystemFont, sans-serif`;
          octx.textAlign = 'right';
          octx.fillText(rightVal, cx + cr.width - 14, ry);
        });
      });
    }

    // Bottom hint/note paragraph
    const noteEl = cardEl.querySelector('p');
    if (noteEl) {
      const nr = noteEl.getBoundingClientRect();
      octx.fillStyle = muted;
      octx.font = '500 11.5px -apple-system, BlinkMacSystemFont, sans-serif';
      octx.textAlign = 'left';
      octx.textBaseline = 'top';
      octx.fillText(noteEl.textContent.trim().slice(0, 120), nr.left - originRect.left, nr.top - originRect.top);
    }

    octx.restore();
  }

  /**
   * Export composite PNG (single or side-by-side SVGs, HTML sims + annotations, or standalone whiteboard)
   */
  async exportPNG(simContainer, filename = 'econify-graph.png', { transparent = false } = {}) {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const out = document.createElement('canvas');
    const scale = 2;
    out.width = Math.round(rect.width * scale);
    out.height = Math.round(rect.height * scale);
    const octx = out.getContext('2d');
    octx.scale(scale, scale);

    const theme = document.documentElement.getAttribute('data-theme') || 'light';
    const isGold = theme === 'gold';
    const dark = theme === 'dark' || isGold;
    if (!transparent) {
      octx.fillStyle = isGold ? '#0a0b0e' : (dark ? '#0f172a' : '#ffffff');
      octx.fillRect(0, 0, rect.width, rect.height);
    }

    if (this.mode !== 'whiteboard') {
      const svgs = Array.from(simContainer.querySelectorAll('svg')).filter(
        (el) => !el.closest('.compare-pane-bar')
      );
      for (const svg of svgs) {
        const svgRect = svg.getBoundingClientRect();
        if (svgRect.width > 0 && svgRect.height > 0) {
          await this._drawSvgToCtx(
            octx,
            svg,
            svgRect.left - rect.left,
            svgRect.top - rect.top,
            svgRect.width,
            svgRect.height
          );
        }
      }

      // Also render any HTML-based simulator cards (Game Theory / Bank T-Account)
      const htmlCards = Array.from(simContainer.querySelectorAll('.interactive-card-grid'));
      for (const card of htmlCards) {
        this._drawHtmlCardToCtx(octx, card, rect, dark);
      }

      // Draw subtle divider between side-by-side panes if compare mode is active
      if (simContainer.classList.contains('compare-active')) {
        const panes = simContainer.querySelectorAll('.compare-pane');
        if (panes.length === 2) {
          const r1 = panes[0].getBoundingClientRect();
          const r2 = panes[1].getBoundingClientRect();
          const midX = ((r1.right + r2.left) / 2) - rect.left;
          octx.save();
          octx.strokeStyle = dark ? '#334155' : '#cbd5e1';
          octx.lineWidth = 1.5;
          octx.beginPath();
          octx.moveTo(midX, 8);
          octx.lineTo(midX, rect.height - 8);
          octx.stroke();
          octx.restore();
        }
      }
    }

    // Composite whiteboard / annotations canvas on top
    octx.drawImage(this.canvas, 0, 0, rect.width, rect.height);

    const link = document.createElement('a');
    link.download = filename;
    link.href = out.toDataURL('image/png');
    link.click();
  }

  /**
   * Export high-resolution vector SVG of the active simulator graph (Econify Pro)
   */
  exportSVG(simContainer, filename = 'econify-graph.svg') {
    const svgs = Array.from(simContainer.querySelectorAll('svg')).filter(
      (el) => !el.closest('.compare-pane-bar')
    );
    if (!svgs.length) return false;

    const serializeSvg = (svg) => {
      const clone = svg.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      return new XMLSerializer().serializeToString(clone);
    };

    let outputSvg = '';
    if (svgs.length === 1) {
      outputSvg = serializeSvg(svgs[0]);
    } else {
      const gap = 24;
      const parts = svgs.map((svg) => {
        const vb = (svg.getAttribute('viewBox') || '0 0 700 460').split(/\s+/).map(Number);
        const w = vb[2] || 700;
        const h = vb[3] || 460;
        const clone = svg.cloneNode(true);
        clone.removeAttribute('width');
        clone.removeAttribute('height');
        return { w, h, inner: clone.innerHTML, vb: `${vb[0] || 0} ${vb[1] || 0} ${w} ${h}` };
      });
      const totalW = parts.reduce((acc, p) => acc + p.w, 0) + gap * (parts.length - 1);
      const maxH = Math.max(...parts.map((p) => p.h));
      let offsetX = 0;
      const nested = parts.map((p) => {
        const chunk = `<svg x="${offsetX}" y="0" width="${p.w}" height="${p.h}" viewBox="${p.vb}">${p.inner}</svg>`;
        offsetX += p.w + gap;
        return chunk;
      }).join('');
      outputSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${maxH}" width="${totalW}" height="${maxH}">${nested}</svg>`;
    }

    const blob = new Blob([outputSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  /**
   * Export a single side-by-side pane cleanly as a PNG
   */
  async exportSinglePanePNG(paneBodyEl, filename = 'econify-graph.png') {
    if (!paneBodyEl) return;
    const rect = paneBodyEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const out = document.createElement('canvas');
    const scale = 2;
    out.width = Math.round(rect.width * scale);
    out.height = Math.round(rect.height * scale);
    const octx = out.getContext('2d');
    octx.scale(scale, scale);

    const theme = document.documentElement.getAttribute('data-theme') || 'light';
    const isGold = theme === 'gold';
    const dark = theme === 'dark' || isGold;
    octx.fillStyle = isGold ? '#0a0b0e' : (dark ? '#0f172a' : '#ffffff');
    octx.fillRect(0, 0, rect.width, rect.height);

    const svg = paneBodyEl.querySelector('svg');
    if (svg) {
      const svgRect = svg.getBoundingClientRect();
      await this._drawSvgToCtx(
        octx,
        svg,
        svgRect.left - rect.left,
        svgRect.top - rect.top,
        svgRect.width,
        svgRect.height
      );
    } else {
      const htmlCard = paneBodyEl.querySelector('.interactive-card-grid');
      if (htmlCard) {
        this._drawHtmlCardToCtx(octx, htmlCard, rect, dark);
      }
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = out.toDataURL('image/png');
    link.click();
  }
}
