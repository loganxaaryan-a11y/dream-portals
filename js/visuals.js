// OLED-safe ultra-dim night scenes for each Dream Portal
// plus an optional slow Breathing Pacer halo (4-6 calm exhale or 4-7-8 deep relax).

function hexToRgb(hex) {
  const clean = (hex || '#7aa2f7').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class NightVisualEngine {
  constructor(canvas, breathLabelEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.breathLabelEl = breathLabelEl;

    this.running = false;
    this.rafId = null;
    this.sceneId = 'moon_bus';
    this.accent = '#7aa2f7';
    this.rgb = [122, 162, 247];
    this.animate = true;
    this.breathMode = 'off'; // 'off' | '4-6' | '4-7-8'
    this.breathOnly = false;
    this.particles = [];
    this.width = 0;
    this.height = 0;
    this.startTime = performance.now();
    this.lastFrame = 0;

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
  }

  configure({ sceneId, accent, animate, breathMode, breathOnly }) {
    const sceneChanged = sceneId && sceneId !== this.sceneId;
    if (sceneId) this.sceneId = sceneId;
    this.canvas.dataset.scene = this.sceneId;
    if (accent) {
      this.accent = accent;
      this.rgb = hexToRgb(accent);
    }
    if (typeof animate === 'boolean') this.animate = animate;
    if (breathMode) this.breathMode = breathMode;
    if (typeof breathOnly === 'boolean') this.breathOnly = breathOnly;

    if (sceneChanged || !this.particles.length) {
      this._initParticles();
    }
    this._updateBreathLabel('');
    if (this.running) {
      if (!this.rafId && (this.animate || this.breathMode !== 'off')) {
        this.stop();
        this.start();
      } else this.drawFrame(performance.now());
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._initParticles();
    if (this.running) this.drawFrame(performance.now());
  }

  _initParticles() {
    const rng = createRng(
      Array.from(this.sceneId).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17)
    );
    const w = this.width || window.innerWidth || 800;
    const h = this.height || window.innerHeight || 600;
    const count =
      this.sceneId === 'rainforest' || this.sceneId === 'attic_library'
        ? 48
        : this.sceneId === 'snowpiercer'
          ? 56
          : this.sceneId === 'lantern'
            ? 14
            : this.sceneId === 'airship'
              ? 8
              : 64;

    this.particles = Array.from({ length: count }, () => ({
      x: rng() * w,
      y: rng() * h,
      r: 0.6 + rng() * 2.2,
      speed: 0.15 + rng() * 0.85,
      phase: rng() * Math.PI * 2,
      alpha: 0.12 + rng() * 0.55,
      len: 14 + rng() * 26,
      size: 16 + rng() * 44,
    }));
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.startTime = performance.now();
    this.resize();
    const loop = (now) => {
      if (!this.running) return;
      // Throttle to ~30fps for ultra-low mobile battery/heat at bedtime
      if (now - this.lastFrame >= 32) {
        this.lastFrame = now;
        this.drawFrame(now);
      }
      if (this.animate || this.breathMode !== 'off') {
        this.rafId = requestAnimationFrame(loop);
      } else {
        this.rafId = null;
      }
    };
    this.drawFrame(performance.now());
    if (this.animate || this.breathMode !== 'off') {
      this.rafId = requestAnimationFrame(loop);
    }
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._updateBreathLabel('');
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  _updateBreathLabel(text) {
    if (!this.breathLabelEl) return;
    if (!text) {
      this.breathLabelEl.hidden = true;
      this.breathLabelEl.textContent = '';
    } else {
      this.breathLabelEl.hidden = false;
      this.breathLabelEl.textContent = text;
    }
  }

  drawFrame(now) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (!ctx || !w || !h) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = this.animate && !reduceMotion ? (now - this.startTime) / 1000 : 12;
    const [r, g, b] = this.rgb;

    ctx.clearRect(0, 0, w, h);

    if (!this.breathOnly) {
      // Subtle OLED ambient base wash (kept intentionally dim for bedtime)
      const wash = ctx.createRadialGradient(w * 0.62, h * 0.3, 10, w * 0.62, h * 0.3, Math.max(w, h) * 0.65);
      wash.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.22)`);
      wash.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.05)`);
      wash.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);

      switch (this.sceneId) {
        case 'midnight_tokyo':
        case 'norwegian_cabin':
        case 'underwater_hotel':
          this._drawWindow(ctx, w, h, t);
          break;
        case 'moon_bus':
        case 'nebula_cruiser':
          this._drawSpace(ctx, w, h, t, r, g, b, this.sceneId === 'nebula_cruiser');
          break;
        case 'rainforest':
        case 'attic_library':
          this._drawRain(ctx, w, h, t, r, g, b, this.sceneId === 'attic_library');
          break;
        case 'sailboat':
          this._drawWater(ctx, w, h, t, r, g, b);
          break;
        case 'desert_caravan':
          this._drawDesert(ctx, w, h, t, r, g, b);
          break;
        case 'airship':
          this._drawClouds(ctx, w, h, t, r, g, b);
          break;
        case 'lighthouse_watch':
          this._drawLighthouse(ctx, w, h, t, r, g, b);
          break;
        case 'snowpiercer':
          this._drawSnow(ctx, w, h, t, r, g, b);
          break;
        case 'lantern':
          this._drawLanterns(ctx, w, h, t, r, g, b);
          break;
        default:
          this._drawSpace(ctx, w, h, t, r, g, b, false);
      }
    }

    if (this.breathMode !== 'off') {
      this._drawBreathingPacer(ctx, w, h, (now - this.startTime) / 1000, r, g, b);
    } else {
      this._updateBreathLabel('');
    }
  }

  _drawWindow(ctx, w, h, t) {
    // Artwork stays still. Work in image coordinates so weather stays on
    // the glass when the viewport switches between landscape and portrait.
    const rain = this.sceneId === 'midnight_tokyo';
    const sea = this.sceneId === 'underwater_hotel';
    const artHeight = rain || sea ? 681 : 682;
    const scale = Math.max(w/1600, h/artHeight);
    const left = (w-1600*scale) * (rain ? .72 : sea ? .71 : .78);
    const top = (h-artHeight*scale) * .46;
    ctx.save();
    ctx.translate(left,top);
    ctx.scale(scale,scale);
    if (!rain && !sea) {
      const glow = ctx.createRadialGradient(1398,477,4,1398,477,251);
      glow.addColorStop(0, 'rgba(255,158,56,'+(.25+.06*Math.sin(t*3.7)+.03*Math.cos(t*5.7))+')');
      glow.addColorStop(1,'rgba(244,112,22,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(1147,226,502,502);
    }
    ctx.beginPath();
    if (rain) ctx.rect(396,0,1175,526);
    else if (sea) ctx.rect(450,0,1130,448);
    else ctx.rect(526,0,744,430);
    ctx.clip();
    if (sea) {
      for (let i=0; i<7; i++) {
        const x = 947 + i*117 + 31*Math.sin(t*.21 + i*.81);
        const beam = ctx.createLinearGradient(x,0,x-174,422);
        beam.addColorStop(0,'rgba(152,244,255,'+(.12+.061*Math.sin(t*.33+i))+')');
        beam.addColorStop(1,'rgba(110,245,255,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(x,-8);
        ctx.lineTo(x+19,-8);
        ctx.lineTo(x-166,433);
        ctx.lineTo(x-270,433);
        ctx.fill();
      }
    }
    for (const p of this.particles) {
      const drift = Math.sin(p.phase + t*(.2+p.speed*.27));
      const x = (rain ? 396 : sea ? 450 : 526) + p.x/w*(rain ? 1175 : sea ? 1130 : 744);
      if (rain) {
        // Thin rivulets linger before running down the window.
        const cycle = (p.y/h + t*(.028+p.speed*.054))%1;
        const y = 595*cycle**1.75;
        ctx.fillStyle = 'rgba(236,212,255,'+p.alpha*.83+')';
        ctx.beginPath();
        ctx.ellipse(x+drift,y,p.r*.66,p.r,0,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle = 'rgba(217,208,255,'+p.alpha*.51+')';
        ctx.fillRect(x+drift,y-p.len*cycle,.72,p.len*cycle);
      } else {
        const y = (p.y/h*475 + t*(sea ? 5 : 19)*(.45+p.speed)) % 475;
        ctx.fillStyle = sea ? '#b7ffff' : '#eefbff';
        ctx.globalAlpha = p.alpha*(.73+.25*drift);
        ctx.beginPath();
        ctx.arc(x+drift*p.len*.53,sea ? 460-y : y,p.r*(sea ? .59 : 1),0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawSpace(ctx, w, h, t, r, g, b, nebula) {
    if (nebula) {
      for (let i = 0; i < 3; i++) {
        const cx = w * (0.28 + i * 0.24) + Math.sin(t * 0.08 + i * 2) * 35;
        const cy = h * (0.35 + (i % 2) * 0.25) + Math.cos(t * 0.06 + i) * 24;
        const rad = Math.max(w, h) * 0.34;
        const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grd.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.14)`);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      // Soft distant crescent moon halo
      const mx = w * 0.72;
      const my = h * 0.24;
      const halo = ctx.createRadialGradient(mx, my, 4, mx, my, 120);
      halo.addColorStop(0, 'rgba(220, 232, 255, 0.24)');
      halo.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.09)`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(mx, my, 120, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of this.particles) {
      const x = (p.x + t * p.speed * (nebula ? 2.5 : 4.5)) % w;
      const y = (p.y + Math.sin(t * 0.2 + p.phase) * 4 + h) % h;
      const twinkle = 0.45 + 0.55 * Math.sin(t * (0.4 + p.speed * 0.5) + p.phase);
      ctx.fillStyle = `rgba(218, 228, 255, ${(p.alpha * twinkle * 0.65).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawRain(ctx, w, h, t, r, g, b, hasHearth) {
    if (hasHearth) {
      const pulse = 0.13 + 0.05 * Math.sin(t * 0.45);
      const grd = ctx.createRadialGradient(w * 0.5, h * 0.92, 10, w * 0.5, h * 0.92, h * 0.5);
      grd.addColorStop(0, `rgba(232, 165, 92, ${pulse.toFixed(3)})`);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.lineCap = 'round';
    for (const p of this.particles) {
      const y = (p.y + t * (45 + p.speed * 70)) % (h + 40) - 20;
      const x = (p.x + t * 8 * p.speed) % (w + 20) - 10;
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(p.alpha * 0.24).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 3, y + p.len);
      ctx.stroke();
    }
  }

  _drawWater(ctx, w, h, t, r, g, b) {
    // Faint sky stars in upper half
    for (let i = 0; i < 24 && i < this.particles.length; i++) {
      const p = this.particles[i];
      const y = (p.y % (h * 0.48));
      const tw = 0.4 + 0.6 * Math.sin(t * 0.4 + p.phase);
      ctx.fillStyle = `rgba(210, 232, 255, ${(p.alpha * tw * 0.45).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, y, p.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Slow shimmering horizontal moon reflections on lower bay water
    for (let i = 0; i < 16; i++) {
      const ratio = i / 16;
      const y = h * 0.54 + ratio * h * 0.42;
      const sway = Math.sin(t * 0.42 + i * 0.8) * (18 + ratio * 28);
      const len = 46 + ratio * 120;
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(0.08 + (1 - ratio) * 0.14).toFixed(3)})`;
      ctx.lineWidth = 1.5 + ratio * 1.8;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - len * 0.5 + sway, y);
      ctx.lineTo(w * 0.5 + len * 0.5 + sway, y);
      ctx.stroke();
    }
  }

  _drawDesert(ctx, w, h, t, r, g, b) {
    // Warm dune horizon
    const dune = ctx.createLinearGradient(0, h * 0.65, 0, h);
    dune.addColorStop(0, 'rgba(0,0,0,0)');
    dune.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.10)`);
    dune.addColorStop(1, 'rgba(28, 18, 10, 0.35)');
    ctx.fillStyle = dune;
    ctx.fillRect(0, h * 0.6, w, h * 0.4);

    for (const p of this.particles) {
      const y = p.y * 0.72;
      const tw = 0.35 + 0.65 * Math.sin(t * (0.35 + p.speed * 0.4) + p.phase);
      ctx.fillStyle = `rgba(255, 236, 210, ${(p.alpha * tw * 0.55).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, y, p.r * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawClouds(ctx, w, h, t, r, g, b) {
    for (const p of this.particles) {
      const x = ((p.x + t * (4 + p.speed * 6)) % (w + 320)) - 160;
      const y = p.y;
      const rad = 110 + p.size * 3.2;
      const grd = ctx.createRadialGradient(x, y, 10, x, y, rad);
      grd.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.11)`);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.ellipse(x, y, rad * 1.5, rad * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawLighthouse(ctx, w, h, t, r, g, b) {
    // Ultra-slow 16-second gentle light sweep across dark coastal fog
    const angle = Math.sin(t * 0.39) * 0.65 - 0.12;
    const ox = w * 0.18;
    const oy = h * 0.34;
    const reach = Math.max(w, h) * 1.1;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, reach, 0);
    beam.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.22)`);
    beam.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.06)`);
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(reach, -reach * 0.22);
    ctx.lineTo(reach, reach * 0.22);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _drawSnow(ctx, w, h, t, r, g, b) {
    for (const p of this.particles) {
      const y = (p.y + t * (10 + p.speed * 18)) % (h + 20) - 10;
      const x = (p.x + t * (12 + p.speed * 16) + Math.sin(t * 0.5 + p.phase) * 18) % (w + 20) - 10;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(p.alpha * 0.36).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawLanterns(ctx, w, h, t, r, g, b) {
    for (const p of this.particles) {
      const x = (p.x + Math.sin(t * 0.22 + p.phase) * 26 + w) % w;
      const y = (p.y - t * (3 + p.speed * 4) + h * 100) % h;
      const rad = p.size;
      const pulse = 0.78 + 0.22 * Math.sin(t * 0.6 + p.phase);
      const grd = ctx.createRadialGradient(x, y, 2, x, y, rad);
      grd.addColorStop(0, `rgba(255, 206, 130, ${(0.28 * pulse).toFixed(3)})`);
      grd.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${(0.10 * pulse).toFixed(3)})`);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawBreathingPacer(ctx, w, h, t, r, g, b) {
    // 4-6 calm exhale (10s cycle) or 4-7-8 deep relax (19s cycle)
    let scale = 0.45;
    let label = 'Inhale';
    if (this.breathMode === '4-7-8') {
      const pos = t % 19;
      if (pos < 4) {
        const p = pos / 4;
        scale = 0.4 + 0.6 * (0.5 - 0.5 * Math.cos(p * Math.PI));
        label = 'Inhale · 4';
      } else if (pos < 11) {
        scale = 1.0;
        label = 'Hold · 7';
      } else {
        const p = (pos - 11) / 8;
        scale = 1.0 - 0.6 * (0.5 - 0.5 * Math.cos(p * Math.PI));
        label = 'Exhale · 8';
      }
    } else {
      const pos = t % 10;
      if (pos < 4) {
        const p = pos / 4;
        scale = 0.42 + 0.58 * (0.5 - 0.5 * Math.cos(p * Math.PI));
        label = 'Inhale softly';
      } else {
        const p = (pos - 4) / 6;
        scale = 1.0 - 0.58 * (0.5 - 0.5 * Math.cos(p * Math.PI));
        label = 'Exhale slowly';
      }
    }

    const cx = w * 0.5;
    const cy = h * 0.34;
    const maxR = Math.min(w, h) * 0.16;
    const rad = maxR * scale;

    const halo = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad * 1.45);
    halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.28)`);
    halo.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, 0.08)`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.42)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    this._updateBreathLabel(label);
  }
}
