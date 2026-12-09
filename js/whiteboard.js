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
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  _bindEvents() {
    const start = (e) => {
      if (this.mode === 'sim') return;
      e.preventDefault();
      const pos = this._getPos(e);

      if (this.tool === 'text') {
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
      if (!this.isDrawing || !this.currentStroke) return;
      e.preventDefault();
      const pos = this._getPos(e);
      if (this.tool === 'pen' || this.tool === 'highlighter' || this.tool === 'eraser') {
        this.currentStroke.points.push(pos);
      } else {
        this.currentStroke.end = pos;
      }
      this.render(this.currentStroke);
    };

    const end = () => {
      if (!this.isDrawing || !this.currentStroke) return;
      const key = this._activeKey();
      this.strokes[key].push(this.currentStroke);
      this.redoStack[key] = [];
      this.isDrawing = false;
      this.currentStroke = null;
      this.render();
    };

    this.canvas.addEventListener('mousedown', start);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);

    this.canvas.addEventListener('touchstart', start, { passive: false });
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
    window.addEventListener('touchcancel', end);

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
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.fillStyle = dark ? '#111827' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const gridColor = dark ? '#1f2937' : '#e2e8f0';
    const axisColor = dark ? '#e2e8f0' : '#0f172a';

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
      ctx.fillStyle = dark ? '#334155' : '#cbd5e1';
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

  /**
   * Export composite PNG (SVG graph + annotations, or standalone whiteboard)
   */
  async exportPNG(simContainer, filename = 'ap-econ-graph.png') {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const out = document.createElement('canvas');
    const scale = 2;
    out.width = Math.round(rect.width * scale);
    out.height = Math.round(rect.height * scale);
    const octx = out.getContext('2d');
    octx.scale(scale, scale);

    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    octx.fillStyle = dark ? '#111827' : '#ffffff';
    octx.fillRect(0, 0, rect.width, rect.height);

    if (this.mode !== 'whiteboard') {
      const svg = simContainer.querySelector('svg');
      if (!svg) {
        window.alert('PNG export is available for SVG graph simulators and Whiteboard mode. Use your browser Print / Screenshot for interactive tables.');
        return;
      }
      const xml = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const svgRect = svg.getBoundingClientRect();
          const offsetX = svgRect.left - rect.left;
          const offsetY = svgRect.top - rect.top;
          octx.drawImage(img, offsetX, offsetY, svgRect.width, svgRect.height);
          URL.revokeObjectURL(url);
          resolve();
        };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(); };
        img.src = url;
      });
    }

    // Composite whiteboard canvas on top
    octx.drawImage(this.canvas, 0, 0, rect.width, rect.height);

    const link = document.createElement('a');
    link.download = filename;
    link.href = out.toDataURL('image/png');
    link.click();
  }
}
