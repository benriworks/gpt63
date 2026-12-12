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
  const gold = '#ffab46', ice = '#89cfff', aqua = '#40fff2', pink = '#ff6aba';

  // Match a few brighter flares to the windows, lanterns, stars and sunlit
  // details in each illustration. The default tint is warm lamplight.
  const highlights = [
    [[95, 21, ice], [139, 29], [220, 14, ice], [253, 12], [113, 186],
      [173, 156], [208, 194], [277, 178], [324, 178], [398, 146], [464, 137]],
    [[144, 35, pink], [142, 89], [36, 147], [75, 125, pink], [230, 93, aqua],
      [186, 178, pink], [275, 155, ice], [323, 89, ice], [382, 89, ice], [449, 201]],
    [[63, 147], [101, 202, aqua], [151, 149], [212, 67, ice], [194, 194, aqua],
      [350, 72], [389, 45], [405, 134], [279, 129], [450, 80, pink]],
    [[41, 26, ice], [105, 7, ice], [185, 6, aqua], [230, 20, ice], [313, 45, pink],
      [279, 88, ice], [387, 21, aqua], [27, 165], [104, 166], [289, 165]],
    [[78, 194], [115, 137], [171, 190], [239, 181], [312, 181], [431, 70],
      [41, 111, ice], [115, 69, ice], [254, 26, ice], [315, 95, ice], [402, 136, ice]],
    [[139, 115], [124, 156, aqua], [160, 189, aqua], [237, 151, ice], [311, 166, ice],
      [210, 205, aqua], [359, 198, aqua], [406, 168], [452, 119]],
    [[88, 82, ice], [176, 31, pink], [225, 40, aqua], [388, 98, ice], [435, 62, aqua],
      [115, 124, aqua], [204, 94, ice], [250, 85, pink], [298, 130, aqua],
      [338, 60, ice], [405, 24, aqua], [375, 70, aqua], [457, 186, aqua]]
  ];

  // The sea, lake and stream have different shorelines. Place each patch
  // of reflections independently so that the glints stay on the water.
  const reflections = [
    [[114, 157, 147, 37], [33, 126, 180, 57], [46, 85, 163, 64], [31, 20, 150, 33]],
    [[22, 110, 249, 90], [14, 203, 247, 77]],
    [[20, 170, 184, 22], [15, 201, 208, 13], [18, 156, 224, 23]],
    [[65, 15, 168, 275], [17, 130, 190, 119]],
    [[24, 227, 193, 54], [16, 177, 227, 32]],
    [[89, 169, 134, 163], [50, 219, 158, 118], [57, 163, 177, 113], [19, 140, 202, 65]],
    [[87, 127, 168, 102], [58, 38, 184, 268], [39, 69, 200, 184], [39, 94, 218, 143]]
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
      this.lights(t);
      switch (this.scene) {
        case 0: this.sky(t); this.motes(t, 30, '#ffd689'); break;
        case 1: this.rain(t); break;
        case 2: this.motes(t, 56, '#ffffae'); break;
        case 3: this.sky(t); this.motes(t, 36, '#70e4ff'); break;
        case 4: this.snow(t); break;
        case 5: this.motes(t, 24, '#fff9bc'); break;
        case 6: this.sky(t); this.motes(t, 75, aqua); break;
      }
    }

    dot(x, y, opacity, w = 1, h = 1) {
      this.ctx.globalAlpha = opacity;
      this.ctx.fillRect(round(2 * x), round(2 * y), w, h);
    }

    // Stepped pixel bloom around a bright cross. All dimensions are in
    // canvas pixels so the halo and the sharp white core stay aligned.
    glint(x, y, light, color, size = 4) {
      if (light < .04) return;
      const r = round(size * light);
      this.ctx.fillStyle = color;
      if (r >= 2) {
        const d = 2 * r + 1;
        this.dot(x - r, y - r / 2, light * .05, 2 * d - 1, d);
        this.dot(x - r / 2, y - r, light * .05, d, 2 * d - 1);
        const shoulder = round(.75 * r);
        this.dot(x - shoulder, y - shoulder, light * .06, shoulder * 4 + 1, shoulder * 4 + 1);
        this.dot(x - r / 2, y - r / 2, light * .14, d, d);
        this.dot(x - 1, y - 1, light * .32, 5, 5);
      }
      this.ctx.fillStyle = '#fffeef';
      this.dot(x - r / 2, y, light * .89, 2 * r + 1);
      this.dot(x, y - r / 2, light * .93, 1, 2 * r + 1);
      if (r >= 4) this.dot(x - .5, y - .5, light, 3, 3);
    }

    lights(t) {
      highlights[this.scene].forEach(([x, y, color = gold], i) => {
        const pulse = .5 + .5 * sin(t * (1.3 + i % 4 * .26) + i * 2.4);
        this.glint(x, y, .1 + .9 * pulse ** 4, color, 6 + i % 3);
      });
    }

    water(t) {
      const color = this.scene === 0 ? gold : this.scene === 1 ? pink : aqua;
      let n = 0;
      for (const [count, left, top, width] of reflections[this.scene]) {
        for (let i = 0; i < count; i++) {
          const p = field[n++];
          const wave = t * (2.5 + p.z * 2) + p.phase;
          const light = Math.max(0, sin(wave)) ** 3;
          if (light < .02) continue;
          const x = left + p.x * width + 1.5 * sin(wave * .5);
          const y = top + p.y * (this.scene === 0 ? 10 : 13);
          if (i % 9 === 0) this.glint(x, y, light, color, 3 + 3 * p.z);
          else {
            this.ctx.fillStyle = this.scene === 0 ? '#fff6a0' : '#d3faff';
            this.dot(x, y, light * .88, 1 + round(7 * p.z * light));
          }
        }
      }
    }

    sky(t) {
      const cosmic = this.scene === 6;
      const night = this.scene === 3 || cosmic;
      const count = cosmic ? 160 : night ? 108 : 30;
      for (let i = 0; i < count; i++) {
        const p = field[i];
        const x = p.x * (cosmic ? 480 : night ? 392 : 260);
        const y = p.y * (cosmic ? 125 : night ? 92 : 37);
        const light = Math.max(0, sin(t * (1 + p.z) + p.phase)) ** 3;
        this.glint(x, y, light, night ? ice : gold, 2 + (cosmic ? 5 : 3) * p.z);
      }
      if (!night) return;
      // Brief diagonal trails, with a different starting point each pass.
      const period = cosmic ? 5 : 11;
      const u = (t + period * .55) / period;
      const p = field[Math.floor(u) % field.length];
      this.ctx.fillStyle = '#fffbea';
      for (let i = 0; i < 28; i++) {
        const age = wrap(u) * period - i / 120;
        if (age < 0 || age > .8) continue;
        this.dot(190 + p.x * 180 - age * 172, 4 + p.y * 17 + age * 81,
          sin(age * Math.PI / .8) * (1 - i / 28), 4, i < 3 ? 2 : 1);
      }
    }

    motes(t, count, color) {
      const top = this.scene === 2 ? 50 : this.scene === 6 ? 120 : 151;
      for (let i = 0; i < count; i++) {
        const p = field[i];
        const x = 480 * p.x + 8 * sin(t * .54 + p.phase);
        const u = wrap(p.y - t * (.018 + p.z * .025));
        const y = top + (270 - top) * u;
        const light = Math.max(0, sin(t * (1 + p.z) + p.phase)) * Math.min(1, 7 * u);
        if (i % 4 === 0) this.glint(x, y, light, color, 5);
        else {
          this.ctx.fillStyle = color;
          this.dot(x, y, light, 2, 2);
          this.dot(x - 1, y - 1, light * .26, 6, 6);
        }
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
