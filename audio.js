/* Original scores and sound synthesis. No external samples or streams. */
(() => {
  'use strict';

  const rate = 22050;
  const tau = Math.PI * 2;
  const { sin, cos, exp } = Math;
  const major = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];
  const minor = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19];
  const clamp = value => Math.max(0, Math.min(1, Number(value) || 0));

  // Each voicing starts with a bass note. Themes use scale degrees on an
  // eighth-note grid, with "-" for sustain and "." for a breath.
  const scores = [
    {
      bpm: 74, key: 57, scale: major, swing: .075, keys: 'rhodes', lead: 'vibes',
      chords: [
        [38, 54, 57, 61, 64], [37, 52, 56, 59, 64], [35, 50, 54, 57, 61], [40, 50, 54, 56, 61],
        [33, 49, 52, 56, 59], [42, 57, 61, 64, 68], [35, 50, 54, 57, 61], [40, 52, 57, 59, 62]
      ],
      themes: [
        '6--.5389 7--.5-3- .46-8.a9 --876-5. .57-9-a- --8-5--. 6.89--.6 5---..35',
        'a-9-86-. 57-..3-5 4-.6-89. a--.97-. 8---53.5 6-8-..a9 86--.4-6 5----...'
      ]
    },
    {
      bpm: 68, key: 62, scale: minor, swing: .095, keys: 'rhodes', lead: 'reed',
      chords: [
        [38, 53, 57, 60, 64], [31, 53, 58, 62, 69], [36, 52, 55, 58, 62], [41, 52, 55, 57, 60],
        [34, 50, 53, 57, 60], [40, 52, 55, 58, 62], [33, 49, 52, 55, 58], [38, 53, 57, 60, 64]
      ],
      themes: [
        '...3578- --6-5... .42--.4- 3---2-1. .1-35-3. 4-.2---- .5-..6-5 3--.2-1-',
        '8---.759 8-..6--4 .7-4-2.. 5---3.2. 3--.1--. 6-4.2--- .54-2--. 1----...'
      ]
    },
    {
      bpm: 88, key: 55, scale: major, swing: .025, keys: 'pluck', lead: 'reed',
      chords: [
        [31, 54, 59, 62, 69], [35, 54, 57, 62, 66], [36, 52, 55, 59, 62], [38, 54, 57, 60, 64],
        [40, 55, 59, 62, 66], [35, 54, 57, 62, 66], [33, 52, 55, 59, 60], [38, 55, 57, 60, 64]
      ],
      themes: [
        '.58-9-a9 7-.5--.3 4-68-.65 .9-7--.5 6-8-a-c- a--9-75. 6.4-3-2. 5---.3-2',
        'a--9.8-5 .7-a-9-. 86--4-3. 5-79--.b a-.8-.65 7----.35 6-4.2-4- 5----...'
      ]
    },
    {
      bpm: 62, key: 61, scale: minor, swing: 0, keys: 'pad', lead: 'bell',
      chords: [
        [37, 52, 56, 59, 63], [35, 51, 54, 56, 59], [33, 52, 56, 59, 61], [40, 51, 54, 56, 59],
        [42, 57, 61, 64, 68], [32, 54, 59, 63, 66], [33, 52, 56, 59, 61], [35, 52, 54, 59, 61]
      ],
      themes: [
        '...5-7-9 7-----.. 8---..53 ..2----. .4-5.8-- --7.5--- 3---.1-3 2-----..',
        'a----.98 7----... .5-7-83- ----.2.. 1---.4-5 2---.57- 8---.35. 4---2---'
      ]
    },
    {
      bpm: 70, key: 62, scale: major, swing: .035, keys: 'rhodes', lead: 'bell',
      chords: [
        [38, 54, 57, 61, 64], [37, 52, 57, 59, 64], [35, 50, 54, 57, 61], [42, 52, 57, 61, 66],
        [31, 54, 57, 59, 62], [42, 54, 57, 62, 64], [40, 55, 59, 62, 66], [33, 55, 59, 61, 66]
      ],
      themes: [
        '3-..1-35 2---.5.. 6-3.2-1- --..3--. 4-.68-.6 5---.3.1 2--.4-3- 2---..12',
        '5..3-58- 7-5.2--- 3-.6-8.6 5-----3. 4-..6-4. 3-1-.3-5 6-4-..32 5-------'
      ]
    },
    {
      bpm: 92, key: 60, scale: major, swing: .05, keys: 'rhodes', lead: 'pluck',
      chords: [
        [41, 57, 60, 64, 67], [31, 53, 57, 59, 64], [40, 52, 55, 59, 62], [33, 55, 59, 60, 64],
        [38, 53, 57, 60, 64], [31, 53, 57, 59, 64], [36, 52, 55, 59, 62], [36, 52, 55, 58, 62]
      ],
      themes: [
        '.6-58.95 --.275-2 3-5.7-95 8-.65-3. .42-6-45 7-5.2-45 3--.25-3 1--.3-5.',
        '8-65.3-5 9--7.52. .39-7.5- 6-.3.1-3 46-.85.4 5--7-.9- 8-53-2.3 1----...'
      ]
    },
    {
      bpm: 66, key: 63, scale: major, swing: 0, keys: 'pad', lead: 'celesta',
      chords: [
        [32, 55, 58, 60, 63], [39, 55, 58, 60, 65], [36, 55, 58, 63, 67], [34, 53, 58, 60, 63],
        [32, 55, 58, 60, 63], [41, 56, 60, 63, 67], [31, 55, 58, 60, 63], [34, 53, 58, 60, 67]
      ],
      themes: [
        '.3.56-8- 5---.32- 1--.356- --5.2--- ..358-a- 9--.865- 3---.1-3 2----...',
        '8--6.5-3 .5-89--- a--.c-a- 9---5--. .358-65- 6---.32- 1-..358- --9-5---'
      ]
    }
  ];

  function randomStream(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // A paired fundamental with a bright, short-lived metallic strike.
  function celesta(p, t) {
    const body = .75 * sin(p) + .25 * sin(1.003 * p);
    const tine = .26 * sin(2.008 * p) + .17 * sin(4.025 * p) + .11 * sin(5.72 * p);
    return (body + tine * exp(-4 * t)) * Math.min(1, 145 * t) * exp(-1.09 * t);
  }

  // Build a little sample bank at middle C (bass two octaves down).
  function instrument(name) {
    const lengths = { kick: .7, snare: .4, hat: .18, pad: 9, bass: 5, reed: 5 };
    const samples = new Float32Array(rate * (lengths[name] || 4));
    const random = randomStream(93);
    let last = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate, p = tau * 261.626 * t;
      const noise = 2 * random() - 1;
      const attack = Math.min(1, 220 * t);
      let s = 0;
      switch (name) {
        case 'celesta':
          s = celesta(p, t);
          break;
        case 'rhodes':
          s = sin(p + .88 * exp(-5 * t) * sin(2 * p)) + .19 * sin(2.004 * p) * exp(-2.2 * t);
          s += .22 * sin(4.012 * p) * exp(-7 * t) + .065 * noise * exp(-120 * t);
          s *= attack * exp(-1.35 * t) * (.88 + .12 * cos(28 * t));
          break;
        case 'vibes':
          s = sin(p + .09 * sin(30 * t)) + .28 * sin(3.99 * p) * exp(-5 * t) + .21 * sin(2.006 * p);
          s *= Math.min(1, 120 * t) * exp(-1.55 * t);
          break;
        case 'bell':
          s = sin(p) + .32 * sin(2.004 * p) + .25 * sin(p * 3.009) * exp(-1.3 * t)
            + .2 * sin(5.42 * p) * exp(-7 * t);
          s *= attack * exp(-1.1 * t);
          break;
        case 'pluck':
          s = sin(p) + .49 * sin(2.001 * p) * exp(-5 * t) + .29 * sin(3.002 * p) * exp(-3 * t);
          s = (s + .15 * noise * exp(-140 * t)) * attack * exp(-2.5 * t);
          break;
        case 'reed': {
          const phase = p - .9 * exp(-40 * t) + .14 * sin(27 * t);
          s = (sin(phase) + .19 * sin(2 * phase) + .11 * sin(3 * phase) + .018 * noise)
            * (1 - exp(-26 * t)) * exp(-.55 * t);
          break;
        }
        case 'pad':
          s = (.62 * sin(p) + .25 * sin(1.003 * p) + .25 * sin(.995 * p) + .15 * sin(2.001 * p))
            * (1 - exp(-4 * t)) * exp(-.19 * t);
          break;
        case 'bass':
          s = (sin(p / 4 - .22 * exp(-60 * t)) + .39 * sin(p / 2) + .15 * sin(.75 * p))
            * attack * exp(-.92 * t);
          break;
        case 'kick':
          s = sin(tau * (51 * t - 1.9 * exp(-49 * t))) * exp(-11 * t) + .08 * noise * exp(-190 * t);
          break;
        case 'snare':
          last += .55 * (noise - last);
          s = .55 * sin(tau * (173 * t - .43 * exp(-67 * t))) * exp(-35 * t) + 1.2 * last * exp(-17 * t);
          break;
        case 'hat':
          s = (noise - last) * exp(-39 * t);
          last = noise;
          break;
      }
      samples[i] = s * Math.min(1, (samples.length - i) / 550);
    }
    return samples;
  }

  // Bounce the arrangement once. Background tabs then keep perfect time
  // without a JS scheduler or a constantly growing queue of audio nodes.
  async function arrange(id, ctx, bank) {
    const song = scores[id];
    const beat = 60 / song.bpm;
    const length = Math.round(128 * beat * rate);
    const buffer = ctx.createBuffer(2, length, rate);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    const random = randomStream(id + 41);

    function hit(name, note, time, beats, volume, pan = 4) {
      const data = bank[name] ||= instrument(name);
      const speed = 2 ** ((note - (name === 'bass' ? 36 : 60)) / 12);
      const gain = volume * (.92 + .16 * random());
      const a = gain * cos(pan * Math.PI / 16), b = gain * sin(pan * Math.PI / 16);
      const sustain = beat * beats * rate;
      const release = rate * (name === 'pad' ? .6 : name === 'bass' ? .06 : .16);
      const end = Math.min(sustain + release, (data.length - 1) / speed);
      // Linear interpolation for each pitch. Carry releases across the seam.
      let index = Math.round(beat * time * rate) % length;
      for (let i = 0; i < end; i++) {
        const p = i * speed, j = p | 0;
        let sample = data[j] + (data[j + 1] - data[j]) * (p - j);
        if (i > sustain) sample *= 1 - (i - sustain) / release;
        left[index] += a * sample;
        right[index] += b * sample;
        if (++index === length) index = 0;
      }
    }

    const celestial = id === 6, dreamy = id === 3 || celestial, gentle = dreamy || id === 4;
    for (let bar = 0; bar < 32; bar++) {
      if (bar % 8 === 0) await new Promise(resolve => setTimeout(resolve, 0));
      const phrase = bar % 8;
      const section = Math.floor(bar / 8);
      const stripped = section === 2 && phrase < 4;
      const [bass, ...chord] = song.chords[phrase];
      const at = step => bar * 4 + step / 2 + (step % 2 ? song.swing : 0);
      const keyVolume = dreamy ? .1 : .126;
      const strokes = dreamy ? [0] : id === 2 ? [0, 3, 5] : [0, phrase % 2 ? 5 : 3];
      chord.forEach((note, i) => {
        strokes.forEach((step, j) => {
          const spread = i * (id === 2 ? .06 : .023);
          hit(song.keys, note, at(step) + spread, dreamy ? 3.6 : j ? 1.04 : 1.55,
            keyVolume * (j ? .66 : 1), 1 + i * 2);
        });
        if (!dreamy && (i === 1 || i === 3)) hit('pad', note, at(0), 3.6, .055, i * 2);
      });

      if (celestial) hit('pad', bass, at(0), 3.7, .18);
      else hit('bass', bass, at(0), stripped || dreamy ? 3.2 : 1.45, .275);
      if (!stripped && !dreamy) {
        hit('bass', bass + (phrase % 2 ? 12 : 0), at(id === 5 ? 3 : 4), 1, .22);
        if (phrase % 2 || id === 5) hit('bass', chord[1] - 12, at(7), .37, .17);
      }

      if (!stripped && !celestial) {
        const pulse = gentle ? .68 : 1;
        const kicks = dreamy ? [0] : id === 5 ? [0, 3, 4, 6] : phrase % 2 ? [0, 4, 7] : [0, 3];
        kicks.forEach((step, j) => hit('kick', 60, at(step), .82, pulse * (j ? .39 : .51)));
        for (const step of dreamy ? [4] : [2, 6]) {
          hit('snare', 58 + id, at(step) + .023, .5, pulse * .25, 5);
        }
        for (let step = 0; step < 8; step++) {
          if (gentle && !(step % 2)) continue;
          hit('hat', 57 + random() * 5, at(step) + .012, .25, pulse * (step % 2 ? .071 : .034), 2);
        }
        if (!gentle && phrase === 7) hit('snare', 55, at(7), .3, .103, 3);
      }

      const theme = song.themes[section % 2].split(' ');
      const line = theme[phrase] + (theme[phrase + 1] || '');
      for (let step = 0; step < 8; step++) {
        const degree = parseInt(line[step], 13) - 1;
        if (!Number.isInteger(degree)) continue;
        const note = song.key + song.scale[degree];
        let duration = 1;
        while (line[step + duration] === '-') duration++;
        const sustain = Math.max(.24, duration / 2 - .11);
        const voice = stripped ? 'vibes' : song.lead;
        const gain = voice === 'reed' ? .149 : .2;
        hit(voice, note, at(step) + .013, sustain, gain, 4);
        hit(voice, note, at(step) + .76, sustain, gain * (dreamy ? .36 : .175), 1);
        hit(voice, note, at(step) + 1.51, sustain, gain * (dreamy ? .17 : .075), 7);
        if (section === 3 && duration > 1) {
          hit('vibes', note + 12, at(step) + .04, sustain, .048, 6);
        }
      }
      if (celestial) {
        const ripple = phrase % 2 ? [2, 1, 0, 1, 2, 3, 1] : [0, 1, 2, 3, 2, 1, 0];
        ripple.forEach((i, j) => {
          if (stripped && j % 2) return;
          hit('vibes', chord[i] + 12, at(j < 4 ? j : j + 1), 1, .074, 1 + j);
        });
      } else if (section % 2 || stripped) {
        const notes = [0, 2, 3, 1];
        notes.forEach((i, j) => hit('pluck', chord[i] + 12, at(1 + 2 * j), .65, .054, 2 + j));
      }
    }
    return buffer;
  }

  const ambience = { waves: 19, rain: 11, wind: 23, birds: 29, train: 13, cafe: 17 };

  // Filtered noise beds plus localized transients. Unequal loop lengths keep
  // the soundscape moving independently from the four musical phrases.
  function field(ctx, name) {
    const seconds = ambience[name], hz = 16000;
    const buffer = ctx.createBuffer(2, hz * seconds, hz);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    const random = randomStream(seconds * 341);
    for (const data of name === 'birds' ? [] : [left, right]) {
      let low = 0, bass = 0, deep = 0;
      for (let i = 0; i < data.length; i++) {
        const white = 2 * random() - 1;
        low += .19 * (white - low);
        bass += .038 * (white - bass);
        deep += .011 * (bass - deep);
        const phase = tau * i / data.length;
        const swell = .62 + .35 * sin(phase * 3 + 1.2 * sin(phase) + (data === right ? .5 : 0));
        if (name === 'waves') data[i] = (.49 * low + .082 * white + .48 * bass) * swell + .4 * deep;
        if (name === 'rain') data[i] = (.106 * white + .22 * low) * (.88 + .19 * swell);
        if (name === 'wind') data[i] = (.91 * bass + .82 * deep + .082 * low) * swell;
        if (name === 'train') data[i] = .79 * deep + .51 * bass + .018 * white + .022 * sin(phase * 1248);
        if (name === 'cafe') data[i] = (.23 * low + .23 * bass) * (.7 + .33 * swell);
      }
    }
    function event(time, duration, gain, pan, wave) {
      const first = Math.floor(hz * time);
      for (let i = 0; i < hz * duration; i++) {
        const t = i / hz, index = (first + i) % left.length;
        const sample = gain * wave(t) * Math.min(1, t * 600, (duration - t) * 130);
        left[index] += sample * (1 - pan);
        right[index] += sample * pan;
      }
    }
    if (name === 'rain') {
      for (let i = 0; i < 580; i++) {
        const pitch = 450 + 2800 * random();
        event(random() * seconds, .08, .08 + .17 * random(), random(),
          t => exp(-84 * t) * sin(tau * pitch * (t + 3 * t * t)));
      }
    }
    if (name === 'train') {
      for (let i = 0; i < 17; i++) {
        const time = i * seconds / 17;
        const pan = .2 + .6 * random();
        for (const offset of [0, .143]) {
          event(time + offset, .18, offset ? .28 : .42, pan, t =>
            (.86 * sin(492 * t) + sin(1451 * t) + .94 * (random() - .5)) * exp(-34 * t));
        }
      }
    }
    if (name === 'birds') {
      for (let i = 0; i < 13; i++) {
        const time = i * 2.2 + .95 * random(), pan = .08 + .84 * random(), pitch = 1650 + 900 * random();
        const chirps = 2 + Math.floor(random() * 3);
        for (let n = 0; n < chirps; n++) {
          const length = .1 + .14 * random(), slope = 970 * random() - 410;
          event(time + n * .26, length, .085 + .085 * random(), pan, t =>
            sin(tau * t * (pitch + slope * t / length) + 1.8 * sin(78 * t)) * sin(Math.PI * t / length));
        }
      }
    }
    if (name === 'cafe') {
      for (let i = 0; i < 110; i++) {
        const pitch = 107 + random() * 137, length = .23 + random() * .64;
        event(random() * seconds, length, .071, random(), t => {
          const phase = tau * pitch * t + 4 * sin(t * 19);
          return sin(phase * 2) * sin(Math.PI * t / length) * (.6 + .4 * sin(33 * t));
        });
      }
      for (let i = 0; i < 11; i++) {
        const pitch = 1270 + 780 * random();
        event(random() * seconds, .35, .15, random(), t =>
          (sin(tau * pitch * t) + .34 * sin(10.4 * pitch * t)) * exp(-28 * t));
      }
    }
    for (const channel of [left, right]) {
      for (let i = 0; i < 128; i++) {
        channel[i] *= i / 128;
        channel[channel.length - i - 1] *= i / 128;
      }
    }
    return buffer;
  }

  function fade(param, target, now, speed = .033) {
    param.cancelScheduledValues(now);
    param.setTargetAtTime(target, now, speed);
  }

  // E-flat pentatonic. Bake the echoes into each note so that a tap only
  // needs one short-lived source, even during a continuous glissando.
  const chimeNotes = [63, 65, 67, 70, 72, 75, 77, 79, 82, 84, 87];
  function chimeBuffer(ctx, note) {
    const delay = Math.round(rate * 30 / scores[6].bpm);
    const buffer = ctx.createBuffer(2, 2 * rate + 2 * delay, rate);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    const pitch = 440 * 2 ** ((note - 69) / 12);
    for (let i = 0; i < 2 * rate; i++) {
      const t = i / rate;
      const s = .166 * celesta(tau * pitch * t, t * 2) * Math.min(1, (2 - t) * 7);
      left[i] += s;
      right[i] += s;
      left[i + delay] += s * .26;
      right[i + delay] += s * .1;
      left[i + 2 * delay] += s * .045;
      right[i + 2 * delay] += s * .13;
    }
    return buffer;
  }

  class RadioAudio {
    constructor() {
      this.volume = .7;
      this.mix = {};
      this.fields = {};
      this.bank = {};
      this.chimeBank = {};
      this.voices = new Map();
      this.lastChime = -1;
      this.playing = false;
      this.revision = 0;
      this.queue = Promise.resolve();
    }

    init() {
      const Context = window.AudioContext || window.webkitAudioContext;
      const ctx = this.ctx = new Context();
      this.music = ctx.createGain();
      this.gate = ctx.createGain();
      this.master = ctx.createGain();
      this.meter = ctx.createAnalyser();
      this.meter.fftSize = 512;
      this.samples = new Uint8Array(this.meter.fftSize);
      this.gate.gain.value = 0;
      this.master.gain.value = this.volume;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.knee.value = 7;
      limiter.ratio.value = 6;
      limiter.attack.value = .003;
      limiter.release.value = .17;
      this.music.connect(this.gate).connect(limiter).connect(this.master).connect(this.meter).connect(ctx.destination);

      // Small stereo room with a dark, diffuse tail.
      const room = ctx.createConvolver(), wet = ctx.createGain();
      const impulse = ctx.createBuffer(2, ctx.sampleRate * 1.65, ctx.sampleRate);
      const random = randomStream(17);
      for (let side = 0; side < 2; side++) {
        const data = impulse.getChannelData(side);
        let low = 0;
        for (let i = 0; i < data.length; i++) {
          low += .3 * (random() * 2 - 1 - low);
          data[i] = low * exp(-6.5 * i / data.length) * 15 / Math.sqrt(data.length);
        }
      }
      room.normalize = false;
      room.buffer = impulse;
      wet.gain.value = .24;
      this.music.connect(room).connect(wet).connect(this.gate);
      const wow = ctx.createOscillator();
      wow.frequency.value = .29;
      this.wobble = ctx.createGain();
      this.wobble.gain.value = .0018;
      wow.connect(this.wobble);
      wow.start();
      this.setAmbience(this.mix);
    }

    async play(index = 0) {
      if (!scores[index]) throw new RangeError('Unknown station');
      if (!this.ctx) this.init();
      clearTimeout(this.sleep);
      const ctx = this.ctx, ticket = ++this.revision;
      const resume = ctx.resume();
      // Serialize bounces and skip obsolete requests when the dial spins.
      const pending = this.queue.then(() => {
        if (ticket === this.revision && index !== this.track?.index) return arrange(index, ctx, this.bank);
      });
      this.queue = pending.then(() => {}, () => {});
      const [, song] = await Promise.all([resume, pending]);
      if (ticket !== this.revision) return;
      const now = ctx.currentTime;
      if (song) {
        const previous = this.track;
        if (previous) {
          this.releaseChimes();
          fade(previous.level.gain, 0, now, .082);
          previous.source.stop(now + .55);
        }
        const source = ctx.createBufferSource(), level = ctx.createGain();
        source.buffer = song;
        source.loop = true;
        this.wobble.connect(source.playbackRate);
        source.onended = () => {
          this.wobble.disconnect(source.playbackRate);
          source.disconnect();
          level.disconnect();
        };
        source.connect(level).connect(this.music);
        level.gain.value = 0;
        fade(level.gain, 1, now, previous ? .085 : .012);
        source.start();
        this.track = { index, source, level };
      }
      fade(this.gate.gain, 1, now, .012);
      this.playing = true;
    }

    chime(x) {
      const ctx = this.ctx;
      if (!this.playing || !this.volume || ctx?.state !== 'running') return;
      const now = ctx.currentTime;
      if (now - this.lastChime < .06) return;
      this.lastChime = now;
      if (this.voices.size >= 7) {
        const [old, gain] = this.voices.entries().next().value;
        fade(gain.gain, 0, now, .007);
        old.stop(now + .045);
        this.voices.delete(old);
      }
      const note = chimeNotes[Math.round(clamp(x) * (chimeNotes.length - 1))];
      const source = ctx.createBufferSource(), level = ctx.createGain();
      source.buffer = this.chimeBank[note] ||= chimeBuffer(ctx, note);
      source.connect(level).connect(this.track.level);
      this.voices.set(source, level);
      source.onended = () => {
        source.disconnect();
        level.disconnect();
        this.voices.delete(source);
      };
      source.start();
    }

    releaseChimes() {
      const now = this.ctx.currentTime;
      for (const [voice, level] of this.voices) {
        fade(level.gain, 0, now, .015);
        voice.stop(now + .1);
      }
      this.voices.clear();
      this.lastChime = -1;
    }

    pause() {
      if (!this.ctx) return;
      this.playing = false;
      this.releaseChimes();
      ++this.revision;
      clearTimeout(this.sleep);
      fade(this.gate.gain, 0, this.ctx.currentTime, .02);
      this.sleep = setTimeout(() => this.ctx.suspend().catch(() => {}), 165);
    }

    setVolume(volume) {
      this.volume = clamp(volume);
      if (this.ctx) fade(this.master.gain, this.volume, this.ctx.currentTime, .014);
    }

    setAmbience(mix = {}) {
      this.mix = { ...mix };
      const ctx = this.ctx;
      if (!ctx) return;
      for (const name of Object.keys(ambience)) {
        const amount = clamp(this.mix[name]);
        if (amount && !this.fields[name]) {
          const source = ctx.createBufferSource(), level = ctx.createGain();
          source.buffer = field(ctx, name);
          source.loop = true;
          level.gain.value = 0;
          source.connect(level).connect(this.gate);
          source.start();
          this.fields[name] = level;
        }
        if (this.fields[name]) fade(this.fields[name].gain, amount, ctx.currentTime, .068);
      }
    }

    getLevel() {
      if (this.ctx?.state !== 'running') return 0;
      this.meter.getByteTimeDomainData(this.samples);
      let power = 0;
      for (const value of this.samples) power += ((value - 128) / 128) ** 2;
      return clamp(4.8 * Math.sqrt(power / this.samples.length));
    }
  }

  window.RadioAudio = RadioAudio;
})();
