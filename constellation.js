/* A canvas that wakes only when the listener plays the sky. */
(() => {
  'use strict';
  const colors = ['#60eaff', '#a6a1ff', '#ffd89a', '#ff9bc8', '#82ffda'];
  const tau = Math.PI * 2;
  const { round, sin, cos } = Math;
  const clip = n => Math.max(0, Math.min(1, n));

  window.Constellation = class Constellation {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.notes = [];
      this.frame = this.frame.bind(this);
      this.measure = () => {
        this.canvas.width = Math.round(canvas.clientWidth / 1.8);
        this.canvas.height = Math.round(canvas.clientHeight / 1.8);
      };
      this.measure();
      window.addEventListener('resize', this.measure);
    }

    clear() {
      this.notes = [];
      this.comet = null;
      cancelAnimationFrame(this.id);
      this.id = 0;
      this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    wake() {
      if (!this.id && this.ctx) this.id = requestAnimationFrame(this.frame);
    }

    add(x, y) {
      this.notes.push({ x, y, start: performance.now(), tint: colors[round(x * 10) % colors.length] });
      if (this.notes.length > 24) this.notes.shift();
      this.wake();
    }

    launch(cat) {
      if (this.motion.matches) return;
      const box = cat.getBoundingClientRect();
      this.comet = {
        x: (box.left + box.width / 2) / this.canvas.clientWidth,
        y: box.top / this.canvas.clientHeight, start: performance.now()
      };
      this.wake();
    }

    // Star cores and their broad halos are drawn separately to keep pixel edges.
    star(x, y, radius, tint, opacity) {
      const c = this.ctx;
      const px = round(x), py = round(y), r = Math.max(1, round(radius));
      c.fillStyle = tint;
      c.globalAlpha = opacity * .22;
      c.fillRect(px - r, py - r, 2 * r + 1, 2 * r + 1);
      c.globalAlpha = opacity;
      c.fillRect(px - 2 * r, py, 4 * r + 1, 1);
      c.fillRect(px, py - 2 * r, 1, 4 * r + 1);
      c.fillStyle = '#fffdf2';
      c.fillRect(px - r, py - 1, 2 * r + 1, 3);
      c.fillRect(px - 1, py - r, 3, 2 * r + 1);
    }

    flight(t, w, h) {
      const { x, y } = this.comet;
      const c = this.ctx;
      // A comet springs from the cat, arches over the sea, and bursts into stars.
      for (let i = 26; i >= 0; i--) {
        const a = (t - i * .012) / .58;
        if (a < 0 || a > 1) continue;
        const u = a * a * (3 - 2 * a);
        this.star((x + (.49 - x) * u) * w, (y + (.32 - y) * u - .105 * sin(a * Math.PI)) * h,
          (1 - i / 27) ** 2 * 4, colors[i % 5], 1 - i / 27);
      }
      const age = t - .58;
      if (age < 0) return;
      for (let i = 0; i < 125; i++) {
        const p = age / (.92 + (i % 13) * .071);
        if (p >= 1) continue;
        const angle = i * 2.39996;
        const distance = (1 - (1 - p) ** 3) * Math.min(w, h) * (.13 + (i % 19) * .024);
        const dx = .49 * w + cos(angle) * distance;
        const dy = .32 * h + sin(angle) * distance * .74 + h * .09 * p ** 2;
        if (i % 4 === 0) this.star(dx, dy, 2.7 * (1 - p), colors[i % 5], 1 - p);
        else {
          c.globalAlpha = (1 - p) * (.74 + .26 * sin(t * 9 + angle));
          c.fillStyle = colors[i % 5];
          c.fillRect(round(dx), round(dy), 2, 2);
        }
      }
    }

    frame(now) {
      this.id = 0;
      const c = this.ctx, w = this.canvas.width, h = this.canvas.height;
      c.clearRect(0, 0, w, h);
      const still = this.motion.matches;
      if (this.comet) {
        const t = (now - this.comet.start) / 1000;
        if (t > 2.45 || still) this.comet = null;
        else this.flight(t, w, h);
      }
      this.notes = this.notes.filter(n => now - n.start < 4100);
      this.notes.forEach((n, i) => {
        const prev = this.notes[i - 1], age = Math.max(0, (now - n.start) / 1000);
        const x = n.x * w, y = n.y * h, opacity = clip((4.1 - age) / 1.3);
        if (prev && n.start - prev.start < 1450) {
          c.strokeStyle = '#d8ffff';
          c.globalAlpha = .82 * clip((4100 + prev.start - now) / 1150);
          c.beginPath();
          c.moveTo(prev.x * w, prev.y * h);
          c.lineTo(x, y);
          c.stroke();
        }
        if (!still && age < .8) {
          for (let j = 0; j < 8; j++) {
            const angle = tau * j / 8 + .21, length = 26 * Math.sqrt(age);
            c.globalAlpha = clip(1 - age / .8);
            c.fillStyle = n.tint;
            c.fillRect(round(x + length * cos(angle)), round(y + length * sin(angle)), 2, 2);
          }
        }
        this.star(x, y, still ? 3 : 3 + 5 * Math.exp(-age * 5), n.tint, opacity);
      });
      if (this.notes.length || this.comet) this.wake();
    }
  };
})();
