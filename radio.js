(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const picture = (id, small = false) => './assets/' + id + (small ? '-small' : '') + '.webp';
  const stations = [
    { id: 'coast', title: '夕暮れの海辺', genre: 'Lo-fi Beats', sky: '#5b64b8', mix: { waves: 34 } },
    { id: 'rain', title: '雨のネオン街', genre: 'Jazzhop', sky: '#141a41', mix: { rain: 44, cafe: 12 } },
    { id: 'valley', title: '緑のローカル線', genre: 'Acoustic Chill', sky: '#529eb0', mix: { birds: 35, train: 16 } },
    { id: 'stars', title: '星降る湖', genre: 'Ambient', sky: '#0b1446', mix: { wind: 18 } },
    { id: 'snow', title: '雪あかりの里', genre: 'Dreamy Keys', sky: '#7768a2', mix: { wind: 22, cafe: 8 } },
    { id: 'island', title: '真夏の灯台', genre: 'Chill Pop', sky: '#174cb3', mix: { waves: 43, birds: 15 } },
    { id: 'whale', title: '星くじらの夜', genre: 'Music Box', sky: '#111545', mix: { waves: 18 } }
  ];
  const layers = { waves: '波音', rain: '雨音', wind: '風', birds: '鳥の声', train: '電車', cafe: 'カフェ' };
  const paths = {
    sliders: 'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8 M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M13 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    timer: 'M20.4 14a8.4 8.4 0 1 1-16.8 0 8.4 8.4 0 1 1 16.8 0ZM12 14l3.3-3.4M10 2h4m-2 0v3M18 8l2-2',
    expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    shrink: 'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
    previous: 'M5 4a1.5 1.5 0 0 0-1.5 1.5v13a1.5 1.5 0 0 0 3 0v-13A1.5 1.5 0 0 0 5 4ZM18.2 4.4a1.45 1.45 0 0 1 2.3 1.2v12.8a1.45 1.45 0 0 1-2.3 1.2L8 13.25a1.45 1.45 0 0 1 0-2.5Z',
    play: 'M5 4a1.75 1.75 0 0 1 2.65-1.5l13 8a1.76 1.76 0 0 1 0 3l-13 8A1.75 1.75 0 0 1 5 20Z',
    pause: 'M5 4q0-1 1-1h3q1 0 1 1v16q0 1-1 1H6q-1 0-1-1Zm9 0q0-1 1-1h3q1 0 1 1v16q0 1-1 1h-3q-1 0-1-1Z',
    volume: 'M2 9h4l5-4v14l-5-4H2zM15.2 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13',
    mute: 'M2 9h4l5-4v14l-5-4H2zM16 9.5l5 5m0-5-5 5',
    share: 'M12 15V2m-4.5 4.5L12 2l4.5 4.5M7 10H5a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 5 21h14a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 19 10h-2',
    copy: 'M5 15H4q-2 0-2-2V4q0-2 2-2h9q2 0 2 2v1M11 9h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2Z',
    close: 'M6 6l12 12M6 18 18 6',
    waves: 'M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0',
    rain: 'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11.4 1 4 4 0 0 1 1 7M9 13l-2 5m6-3-2 6m6-8-2 5',
    wind: 'M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3',
    birds: 'M4 11c4 0 5.5 1 7 3 1.5-5 4-8 10-8M3 17c2 0 3 .6 4 2 .5-1 1.5-2 3-2',
    train: 'M5 6q0-3 3-3h8q3 0 3 3v9q0 3-3 3H8q-3 0-3-3ZM5 11h14M12 4v7M8 18l-3 3m11-3 3 3M9 14.5h.1m5.9 0h.1',
    cafe: 'M3 8h14v7q0 5-5 5H8q-5 0-5-5Zm14 1h2a3 3 0 1 1 0 6h-2M6 3v2m4-2v2m4-2v2'
  };
  function icon(name) {
    const filled = ['previous', 'next', 'play', 'pause'].includes(name);
    return `<svg aria-hidden="true" class="icon ${name}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="${filled ? 'none' : 'currentColor'}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path ${name === 'next' ? 'transform="translate(24 0) scale(-1 1)"' : ''} d="${paths[name] || paths.previous}"/></svg>`;
  }
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const audio = new RadioAudio();
  const view = new Scenery($('weather'));
  const constellation = new Constellation($('constellation'));
  const sky = $('sky-keys');
  const secret = stations.findIndex(s => s.id === 'whale');
  let unlocked = preference('secret') === true;
  let pets = 0, petTimeout, hintTimeout;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0, playing = false, revision = 0;
  let toastTimeout, muted = false;
  function notify(message) {
    clearTimeout(toastTimeout);
    $('toast').textContent = message;
    $('toast').classList.add('show');
    toastTimeout = setTimeout(() => $('toast').classList.remove('show'), 2450);
  }
  function preference(name, value) {
    try {
      const key = 'nagi.fm.' + name;
      if (value === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* Private browsing and local-file storage are optional. */ }
  }
  const level = n => Math.min(100, Math.max(0, Math.round(Number(n) || 0)));
  const mixes = stations.map(s => {
    const mix = preference(s.id) || s.mix;
    return Object.fromEntries(Object.keys(layers).map(k => [k, level(mix[k])]));
  });
  let volume = level(preference('volume') ?? 70);
  let lastVolume = volume || 70;
  const panelButtons = { mixer: $('ambient'), sleeper: $('timer') };
  let panel;
  function closePanel(refocus = true) {
    if (!panel) return;
    $(panel).hidden = true;
    const button = panelButtons[panel];
    button.setAttribute('aria-expanded', 'false');
    panel = null;
    if (refocus) button.focus({ preventScroll: true });
  }
  for (const [id, button] of Object.entries(panelButtons)) {
    button.onclick = () => {
      const wasOpen = panel === id;
      closePanel(false);
      if (wasOpen) return;
      panel = id;
      $(id).hidden = false;
      button.setAttribute('aria-expanded', 'true');
      $(id).querySelector('[data-close]').focus({ preventScroll: true });
    };
    $(id).querySelector('[data-close]').onclick = () => closePanel();
  }
  document.addEventListener('pointerdown', e => {
    if (panel && !$(panel).contains(e.target) && !panelButtons[panel].contains(e.target)) closePanel(false);
  });
  document.addEventListener('focusin', e => {
    if (panel && !$(panel).contains(e.target) && !panelButtons[panel].contains(e.target)) closePanel(false);
  });

  // Volume and station-specific sound layers.
  const sliders = {};
  for (const [key, text] of Object.entries({ volume: '音量', ...layers })) {
    const row = document.createElement('label');
    if (key === 'volume') row.className = 'mobile-volume';
    row.innerHTML = icon(key) + `<span>${text}</span><input type="range" min="0" max="100" aria-label="${text}"><output aria-hidden="true"></output>`;
    const input = sliders[key] = row.querySelector('input');
    input.oninput = () => {
      if (key === 'volume') return setVolume(input.value);
      mixes[selected][key] = level(input.value);
      applyMix(true);
    };
    $('sounds').append(row);
  }
  function paintSlider(slider, value) {
    slider.value = value;
    slider.style.setProperty('--value', value + '%');
    slider.setAttribute('aria-valuetext', value + '%');
    slider.toggleAttribute('data-off', !value);
    if (slider.nextElementSibling) slider.nextElementSibling.value = value + '%';
  }
  function applyMix(save) {
    const values = {};
    for (const key of Object.keys(layers)) {
      const amount = mixes[selected][key] || 0;
      values[key] = amount / 100;
      paintSlider(sliders[key], amount);
    }
    audio.setAmbience(values);
    if (save) {
      preference(stations[selected].id, mixes[selected]);
      // An edited share link must not undo the listener's changes on reload.
      if (location.hash.includes('/')) setChannelURL();
    }
  }
  $('reset').onclick = () => { mixes[selected] = { ...stations[selected].mix }; applyMix(true); };
  $('quiet').onclick = () => { mixes[selected] = {}; applyMix(true); };
  function setVolume(n) {
    volume = level(n);
    if (volume) lastVolume = volume;
    muted = !volume;
    paintSlider($('volume'), volume);
    paintSlider(sliders.volume, volume);
    $('mute').innerHTML = icon(muted ? 'mute' : 'volume');
    const label = muted ? 'ミュートを解除' : 'ミュート';
    $('mute').setAttribute('aria-label', label);
    $('mute').title = label + ' (M)';
    audio.setVolume(volume / 100);
    preference('volume', lastVolume);
  }
  $('mute').onclick = () => setVolume(muted ? lastVolume : 0);
  $('volume').oninput = e => setVolume(e.target.value);
  setVolume(volume);

  // Each channel is a continuous radio loop. No sound is started on page load.
  function showPlayback() {
    $('play').innerHTML = icon(playing ? 'pause' : 'play');
    const label = playing ? '一時停止' : '再生';
    $('play').setAttribute('aria-label', label);
    $('play').title = label + ' (スペース)';
    document.body.classList.toggle('playing', playing);
    view.setPlaying(playing);
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
  }
  async function play() {
    const request = ++revision;
    playing = true;
    showPlayback();
    try { await audio.play(selected); }
    catch {
      if (request !== revision) return;
      pause();
      notify('音声を再生できません。ブラウザの音声設定をご確認ください。');
    }
  }
  function pause() {
    ++revision;
    playing = false;
    audio.pause();
    showPlayback();
  }
  $('play').onclick = () => playing ? pause() : play();
  $('prev').onclick = () => tune(selected - 1, true);
  $('next').onclick = () => tune(selected + 1, true);

  const tiles = stations.map((s, index) => {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.hidden = index === secret && !unlocked;
    tile.innerHTML = `<img alt="" draggable="false"><span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>${s.title}`;
    tile.querySelector('img').src = picture(s.id, true);
    tile.onclick = () => tune(index, true);
    $('channels').append(tile);
    return tile;
  });
  $('channels').classList.toggle('unlocked', unlocked);
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    tiles[secret].hidden = false;
    $('channels').classList.add('unlocked');
    preference('secret', true);
  }
  function revealTile() {
    const rail = $('channels'), tile = tiles[selected];
    const box = tile.getBoundingClientRect(), parent = rail.getBoundingClientRect();
    if (box.left < parent.left + 4 || box.right > parent.right - 4) {
      rail.scrollBy({ left: box.left + box.width / 2 - parent.left - parent.width / 2, behavior: reduce.matches ? 'instant' : 'smooth' });
    }
  }
  let currentPicture;
  function illustrate(s) {
    if (currentPicture?.dataset.scene === s.id) return;
    const old = currentPicture;
    const frame = currentPicture = document.createElement('div');
    frame.dataset.scene = s.id;
    const small = tiles[selected].querySelector('img').cloneNode();
    const image = new Image();
    image.alt = '';
    image.fetchPriority = 'high';
    image.src = picture(s.id);
    frame.append(small);
    $('pictures').append(frame);
    const reveal = () => {
      if (currentPicture === frame) {
        frame.classList.add('visible');
        document.documentElement.style.setProperty('--sky', s.sky);
        view.setScene(selected);
      }
      if (old) setTimeout(() => old.remove(), 750);
    };
    if (small.complete) requestAnimationFrame(reveal);
    else { small.onload = reveal; small.onerror = reveal; }
    image.decode().then(() => small.replaceWith(image)).catch(() => { /* retain the thumbnail */ });
  }
  function tune(index, start = false) {
    const count = unlocked ? stations.length : secret;
    const previous = selected;
    selected = (index + count) % count;
    if (previous !== selected) {
      pets = 0;
      clearTimeout(petTimeout);
      clearTimeout(hintTimeout);
      constellation.clear();
      $('cat').replaceChildren();
      $('cat').setAttribute('aria-label', '黒猫をなでる');
      $('sky-hint').hidden = true;
      document.body.classList.toggle('whale', selected === secret);
      sky.hidden = selected !== secret;
      if (selected === secret) {
        $('sky-hint').hidden = false;
        hintTimeout = setTimeout(() => { $('sky-hint').hidden = true; }, 5500);
      }
    }
    const s = stations[selected];
    $('station').textContent = s.title;
    $('genre').textContent = s.genre;
    $('number').textContent = 'CH.' + String(selected + 1).padStart(2, '0');
    tiles.forEach((item, i) => {
      if (i === selected) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    revealTile();
    illustrate(s);
    applyMix(false);
    document.title = s.title + ' — NAGI FM';
    if ('mediaSession' in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: s.title, artist: 'NAGI FM', album: s.genre,
        artwork: [{ src: picture(s.id, true), type: 'image/webp' }]
      });
    }
    if (start) setChannelURL();
    if (start || playing) play();
  }
  function setChannelURL() {
    const hash = '#' + stations[selected].id;
    if (hash === location.hash) return;
    try { history.replaceState(null, '', hash); } catch { /* Some file viewers block changes to the URL. */ }
  }
  function openFromURL() {
    const [id, settings] = location.hash.slice(1).split('/');
    const index = Math.max(0, stations.findIndex(station => station.id === id));
    if (index === secret) unlock();
    if (settings && /^\d{1,3}(-\d{1,3}){5}$/.test(settings)) {
      const levels = settings.split('-');
      mixes[index] = Object.fromEntries(Object.keys(layers).map((key, i) => [key, level(levels[i])]));
    }
    tune(index);
  }
  window.addEventListener('hashchange', openFromURL);
  window.addEventListener('resize', revealTile);
  openFromURL();
  if ('mediaSession' in navigator) {
    const actions = { play, pause, previoustrack: $('prev').onclick, nexttrack: $('next').onclick };
    for (const [name, action] of Object.entries(actions)) {
      try { navigator.mediaSession.setActionHandler(name, action); } catch { /* Optional OS controls. */ }
    }
  }

  // Sleep timer follows wall time, including when the display is asleep.
  let deadline = 0, ticker;
  const choices = [...document.querySelectorAll('[data-min]')];
  function tick() {
    if (!deadline) return;
    const seconds = Math.ceil((deadline - Date.now()) / 1000);
    if (seconds <= 0) {
      clearTimer();
      pause();
      notify('タイマーで再生を停止しました');
      return;
    }
    const stamp = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
    $('time-label').textContent = stamp;
    $('timer-message').textContent = '再生停止まで あと ' + stamp;
    $('timer').setAttribute('aria-label', 'タイマー 残り' + stamp);
  }
  function clearTimer() {
    clearInterval(ticker);
    deadline = 0;
    $('timer').classList.remove('active');
    $('stop-timer').hidden = true;
    $('timer-message').textContent = '指定した時間が経つと再生を停止します。';
    $('timer').setAttribute('aria-label', 'タイマー');
    $('time-label').textContent = 'タイマー';
    choices.forEach(btn => btn.removeAttribute('aria-pressed'));
  }
  function startTimer(minutes) {
    clearTimer();
    deadline = Date.now() + minutes * 60_000;
    choices.forEach(btn => btn.setAttribute('aria-pressed', Number(btn.dataset.min) === minutes));
    $('timer').classList.add('active');
    $('stop-timer').hidden = false;
    tick();
    ticker = setInterval(tick, 500);
    closePanel();
    if (!playing) play();
    notify(minutes + '分後に再生を停止します');
  }
  choices.forEach(btn => btn.onclick = () => startTimer(Number(btn.dataset.min)));
  $('custom').onsubmit = e => {
    e.preventDefault();
    startTimer($('custom').elements[0].valueAsNumber);
    $('custom').reset();
  };
  $('stop-timer').onclick = () => { clearTimer(); closePanel(); notify('タイマーを解除しました'); };
  document.addEventListener('visibilitychange', tick);

  // Share a channel and its mix via the URL fragment, without uploading any data.
  const sharing = $('sharing');
  $('share').onclick = () => {
    const station = stations[selected];
    const url = new URL(location.href);
    url.search = '';
    const mix = Object.keys(layers).map(k => mixes[selected][k] || 0);
    url.hash = station.id + '/' + mix.join('-');
    $('link').value = url.href;
    $('native').hidden = !navigator.share || location.protocol === 'file:';
    sharing.querySelector('img').src = picture(station.id, true);
    sharing.querySelector('strong').textContent = station.title;
    $('copy').lastElementChild.textContent = 'リンクをコピー';
    if (location.protocol === 'file:') {
      $('share-note').textContent = 'ローカル版では、同じ端末で開けるリンクが作られます。';
    }
    sharing.showModal();
  };
  sharing.querySelector('[data-close]').onclick = () => sharing.close();
  sharing.onclick = e => {
    if (e.target !== sharing) return;
    const r = sharing.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sharing.close();
  };
  $('link').onclick = () => $('link').select();
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('link').value);
    } catch {
      $('link').focus();
      $('link').select();
      if (!document.execCommand('copy')) {
        $('copy').lastElementChild.textContent = '上のリンクを選択してコピーしてください';
        return;
      }
    }
    $('copy').lastElementChild.textContent = 'コピーしました';
  };
  $('native').onclick = async () => {
    try { await navigator.share({ title: document.title, url: $('link').value }); }
    catch (err) { if (err.name !== 'AbortError') $('native').hidden = true; }
  };

  // Keep a distraction-free mode available on browsers without fullscreen.
  let immersive = false, idleTimeout;
  function showExit() {
    clearTimeout(idleTimeout);
    document.body.classList.remove('idle');
    if (immersive) idleTimeout = setTimeout(() => document.body.classList.add('idle'), 2800);
  }
  function setSceneMode(on) {
    closePanel(false);
    immersive = on;
    document.body.classList.toggle('immersive', on);
    document.querySelector('.top').inert = on;
    document.querySelector('.deck').inert = on;
    $('restore').hidden = !on;
    showExit();
    if (on) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      $('restore').focus({ preventScroll: true });
    } else {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      $('expand').focus({ preventScroll: true });
    }
  }
  $('expand').onclick = () => setSceneMode(true);
  $('restore').onclick = () => setSceneMode(false);
  document.addEventListener('fullscreenchange', () => {
    if (immersive && !document.fullscreenElement) setSceneMode(false);
  });
  for (const event of ['pointermove', 'pointerdown', 'keydown']) {
    document.addEventListener(event, () => { if (immersive) showExit(); });
  }
  // Affection opens the seventh station. The pips also hint at the next tap.
  function visitWhale() {
    tune(secret, true);
    constellation.launch($('cat'));
    const ticket = revision;
    [0, .2, .4, .7, .9].forEach((pitch, i) => {
      setTimeout(() => {
        if (ticket === revision && selected === secret && playing) audio.chime(pitch);
      }, 545 + i * 160);
    });
  }
  $('cat').onclick = () => {
    clearTimeout(petTimeout);
    if (selected === secret) {
      visitWhale();
      return;
    }
    pets++;
    const hearts = document.createElement('span');
    hearts.className = 'purr';
    hearts.setAttribute('aria-hidden', 'true');
    hearts.innerHTML = [1, 2, 3].map(i =>
      `<svg viewBox="0 0 11 10" shape-rendering="crispEdges" class="${i <= pets ? 'full' : ''}"><path d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1z"/><path fill="#ffe8bf" d="M1 2h1V1h2v1H2v2H1z"/></svg>`
    ).join('');
    if (pets === 3) {
      unlock();
      visitWhale();
    }
    $('cat').replaceChildren(hearts);
    $('cat').setAttribute('aria-label', selected === secret ? '黒猫と星を奏でる' : '黒猫をなでる（ハート ' + pets + '/3）');
    petTimeout = setTimeout(() => {
      pets = 0;
      hearts.remove();
      if (selected !== secret) $('cat').setAttribute('aria-label', '黒猫をなでる');
    }, selected === secret ? 1100 : 4800);
  };

  // Horizontal position chooses the pitch. Dragging across the sky plays a scale.
  let lastKey, lastTouch = 0;
  async function playStar(x, y) {
    if (selected !== secret) return;
    $('sky-hint').hidden = true;
    const pitch = Math.min(1, Math.max(0, x));
    constellation.add(pitch, y);
    if (!playing) await play();
    if (selected === secret && playing) audio.chime(pitch);
  }
  function traceSky(e) {
    const bounds = $('constellation').getBoundingClientRect();
    const x = (e.clientX - bounds.left) / bounds.width;
    const key = Math.round(x * 10);
    if (e.type === 'pointermove' && (key === lastKey || e.timeStamp - lastTouch < 74)) return;
    lastTouch = e.timeStamp;
    lastKey = key;
    playStar(x, (e.clientY - bounds.top) / bounds.height);
  }
  sky.onpointerdown = e => {
    if (e.button !== 0) return;
    sky.setPointerCapture(e.pointerId);
    traceSky(e);
  };
  sky.onpointermove = e => {
    if (sky.hasPointerCapture(e.pointerId)) traceSky(e);
  };
  sky.onclick = e => { if (e.detail === 0) playStar(.5, .28); };
  let pointerFocus = false;
  document.addEventListener('pointerdown', () => { pointerFocus = true; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') pointerFocus = false;
    if (e.ctrlKey || e.altKey || e.metaKey || sharing.open) return;
    if (e.key === 'Escape') {
      if (panel) closePanel();
      else if (immersive) setSceneMode(false);
      return;
    }
    if (e.target.tagName === 'INPUT') return;
    if (selected === secret && /^[0-9]$/.test(e.key) && !e.repeat) {
      const key = Number(e.key) || 10;
      playStar((key - .5) / 10, .31 - .09 * Math.sin(key * 1.4));
      return;
    }
    if (e.code === 'Space' && (!e.target.closest('button') || immersive || (pointerFocus && !panel))) {
      e.preventDefault();
      if (!e.repeat) $('play').click();
    }
    if (e.repeat) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      tune(selected + (e.key === 'ArrowRight' ? 1 : -1), true);
    } else if (e.code === 'KeyM') $('mute').click();
    else if (e.code === 'KeyF') setSceneMode(!immersive);
  });
})();
