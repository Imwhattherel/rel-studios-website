/* Effects for the home page. Everything here is optional: the page works without it. */
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;
  const inView = (el, fn) => new IntersectionObserver(e => fn(e[e.length - 1].isIntersecting)).observe(el);
  // Size a canvas for sharp screens
  const fit = (c, w, h) => {
    const d = Math.min(devicePixelRatio || 1, 2);
    c.width = Math.round(w * d); c.height = Math.round(h * d);
    const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    return x;
  };

  /* ---- Topping drawings, shared by the pizza and the loose toppings ---- */
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * clamp(t, 0, 1))).join()})`;
  const draw = {
    pepperoni(x, r, heat = 0) {
      x.fillStyle = mix([150, 32, 28], [70, 22, 16], heat); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
      x.fillStyle = mix([196, 58, 44], [104, 34, 22], heat); x.beginPath(); x.arc(0, 0, r * .84, 0, TAU); x.fill();
      x.fillStyle = mix([232, 140, 112], [130, 62, 40], heat);
      for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * .7 * Math.sqrt((i + .5) / 9); x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, r * .075, 0, TAU); x.fill(); }
    },
    pepper(x, r, heat = 0) {
      x.strokeStyle = mix([56, 142, 52], [60, 70, 28], heat); x.lineWidth = r * .3; x.beginPath();
      for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, d = r * (.8 + .12 * Math.cos(a * 4)); x.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
      x.closePath(); x.stroke();
      x.strokeStyle = mix([150, 205, 110], [110, 104, 50], heat); x.lineWidth = r * .07; x.stroke();
    },
    olive(x, r, heat = 0) {
      x.strokeStyle = mix([38, 32, 44], [18, 14, 16], heat); x.lineWidth = r * .5; x.beginPath(); x.arc(0, 0, r * .62, 0, TAU); x.stroke();
      x.strokeStyle = '#ffffff44'; x.lineWidth = r * .09; x.beginPath(); x.arc(0, 0, r * .72, 3.6, 5); x.stroke();
    }
  };

  /* ---- Hero: the photo and logo drift apart as you move and scroll ---- */
  const shots = document.querySelectorAll('.photo > img'), shot = shots[0], logo = document.querySelector('.pitch > img');
  if (!calm && shot && logo) {
    let px = 0, py = 0, cx = 0, cy = 0, busy = false;
    document.querySelector('.photo').style.overflow = 'hidden';
    const step = () => {
      cx += (px - cx) * .08; cy += (py - cy) * .08;
      const s = clamp(scrollY, 0, innerHeight);
      shots.forEach(i => { i.style.transform = `translate3d(${cx * -16}px,${cy * -9 + s * .16}px,0) scale(1.07)`; });
      logo.style.transform = `translate3d(${cx * 12}px,${cy * 7 - s * .05}px,0)`;
      busy = Math.abs(px - cx) + Math.abs(py - cy) > .002;
      if (busy) requestAnimationFrame(step);
    };
    const wake = () => { if (!busy) { busy = true; requestAnimationFrame(step); } };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || scrollY > innerHeight) return; px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
    addEventListener('scroll', () => { if (scrollY < innerHeight * 1.2) wake(); }, { passive: true });
    step();
  }

  /* ---- Day and night: follows the visitor's clock until they pick one ---- */
  const hero = document.querySelector('.hero'), sky = document.getElementById('sky'), night = document.getElementById('night');
  if (sky) {
    const set = dark => {
      if (dark && !night.getAttribute('src')) night.src = 'storefront-night.webp';
      hero.classList.toggle('dark', dark); sky.setAttribute('aria-pressed', dark); sky.lastElementChild.textContent = dark ? 'Day' : 'Night';
      sky.setAttribute('aria-label', dark ? 'Switch to day' : 'Switch to night');
    };
    let saved = null; try { saved = localStorage.getItem('rel-sky'); } catch {}
    const hour = new Date().getHours();
    set(saved ? saved === 'night' : hour >= 19 || hour < 6);
    sky.addEventListener('click', () => { const d = !hero.classList.contains('dark'); set(d); try { localStorage.setItem('rel-sky', d ? 'night' : 'day'); } catch {} });
  }

  /* ---- Trailer: loads only when someone presses play ---- */
  const play = document.getElementById('play');
  if (play) play.addEventListener('click', async () => {
    const box = document.getElementById('screen'), src = (typeof LINKS === 'object' && LINKS.trailer || '').trim();
    const fail = () => { box.innerHTML = '<p>The trailer can’t play here. <a href="' + LINKS.steam + '">Watch it on Steam</a></p>'; };
    const yt = src.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    if (yt) { box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1" title="Pizzeria Simulator trailer" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`; return; }
    const v = document.createElement('video'); v.controls = v.playsInline = true; v.setAttribute('aria-label', 'Pizzeria Simulator trailer');
    box.replaceChildren(v); v.focus();
    try {
      if (!src) throw 0;
      if (/\.m3u8/.test(src)) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.7.5/dist/hls.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }).catch(() => {});
      if (/\.m3u8/.test(src) && window.Hls && Hls.isSupported()) {
        const h = new Hls({ startLevel: -1 }); h.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) { h.destroy(); fail(); } });
        h.loadSource(src); h.attachMedia(v); h.on(Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}));
      } else { v.onerror = fail; v.src = src; v.play().catch(() => {}); }
    } catch { fail(); }
  });

  /* ---- Order ticket: scenes push in slowly, then the ticket gets stamped ---- */
  const order = document.getElementById('order');
  if (order) {
    const stamp = document.createElement('b');
    stamp.className = 'stamp'; stamp.textContent = 'Served'; stamp.setAttribute('aria-hidden', 'true');
    order.querySelector('.ticket').append(stamp);
    const scenes = [...order.querySelectorAll('.scene')];
    const move = () => {
      const room = order.offsetHeight - innerHeight;
      if (room < innerHeight) return;
      const p = clamp(-order.getBoundingClientRect().top / room, 0, 1);
      if (!calm) scenes.forEach((s, i) => { s.style.transform = `scale(${1.02 + clamp(p * 6 - i + .3, 0, 1.6) * .07})`; });
      order.classList.toggle('served', p > .94);
    };
    addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
  }

  /* ---- Make a pizza ---- */
  const cv = document.getElementById('pizza');
  if (cv) {
    const S = 600, C = S / 2, R = 236, IN = 204; // drawing units, pizza radius, sauce radius
    const say = document.getElementById('say'), go = document.getElementById('go'), want = document.getElementById('want');
    const bench = document.getElementById('tools'), tools = [...bench.children], meter = document.getElementById('meter'), needle = meter.firstElementChild;
    const layer = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
    const sauce = layer(), shreds = layer(), melt = layer(), whole = layer();
    const spots = Array.from({ length: 46 }, () => { const a = rand(0, TAU), d = Math.sqrt(Math.random()) * IN * .95; return [C + Math.cos(a) * d, C + Math.sin(a) * d, rand(4, 15)]; });
    const ORDERS = [{ pepperoni: 8 }, { pepperoni: 6, olive: 6 }, { pepper: 6, olive: 5 }, { pepperoni: 5, pepper: 5 }, { pepperoni: 12 }];
    const NAMES = { pepperoni: 'pepperoni', pepper: 'green pepper', olive: 'olives' };
    let x, tool, stage, heat, gap, cut, top, cover, steam, need, number = 1, raf = 0, last = 0, seen = false, tip = 0;

    const size = () => { const w = cv.clientWidth; if (w) { x = fit(cv, w, w); x.scale(w / S, w / S); paint(); } };
    const cells = k => cover[k].size / 112; // share of the pizza covered
    const pick = t => { tool = t; tools.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); };
    const reset = () => {
      [sauce, shreds, melt].forEach(c => c.getContext('2d').clearRect(0, 0, S, S));
      stage = 'make'; heat = gap = cut = 0; top = []; steam = []; cover = { sauce: new Set(), cheese: new Set() };
      need = ORDERS[number % ORDERS.length]; number++;
      want.textContent = `Order #${String(number).padStart(4, '0')}: sauce, cheese, ` + Object.entries(need).map(([k, n]) => `${n} ${NAMES[k]}`).join(', ');
      say.textContent = 'Rub the dough to spread sauce.'; go.textContent = 'Put it in the oven'; go.disabled = false;
      meter.hidden = true; bench.hidden = false; cv.style.touchAction = 'none';
      pick('sauce'); paint();
    };

    const blob = (c, px, py, r, color, soft) => {
      const g = c.getContext('2d'), f = g.createRadialGradient(px, py, r * soft, px, py, r);
      f.addColorStop(0, color); f.addColorStop(1, color.slice(0, 7) + '00'); g.fillStyle = f; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill();
    };
    const mark = (k, px, py, r) => { for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) { const gx = C - IN + (i + .5) * IN * 2 / 13, gy = C - IN + (j + .5) * IN * 2 / 13; if (Math.hypot(gx - C, gy - C) < IN * .93 && Math.hypot(gx - px, gy - py) < r) cover[k].add(i * 13 + j); } };
    function add(px, py, tap) {
      if (stage !== 'make') return;
      const far = Math.hypot(px - C, py - C);
      if (tool === 'sauce') {
        if (far > IN + 10) return;
        for (let i = 0; i < 3; i++) blob(sauce, px + rand(-10, 10), py + rand(-10, 10), rand(38, 50), '#b3261cff', .55);
        mark('sauce', px, py, 46);
      } else if (tool === 'cheese') {
        if (far > IN + 10) return;
        const g = shreds.getContext('2d'); g.lineCap = 'round'; g.lineWidth = 5;
        for (let i = 0; i < 9; i++) {
          const a = rand(0, TAU), d = rand(0, 42), qx = px + Math.cos(a) * d, qy = py + Math.sin(a) * d, t = rand(0, TAU);
          g.strokeStyle = ['#fff3c4', '#ffe9a3', '#fbdc86'][i % 3]; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + Math.cos(t) * 15, qy + Math.sin(t) * 15); g.stroke();
        }
        blob(melt, px, py, 54, '#f8d47aff', .5); mark('cheese', px, py, 46);
      } else if (tap) {
        if (far > IN - 14) return;
        top.push({ t: tool, x: px, y: py, a: rand(0, TAU), s: calm ? 1 : 1.9 });
      }
      hint(); kick();
    }
    const count = k => top.filter(o => o.t === k).length;
    function hint() {
      const left = Object.entries(need).find(([k, n]) => count(k) < n), over = Object.keys(NAMES).find(k => count(k) > (need[k] || 0));
      say.textContent = cells('sauce') < .8 ? 'Rub the dough to spread sauce.'
        : cells('cheese') < .8 ? 'Now pick Cheese and cover the sauce.'
        : over ? `That’s more ${NAMES[over]} than they ordered.`
        : left ? `Tap to add ${NAMES[left[0]]}: ${count(left[0])} of ${left[1]}.` : 'Looks right. Into the oven!';
    }

    // Draw the pizza flat on one layer, so it can be cut into slices afterwards
    function bakeLayer() {
      const g = whole.getContext('2d'), burn = clamp(heat - 1.15, 0, .6) / .6, h = clamp(heat, 0, 1);
      g.clearRect(0, 0, S, S);
      const d = g.createRadialGradient(C, C, IN * .9, C, C, R);
      const edge = mix(heat > 1.15 ? [196, 126, 58] : [240, 214, 166], heat > 1.15 ? [52, 34, 24] : [196, 126, 58], heat > 1.15 ? burn : h);
      const face = mix(heat > 1.15 ? [226, 172, 100] : [250, 232, 196], heat > 1.15 ? [70, 46, 32] : [226, 172, 100], heat > 1.15 ? burn : h);
      d.addColorStop(0, face); d.addColorStop(.45, face); d.addColorStop(1, edge);
      g.fillStyle = d; g.beginPath();
      for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = R + Math.sin(a * 7) * 2.5 + Math.sin(a * 13 + 1) * 2; g.lineTo(C + Math.cos(a) * r, C + Math.sin(a) * r); }
      g.fill();
      g.save(); g.beginPath(); g.arc(C, C, IN + 4, 0, TAU); g.clip();
      g.drawImage(sauce, 0, 0);
      g.globalAlpha = 1 - h; g.drawImage(shreds, 0, 0); g.globalAlpha = h; g.drawImage(melt, 0, 0); g.globalAlpha = 1;
      if (cells('cheese') > .05 && h > .35) { g.fillStyle = `rgba(176,96,30,${(h - .35) * .75})`; for (const [sx, sy, r] of spots) { g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); } }
      g.restore();
      for (const o of top) { g.save(); g.translate(o.x, o.y + 2); g.scale(o.s, o.s); g.rotate(o.a); g.shadowColor = '#3a0f0866'; g.shadowBlur = 7; draw[o.t](g, { pepperoni: 25, pepper: 23, olive: 13 }[o.t], clamp(heat - .5, 0, 1.2) * .5 + burn * .5); g.restore(); }
      if (burn) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(22,12,8,${burn * .72})`; g.fillRect(0, 0, S, S); g.restore(); }
    }
    function paint() {
      if (!x) return;
      bakeLayer(); x.clearRect(0, 0, S, S);
      x.save(); x.shadowColor = '#0008'; x.shadowBlur = 26; x.shadowOffsetY = 12;
      const p = x.createLinearGradient(0, 0, S, S); p.addColorStop(0, '#d5d9dd'); p.addColorStop(.5, '#8f969d'); p.addColorStop(1, '#c3c8cd');
      x.fillStyle = p; x.beginPath(); x.arc(C, C, 272, 0, TAU); x.fill(); x.restore();
      x.fillStyle = '#747b82'; x.beginPath(); x.arc(C, C, 257, 0, TAU); x.fill();
      if (stage === 'hot') { const g = x.createRadialGradient(C, C, 120, C, C, 272), a = .16 + .08 * Math.sin(last / 90); g.addColorStop(0, '#ff6a0000'); g.addColorStop(1, `rgba(255,106,0,${a + .25})`); x.fillStyle = g; x.beginPath(); x.arc(C, C, 272, 0, TAU); x.fill(); }
      if (gap > 0) for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + TAU / 16; x.save(); x.translate(Math.cos(a) * gap * 9, Math.sin(a) * gap * 9);
        x.beginPath(); x.moveTo(C, C); x.arc(C, C, R + 8, a - TAU / 16, a + TAU / 16); x.closePath(); x.clip(); x.drawImage(whole, 0, 0); x.restore();
      } else x.drawImage(whole, 0, 0);
      if (cut > 0 && cut < 4) { x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round'; const a = Math.floor(cut) * TAU / 8, f = cut % 1; x.beginPath(); x.moveTo(C - Math.cos(a) * R, C - Math.sin(a) * R); x.lineTo(C + Math.cos(a) * R * (f * 2 - 1), C + Math.sin(a) * R * (f * 2 - 1)); x.stroke(); }
      for (const s of steam) { const g = x.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r); const c = heat > 1.3 ? '60,56,54' : '255,255,255'; g.addColorStop(0, `rgba(${c},${s.l * .3})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(s.x, s.y, s.r, 0, TAU); x.fill(); }
    }
    function frame(now) {
      raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; let more = false;
      for (const o of top) if (o.s > 1) { o.s = Math.max(1, o.s - dt * 7); more = true; }
      if (stage === 'hot') {
        heat += dt / 4.2; more = true; needle.style.left = clamp(heat / 1.75 * 100, 0, 100) + '%';
        if (heat >= 1.75) out();
      }
      if (stage === 'cutting') { cut += dt * (calm ? 40 : 5.5); more = true; if (cut >= 4) { stage = 'cut'; go.disabled = false; go.textContent = 'Serve it'; say.textContent = 'Eight even slices.'; } }
      if (cut >= 4 && gap < 1) { gap = Math.min(1, gap + dt * 4); more = true; }
      if (!calm && (stage === 'done' || (stage === 'hot' && heat > 1.25)) && steam.length < 16 && Math.random() < .3) steam.push({ x: C + rand(-130, 130), y: C + rand(-90, 110), r: rand(24, 46), l: 1 });
      steam = steam.filter(s => { s.y -= dt * 75; s.r += dt * 26; s.l -= dt * .7; return s.l > 0; });
      if (steam.length || stage === 'done') more = !calm || more;
      paint();
      if (more && seen) kick();
    }
    const kick = () => { if (!raf) { if (performance.now() - last > 100) last = performance.now(); raf = requestAnimationFrame(frame); } };

    function out() {
      stage = 'done'; go.textContent = 'Slice it';
      say.textContent = heat < .78 ? 'Still a bit pale.' : heat <= 1.15 ? 'Golden and bubbling. Nice timing.' : heat < 1.45 ? 'A little dark around the edges.' : 'That one’s burnt.';
      kick();
    }
    const after = document.getElementById('after'), plug = document.getElementById('plug'), wish = document.getElementById('wish');
    const card = document.getElementById('card'), share = document.getElementById('share'), copy = document.getElementById('copy');
    const brand = new Image(); brand.src = 'logo-outline.png';
    let file = null, title = '', url = '';
    const phone = (() => { try { return navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }) && matchMedia('(pointer: coarse)').matches; } catch { return false; } })();
    share.textContent = phone ? 'Share your pizza' : 'Save your pizza picture';
    copy.hidden = phone || !(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
    // A square picture with the pizza, the verdict and the site address
    function makeCard(head, sub) {
      const c = document.createElement('canvas'); c.width = c.height = 1080; const g = c.getContext('2d');
      const F = 'Archivo, Arial, sans-serif'; if ('fontStretch' in g) g.fontStretch = 'expanded';
      g.fillStyle = '#1b4fc4'; g.fillRect(0, 0, 1080, 1080); g.fillStyle = '#0e1f5e'; g.fillRect(0, 800, 1080, 280);
      g.fillStyle = '#fff'; g.font = `800 40px ${F}`; g.fillText('ReL Studios', 56, 92);
      g.drawImage(cv, 250, 40, 790, 790);
      if (brand.naturalWidth) g.drawImage(brand, 30, 690, 560, 560 * brand.naturalHeight / brand.naturalWidth);
      let px = 82; do { g.font = `900 ${px}px ${F}`; px -= 2; } while (g.measureText(head).width > 960);
      g.fillText(head, 56, 966); g.font = `600 34px ${F}`; g.fillText(sub, 58, 1026);
      g.textAlign = 'right'; g.font = `700 34px ${F}`; g.fillText('relstudios.net', 1024, 1026);
      return c;
    }
    share.addEventListener('click', async () => {
      if (!file) return;
      if (phone) { try { await navigator.share({ files: [file], text: `${title} I made this in the Pizzeria Simulator pizza maker. Your turn: https://relstudios.net/#make` }); } catch {} return; }
      const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); share.textContent = 'Saved'; setTimeout(() => { share.textContent = 'Save your pizza picture'; }, 2000);
    });
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })]); copy.textContent = 'Copied'; } catch { copy.textContent = 'Couldn’t copy'; }
      setTimeout(() => { copy.textContent = 'Copy picture'; }, 2000);
    });
    function serve() {
      let pts = 5, why = '';
      const knock = (n, t) => { pts -= n; if (!why) why = t; };
      if (heat > 1.45) knock(3, 'It was burnt.'); else if (heat < .78) knock(2, 'The middle was raw.'); else if (heat > 1.15) knock(1, 'It sat in the oven a bit long.');
      if (cells('sauce') < .75) knock(1, 'It needed more sauce.');
      if (cells('cheese') < .75) knock(1, 'It needed more cheese.');
      const off = Object.keys(NAMES).reduce((n, k) => n + Math.abs(count(k) - (need[k] || 0)), 0);
      if (off) knock(off > 3 ? 2 : 1, 'The toppings didn’t match the ticket.');
      pts = clamp(pts, 0, 5); const t = [0, 0, 1, 2, 4, 6][pts]; tip += t;
      say.textContent = (pts === 5 ? 'Perfect order! ' : why + ' ') + (t ? `You got a $${t} tip.` : 'No tip this time.') + (tip > t ? ` $${tip} in the jar.` : '');
stage = 'gone'; go.textContent = 'Next order';
      title = pts === 5 ? 'Perfect order!' : heat > 1.45 ? 'Burnt to a crisp.' : heat < .78 ? 'A little raw.' : pts >= 3 ? 'Good enough to eat.' : 'Not what they ordered.';
      const good = pts >= 4; plug.hidden = wish.hidden = !good; after.hidden = false;
      file = null; makeCard(title, t ? `$${t} tip` : 'No tip').toBlob(b => {
        if (!b || stage !== 'gone') return;
        file = new File([b], 'my-pizza.png', { type: 'image/png' }); URL.revokeObjectURL(url); url = URL.createObjectURL(b);
        card.src = url; card.alt = `Your pizza. ${title}`; card.hidden = false; cv.hidden = true;
      }, 'image/png');
    }
    go.addEventListener('click', () => {
      if (stage === 'make') {
        stage = 'hot'; cv.style.touchAction = 'auto'; bench.hidden = true; meter.hidden = false;
        if (innerWidth <= 820) cv.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
        go.textContent = 'Take it out'; say.textContent = 'Take it out when the marker is in the green.'; kick();
      } else if (stage === 'hot') out();
      else if (stage === 'done') { stage = 'cutting'; meter.hidden = true; go.disabled = true; kick(); }
      else if (stage === 'cut') serve();
      else if (stage === 'gone') { after.hidden = true; card.hidden = true; cv.hidden = false; reset(); if (innerWidth <= 820) cv.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }
    });
    tools.forEach(b => b.addEventListener('click', () => pick(b.dataset.t)));
    const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * S, (e.clientY - b.top) / b.height * S]; };
    let from = null;
    cv.addEventListener('pointerdown', e => { if (stage !== 'make') return; cv.setPointerCapture(e.pointerId); from = at(e); add(...from, true); });
    cv.addEventListener('pointermove', e => {
      if (!from) return;
      const to = at(e), n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 22);
      for (let i = 1; i <= n; i++) add(from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n, false);
      if (n) from = to;
    });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { from = null; });
    cv.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); for (let i = 0; i < (tool === 'sauce' || tool === 'cheese' ? 8 : 1); i++) { const a = rand(0, TAU), d = Math.sqrt(Math.random()) * (IN - 20); add(C + Math.cos(a) * d, C + Math.sin(a) * d, true); } });
    inView(cv, v => { seen = v; if (v) kick(); });
    const ro = new ResizeObserver(size); reset(); ro.observe(cv);
  }

  /* ---- Loose toppings that pile up and get knocked around ---- */
  const pit = document.querySelector('.facts');
  if (pit && !calm) {
    const c = document.createElement('canvas'); c.className = 'pile'; c.setAttribute('aria-hidden', 'true'); pit.prepend(c);
    let x, W = 0, H = 0, on = false, raf = 0, last = 0, still = 0, bits = [], m = { x: -999, y: -999, vx: 0, vy: 0 };
    const KIND = ['pepperoni', 'pepper', 'pepperoni', 'olive'];
    const make = (px, py) => { const t = KIND[bits.length % 4], k = W < 700 ? .72 : 1; bits.push({ t, r: { pepperoni: rand(27, 36), pepper: rand(26, 33), olive: rand(14, 18) }[t] * k, x: px, y: py, vx: rand(-90, 90), vy: rand(0, 80), a: rand(0, TAU), w: 0 }); };
    const size = () => { const w = pit.clientWidth, h = pit.clientHeight; if (w === W && h === H) return; W = w; H = h; x = fit(c, W, H); wake(); };
    const wake = () => { still = 0; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    function tick(now) {
      raf = 0; const dt = Math.min(.025, (now - last) / 1000); last = now; let speed = 0;
      for (const b of bits) {
        b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        const dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1, reach = b.r + 34;
        if (d < reach) { b.x += dx / d * (reach - d) * .5; b.y += dy / d * (reach - d) * .5; b.vx += dx / d * 120 + m.vx * .35; b.vy += dy / d * 120 + m.vy * .35; }
      }
      for (let n = 0; n < 4; n++) {
        for (let i = 0; i < bits.length; i++) for (let j = i + 1; j < bits.length; j++) {
          const a = bits[i], b = bits[j], dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r; if (Math.abs(dx) > s || Math.abs(dy) > s) continue;
          const d = Math.hypot(dx, dy) || .01; if (d >= s) continue;
          const ux = dx / d, uy = dy / d, push = (s - d) / 2; a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
          const v = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy; if (v < 0) { const k = v * .6; a.vx += ux * k; a.vy += uy * k; b.vx -= ux * k; b.vy -= uy * k; }
        }
        for (const b of bits) {
          if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 0) b.vy *= -.28; b.vx *= .96; }
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .5; } else if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .5; }
        }
      }
      x.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.vx = clamp(b.vx, -1400, 1400); b.vy = clamp(b.vy, -1400, 1400); b.a += b.vx / b.r * dt; speed = Math.max(speed, Math.hypot(b.vx, b.vy));
        x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.shadowColor = '#0005'; x.shadowBlur = 8; draw[b.t](x, b.r - 1, .12); x.restore();
      }
      m.vx *= .8; m.vy *= .8; still = speed < 45 ? still + 1 : 0;
      if (on && still < 50) raf = requestAnimationFrame(tick);
    }
    const ro2 = new ResizeObserver(size); ro2.observe(pit);
    inView(pit, v => {
      on = v; if (!v) return;
      if (!bits.length) { const n = W < 700 ? 18 : 34; for (let i = 0; i < n; i++) make(rand(40, W - 40), -40 - i * 46); }
      wake();
    });
    pit.addEventListener('pointermove', e => { const b = pit.getBoundingClientRect(), nx = e.clientX - b.left, ny = e.clientY - b.top; if (m.x > -900) { m.vx = clamp((nx - m.x) * 22, -900, 900); m.vy = clamp((ny - m.y) * 22, -900, 900); } m.x = nx; m.y = ny; wake(); }, { passive: true });
    for (const t of ['pointerleave', 'pointercancel']) pit.addEventListener(t, () => { m.x = m.y = -999; });
    pit.addEventListener('click', e => { const b = pit.getBoundingClientRect(); for (let i = 0; i < 3 && bits.length < 70; i++) make(clamp(e.clientX - b.left + rand(-30, 30), 20, W - 20), e.clientY - b.top - rand(40, 90)); wake(); });
  }

  /* ---- Studio name: letters slim down around the pointer ---- */
  const word = document.querySelector('.mark');
  if (word && !calm) {
    const text = word.textContent; word.setAttribute('aria-label', text);
    word.innerHTML = [...text].map(l => l === ' ' ? ' ' : `<span aria-hidden="true">${l}</span>`).join('');
    const ls = [...word.children].map(el => ({ el, v: 0, to: 0 })); let raf = 0;
    const ease = () => {
      raf = 0; let go = false;
      for (const l of ls) { l.v += (l.to - l.v) * .16; if (Math.abs(l.to - l.v) > .004) go = true; l.el.style.fontWeight = Math.round(850 - 620 * l.v); l.el.style.fontStretch = (120 - 20 * l.v).toFixed(1) + '%'; }
      if (go) raf = requestAnimationFrame(ease);
    };
    const near = (px, py) => { for (const l of ls) { const b = l.el.getBoundingClientRect(), d = Math.hypot(px - b.left - b.width / 2, (py - b.top - b.height / 2) * .8); l.to = clamp(1 - d / (innerWidth * .2 + 40), 0, 1); } if (!raf) raf = requestAnimationFrame(ease); };
    const rest = () => { ls.forEach(l => { l.to = 0; }); if (!raf) raf = requestAnimationFrame(ease); };
    word.addEventListener('pointermove', e => near(e.clientX, e.clientY), { passive: true });
    for (const t of ['pointerleave', 'pointercancel', 'pointerup']) word.addEventListener(t, rest);
    // One ripple the first time it comes into view
    let did = false;
    new IntersectionObserver((e, o) => { if (did || !e[0].isIntersecting) return; did = true; o.disconnect(); ls.forEach((l, i) => { setTimeout(() => { l.to = 1; if (!raf) raf = requestAnimationFrame(ease); }, i * 65); setTimeout(() => { l.to = 0; if (!raf) raf = requestAnimationFrame(ease); }, i * 65 + 260); }); }, { threshold: .8 }).observe(word);
  }
}
