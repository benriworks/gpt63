/* Coordinates follow the 480 × 270 station thumbnails. Half-unit steps
   keep each speck aligned with a pixel on the 960 × 540 canvas. */
(() => {
  'use strict';

  const tau = Math.PI * 2;
  const { sin, round, random } = Math;
  const wrap = n => n - Math.floor(n);
  const field = Array.from({ length: 235 }, () => ({
    x: random(), y: random(), z: random(), phase: random() * tau
  }));

  // The sea, lake and stream have different shorelines. Place each patch
  // of reflections independently so that the glints stay on the water.
  const reflections = [
    [[134, 168, 149, 37], [26, 146, 190, 40], [41, 187, 97, 12]],
    [],
    [[20, 170, 184, 22], [15, 201, 208, 13], [18, 156, 224, 23]],
    [[65, 15, 168, 275], [17, 130, 190, 119]],
    [],
    [[89, 169, 134, 163], [50, 219, 158, 118], [57, 163, 177, 113], [19, 140, 202, 65]]
  ];

  window.Scenery = class Scenery {
    constructor(canvas) {
      canvas.width = 960;
      canvas.height = 540;
      canvas.style.imageRendering = 'pixelated';
      this.ctx = canvas.getContext('2d');
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.frame = this.frame.bind(this);
      this.update = this.update.bind(this);
      this.motion.addEventListener('change', this.update);
      document.addEventListener('visibilitychange', this.update);
      this.setScene(0);
    }

    setPlaying(playing) {
      this.playing = playing;
    }

    setScene(index) {
      this.scene = index;
      this.time = 0;
      this.update();
    }

    update() {
      cancelAnimationFrame(this.id);
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, 960, 540);
      if (document.hidden || this.motion.matches) return;
      this.last = performance.now();
      this.id = requestAnimationFrame(this.frame);
    }

    frame(now) {
      this.id = requestAnimationFrame(this.frame);
      const elapsed = now - this.last;
      const interval = this.scene === 1 || this.scene === 4 ? 1000 / 30 : 1000 / 20;
      if (elapsed < interval) return;
      this.last = now - elapsed % interval;
      this.time += Math.min(elapsed - elapsed % interval, 100) * (this.playing ? .001 : .00076);
      const t = this.time;
      this.ctx.clearRect(0, 0, 960, 540);
      this.water(t);
      switch (this.scene) {
        case 0: this.sky(t); this.motes(t, 16, '#ffd689'); break;
        case 1: this.rain(t); break;
        case 2: this.motes(t, 56, '#ffffae'); break;
        case 3: this.sky(t); this.motes(t, 28, '#70e4ff'); break;
        case 4: this.snow(t); break;
        case 5: this.motes(t, 12, '#fff9bc'); break;
      }
    }

    dot(x, y, opacity, w = 1, h = 1) {
      this.ctx.globalAlpha = opacity;
      this.ctx.fillRect(round(2 * x), round(2 * y), w, h);
    }

    glint(x, y, light) {
      this.dot(x, y, light);
      if (light > .48) {
        const r = light > .82 ? 3 : 1;
        this.dot(x - r / 2, y, light * .65, 2 * r + 1);
        this.dot(x, y - r / 2, light * .65, 1, 2 * r + 1);
      }
    }

    water(t) {
      this.ctx.fillStyle = this.scene === 0 ? '#fff6a0' : '#d3faff';
      let n = 0;
      for (const [count, left, top, width] of reflections[this.scene]) {
        for (let i = 0; i < count; i++) {
          const p = field[n++];
          const wave = t * (2.5 + p.z * 2) + p.phase;
          const light = Math.max(0, sin(wave)) ** 4;
          if (light < .02) continue;
          const x = left + p.x * width + 1.5 * sin(wave * .5);
          const y = top + p.y * (this.scene === 0 ? 10 : 13);
          if (i % 16 === 0) this.glint(x, y, light * .86);
          else this.dot(x, y, light * .68, 1 + round(6 * p.z * light));
        }
      }
    }

    sky(t) {
      const night = this.scene === 3;
      this.ctx.fillStyle = '#fffbea';
      for (let i = 0; i < (night ? 108 : 24); i++) {
        const p = field[i];
        const x = p.x * (night ? 392 : 260);
        const y = p.y * (night ? 92 : 37);
        this.glint(x, y, Math.max(0, sin(t * (.8 + p.z) + p.phase)) ** 5);
      }
      if (!night) return;
      // Brief diagonal trails, with a different starting point each pass.
      const u = (t + 5) / 11;
      const p = field[Math.floor(u) % field.length];
      for (let i = 0; i < 28; i++) {
        const age = wrap(u) * 11 - i / 120;
        if (age < 0 || age > .8) continue;
        this.dot(190 + p.x * 180 - age * 172, 4 + p.y * 17 + age * 81,
          sin(age * Math.PI / .8) * (1 - i / 28), 4, i < 3 ? 2 : 1);
      }
    }

    motes(t, count, color) {
      this.ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        const p = field[i];
        const x = 480 * p.x + 8 * sin(t * .54 + p.phase);
        const y = (this.scene === 2 ? 50 : 185) +
          (this.scene === 2 ? 203 : 85) * wrap(p.y - t * (.018 + p.z * .025));
        const light = Math.max(0, sin(t * (1 + p.z) + p.phase)) * .84;
        this.dot(x, y, light, 2, 2);
        this.dot(x - 1, y - 1, light * .2, 6, 6);
      }
    }

    rain(t) {
      this.ctx.fillStyle = '#c0d5ff';
      for (const p of field) {
        const y = wrap(p.y + t * (.48 + p.z * .66)) * 286 - 8;
        const x = 507 * p.x - y * .09;
        if (x > 294 && y > 62 && p.z < .85) continue;
        const length = 3 + round(6 * p.z);
        this.dot(x, y, .08 + p.z * .16, 1, length);
        this.dot(x - .5, y + length * .5, .05 + p.z * .12, 1, length);
      }
      for (let i = 0; i < 18; i++) {
        const p = field[i];
        const u = wrap(p.y + t * (1 + p.z));
        this.dot(306 + p.x * 94, 90 + u * u * 48, (1 - u) * .64, 1, 3);
      }
    }

    snow(t) {
      this.ctx.fillStyle = '#fffaff';
      for (const p of field) {
        const y = wrap(p.y + t * (.018 + p.z * .052)) * 274 - 2;
        const x = p.x * 500 - 10 + (4 + p.z * 6) * sin(.76 * t + p.phase);
        const size = 1 + round(p.z * p.z * 3);
        this.dot(x, y, .28 + .59 * p.z, size, size);
      }
    }
  };
})();
