/* em.em website: menu, shop grids, order drawer, WhatsApp order, banner and story motion.
   The pieces come from the stock system when config.js has a "firebase" project; otherwise from products.js. */
(function(){
  document.documentElement.classList.add('js');
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SITE = Object.assign({whatsapp:'', instagram:'', facebook:'', currency:'EGP', nextBazaar:{}, firebase:null}, window.EMEM_SITE || {});
  const LOCAL = (window.EMEM_PRODUCTS || []).filter(p => p && p.code);
  let ITEMS = LOCAL, linked = false;
  const money = n => Math.round(Number(n) || 0).toLocaleString('en-US');
  const priced = p => Number(p.price) > 0;
  const STAR = '<i class="star"></i>';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- menu ---------- */
  const burger = $('#burger');
  if (burger) burger.addEventListener('click', () => { const on = document.body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', on); });

  /* ---------- marquee ---------- */
  const track = $('#track');
  if (track) { const run = ['two souls', 'one design', 'stainless steel', 'handmade', 'made to be worn'].map(w => `<span class="caps">${esc(w)}${STAR}</span>`).join(''); track.innerHTML = run + run + run + run + run + run; }

  /* ---------- social links, next bazaar ---------- */
  function setSocial(){
    const ig = String(SITE.instagram || '').replace(/^@/, '').trim(), fb = String(SITE.facebook || '').trim();
    document.querySelectorAll('[data-ig]').forEach(a => { a.hidden = !ig; if (ig) a.href = 'https://instagram.com/' + encodeURIComponent(ig); });
    document.querySelectorAll('[data-fb]').forEach(a => { const ok = /^https:\/\//.test(fb); a.hidden = !ok; if (ok) a.href = fb; });
  }
  setSocial();
  function paintBazaar(bz){
    if (!$('#bzName') || !bz || !bz.name) return;
    $('#bzName').textContent = bz.name;
    $('#bzText').textContent = 'Come try the pieces on, and take one home the same day.';
    $('#bzMeta').innerHTML = [bz.date, bz.place].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
  }
  paintBazaar(SITE.nextBazaar);

  /* ---------- the stock system (Firestore, read-only, public documents) ---------- */
  const pid = SITE.firebase && SITE.firebase.projectId;
  const FS = pid ? `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(pid)}/databases/(default)/documents/` : '';
  const val = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'mapValue' in v ? obj(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(val) : null;
  const obj = f => { const o = {}; for (const k in (f || {})) o[k] = val(f[k]); return o; };
  async function get(path){ const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(FS + path, {signal:c.signal}); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
  async function listCatalog(){ const out = []; let tok = ''; do { const j = await get('catalog?pageSize=300' + (tok ? '&pageToken=' + encodeURIComponent(tok) : '')); for (const d of j.documents || []) out.push(obj(d.fields)); tok = j.nextPageToken || ''; } while (tok); return out; }
  const pics = new Map();
  function pic(code){ if (!pics.has(code)) pics.set(code, get('catalogImg/' + encodeURIComponent(code)).then(j => { const u = obj(j.fields).img; return /^data:image\//.test(u || '') ? u : ''; }).catch(() => '')); return pics.get(code); }
  let picIO = null;
  function hydrate(root){
    root.querySelectorAll('img[data-pic]').forEach(img => {
      const load = () => pic(img.dataset.pic).then(u => { if (u) { img.src = u; img.removeAttribute('data-pic'); } });
      if (!('IntersectionObserver' in window) || img.closest('.drawer')) return load();
      picIO = picIO || new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { o.unobserve(en.target); pic(en.target.dataset.pic).then(u => { if (u) { en.target.src = u; en.target.removeAttribute('data-pic'); } }); } }), {rootMargin:'300px'});
      picIO.observe(img);
    });
  }
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const imgTag = (p, alt) => p.img ? `<img src="${esc(p.img)}" alt="${esc(alt)}" loading="lazy">` : `<img src="${BLANK}" alt="${esc(alt)}"${p.hasImg ? ` data-pic="${esc(p.code)}"` : ''}>`;

  /* ---------- product cards ---------- */
  const link = p => 'product.html?c=' + encodeURIComponent(p.code);
  const priceTag = p => priced(p) ? `<div class="price">${p.was ? `<s>${money(p.was)}</s>` : ''}${money(p.price)}<small>${esc(SITE.currency)}</small></div>` : '<div class="price ask">Ask for the price</div>';
  const CARE = { stainless: 'Stainless steel keeps its colour with everyday wear. Rinse it with water and dry it with a soft cloth. Keep perfume and creams away from it, and store each piece on its own so the chains do not tangle.',
                 handmade: 'Handmade pieces are delicate. Put them on last and take them off first. Keep them dry and away from perfume, and store them flat in their bag.' };
  const CATN = {necklaces:'Necklaces', bangles:'Bangles', earrings:'Earrings', bracelets:'Bracelets'};
  const card = (p, i) => `
    <article class="card reveal" style="transition-delay:${Math.min(i, 7) * 60}ms">
      <a class="ph" href="${link(p)}">${imgTag(p, p.name)}${p.tag ? `<span class="badge">${esc(p.tag)}</span>` : ''}${p.was ? '<span class="badge offer">Offer</span>' : ''}</a>
      <div class="body">
        <h3><a href="${link(p)}">${esc(p.name)}</a></h3>
        <p>${esc(p.note || '')}</p>
        <div class="foot">
          ${priced(p) ? `<div class="price">${p.was ? `<s>${money(p.was)}</s>` : ''}${money(p.price)}<small>${esc(SITE.currency)}</small></div>` : '<div class="price ask">Ask for the price</div>'}
          ${p.sold ? '<button class="add" type="button" disabled>Sold out</button>' : `<button class="add" type="button" data-add="${esc(p.code)}">Add to order ${STAR}</button>`}
        </div>
      </div>
    </article>`;
  const grid = $('#grid'), feat = $('#feat'), pd = $('#pd'), rel = $('#rel');
  let pq = 1;
  function paintProduct(loading){
    if (loading) { pd.innerHTML = `<div class="empty" style="grid-column:1/-1">${STAR}<b>One moment</b>Bringing the piece closer.</div>`; return; }
    const code = new URLSearchParams(location.search).get('c') || '', p = ITEMS.find(x => x.code === code), relSec = rel.closest('section');
    if (!p) { pd.innerHTML = `<div class="empty" style="grid-column:1/-1">${STAR}<b>This piece is not on the table any more</b>It may have found its home already.<br><a class="btn fill" style="margin-top:16px" href="shop.html">Shop all</a></div>`; relSec.hidden = true; return; }
    document.title = p.name + ' — em.em';
    const left = Number(p.left) || 0, kind = p.kind === 'handmade' ? 'handmade' : 'stainless';
    const stock = p.sold ? '<span class="stk out">Sold out</span>' : left > 0 && left <= 3 ? `<span class="stk low">Only ${left} left</span>` : `<span class="stk in">In stock${left > 3 ? ' · ' + left + ' pieces' : ''}</span>`;
    const mat = p.material || (p.kind === 'stainless' ? 'Stainless steel' : p.kind === 'handmade' ? 'Made by hand' : '');
    const sec = (t, body, open) => body ? `<details${open ? ' open' : ''}><summary>${t}</summary><p>${esc(body)}</p></details>` : '';
    pq = Math.max(1, Math.min(pq, left || 99));
    pd.innerHTML = `
      <div class="shot reveal">${imgTag(p, p.name)}${p.tag ? `<span class="badge">${esc(p.tag)}</span>` : ''}${p.was ? '<span class="badge offer">Offer</span>' : ''}</div>
      <div class="reveal d1">
        <div class="crumb"><a href="shop.html">Shop all</a>${CATN[p.cat] ? ` / <a href="${p.cat}.html">${CATN[p.cat]}</a>` : ''}</div>
        <h1>${esc(p.name)}</h1>
        <div class="pd-row">${priceTag(p)}${stock}</div>
        ${p.note ? `<p class="lead">${esc(p.note)}</p>` : ''}
        ${p.sold ? '' : `<div class="buy"><div class="qty"><button type="button" data-pq="-1" aria-label="One less">−</button><b id="pq">${pq}</b><button type="button" data-pq="1" aria-label="One more">+</button></div>
          <button class="btn fill" type="button" data-addn="${esc(p.code)}">Add to order ${STAR}</button></div>`}
        <div class="code caps">Code ${esc(p.code)}</div>
        <div class="acc">${sec('Description', p.desc || p.note || '', true)}${sec('Material', mat, false)}${sec('How to care', p.care || CARE[kind], false)}
          ${sec('How to order', 'Add it to your order and send the list on WhatsApp. We confirm delivery and payment with you there. Nothing is charged on the site.', false)}</div>
      </div>`;
    hydrate(pd);
    const more = ITEMS.filter(x => x.code !== p.code && x.cat === p.cat && !x.sold).slice(0, 4);
    rel.innerHTML = more.map(card).join(''); relSec.hidden = !more.length; hydrate(rel);
  }
  function paint(loading){
    if (pd) paintProduct(loading);
    if (grid) {
      const cat = document.body.dataset.cat || 'all';
      const list = ITEMS.filter(p => cat === 'all' || (cat === 'stones' ? p.stone : p.cat === cat));
      grid.innerHTML = loading ? `<div class="empty">${STAR}<b>One moment</b>Laying the pieces on the table.</div>`
        : list.length ? list.map(card).join('')
        : `<div class="empty">${STAR}<b>Coming soon</b>We are still making these. Have a look at the rest of the pieces meanwhile.</div>`;
      const n = $('#howMany'); if (n) n.textContent = !loading && list.length ? (list.length === 1 ? '1 piece' : list.length + ' pieces') : '';
      hydrate(grid);
    }
    if (feat) {
      let f = ITEMS.filter(p => p.tag === feat.dataset.tag && !p.sold).slice(0, 4);
      if (f.length < 2) f = ITEMS.filter(p => !p.sold).slice(0, 4);
      feat.innerHTML = loading ? '' : f.map(card).join('');
      const sec = feat.closest('section'); if (sec) sec.hidden = !loading && !f.length;
      hydrate(feat);
    }
    watch();
  }

  /* ---------- order ---------- */
  const cart = new Map();
  function restore(){ cart.clear(); try { for (const [c, q] of JSON.parse(localStorage.getItem('emem.order') || '[]')) if (ITEMS.some(p => p.code === c && !p.sold)) cart.set(c, q); } catch (e) {} }
  const save = () => { try { localStorage.setItem('emem.order', JSON.stringify([...cart])); } catch (e) {} };
  function renderCart(){
    let n = 0, total = 0, open = false;
    const rows = [...cart].map(([code, q]) => { const p = ITEMS.find(x => x.code === code); if (!p) return ''; n += q; if (priced(p)) total += q * p.price; else open = true;
      return `<div class="line">${imgTag(p, '')}<div><h4>${esc(p.name)}</h4><small>${esc(p.code)}${priced(p) ? ' · ' + money(p.price) + ' ' + esc(SITE.currency) : ''}</small></div>
        <div class="qty"><button type="button" data-q="-1" data-c="${esc(code)}" aria-label="One less">−</button><b>${q}</b><button type="button" data-q="1" data-c="${esc(code)}" aria-label="One more">+</button></div></div>`; }).join('');
    $('#lines').innerHTML = rows || `<div class="nothing">${STAR}<div>Your order is empty.<br>Add a piece you love from the shop.</div></div>`;
    hydrate($('#lines'));
    $('#count').textContent = n;
    $('#total').textContent = !n ? '0 ' + SITE.currency : open ? 'We send you the prices' : money(total) + ' ' + SITE.currency;
    $('#send').disabled = !n;
    return {n, total, open};
  }
  let toastT;
  function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200); }
  function openDrawer(on){ $('#drawer').classList.toggle('on', on); $('#veil').classList.toggle('on', on); document.body.style.overflow = on ? 'hidden' : ''; if (on) { document.body.classList.remove('menu-open'); $('#closeOrder').focus(); } }

  document.addEventListener('click', e => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) { const c = add.dataset.add; cart.set(c, (cart.get(c) || 0) + 1); save(); renderCart();
      add.classList.add('done'); add.innerHTML = 'Added ' + STAR; setTimeout(() => { add.classList.remove('done'); add.innerHTML = 'Add to order ' + STAR; }, 1300);
      const b = $('#count'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); toast('Added to your order'); return; }
    const pqb = t.closest('[data-pq]');
    if (pqb) { const p = ITEMS.find(x => x.code === new URLSearchParams(location.search).get('c')); const max = p && Number(p.left) > 0 ? Number(p.left) : 99; pq = Math.max(1, Math.min(max, pq + Number(pqb.dataset.pq))); $('#pq').textContent = pq; return; }
    const addn = t.closest('[data-addn]');
    if (addn) { const c = addn.dataset.addn; cart.set(c, (cart.get(c) || 0) + pq); save(); renderCart(); const b = $('#count'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); toast(pq > 1 ? `${pq} added to your order` : 'Added to your order'); return; }
    const q = t.closest('[data-q]');
    if (q) { const c = q.dataset.c, v = (cart.get(c) || 0) + Number(q.dataset.q); v > 0 ? cart.set(c, v) : cart.delete(c); save(); renderCart(); return; }
    if (t.closest('[data-open-order]')) return openDrawer(true);
    if (t.closest('#closeOrder') || t === $('#veil')) return openDrawer(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { openDrawer(false); document.body.classList.remove('menu-open'); } });

  $('#send').addEventListener('click', () => {
    const {n, total, open} = renderCart(); if (!n) return;
    const num = String(SITE.whatsapp || '').replace(/\D/g, '');
    if (!num) { $('#hint').textContent = 'The WhatsApp number is not set yet.'; toast('WhatsApp number is not set yet'); return; }
    const lines = [...cart].map(([code, q]) => { const p = ITEMS.find(x => x.code === code); return `• ${q} × ${p.name} (${p.code})` + (priced(p) ? ` = ${money(q * p.price)} ${SITE.currency}` : ''); });
    const name = $('#custName').value.trim(), area = $('#custArea').value.trim();
    const tail = [open ? 'Please send me the prices.' : `Total: ${money(total)} ${SITE.currency}`]; if (name) tail.push('Name: ' + name); if (area) tail.push('Area: ' + area);
    const msg = ['Hello em.em ✦ I would like to order:', '', ...lines, '', ...tail].join('\n');
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  /* ---------- banner carousel: from the stock system when it has banners, else from banners.js ---------- */
  const banner = $('#banner');
  const bn = {list:[], cur:-1, timer:0, dur:6500, slides:[], btns:[]};
  function goBanner(i){
    const list = bn.list; if (!list.length) return;
    i = (i + list.length) % list.length; if (i === bn.cur) return;
    const s = list[i], first = bn.cur < 0, old = bn.cur; bn.cur = i;
    bn.slides.forEach((x, k) => { x.classList.toggle('first', first && k === i); x.classList.toggle('prev', k === old); x.classList.toggle('on', k === i); });
    bn.btns.forEach((b, k) => { b.classList.remove('on'); if (k === i) { void b.offsetWidth; b.style.setProperty('--dur', bn.dur + 'ms'); b.classList.add('on'); } });
    banner.classList.toggle('is-ready', !!s.ready); document.body.classList.toggle('banner-light', !!(s.ready && s.light));
    const cover = $('#bCover'); cover.hidden = !s.ready; cover.href = s.link || 'shop.html'; cover.setAttribute('aria-label', s.alt || 'Open');
    const set = () => { if (s.ready) return; $('#bKicker').lastChild.textContent = s.kicker || ''; $('#bText').textContent = s.text || ''; const l = $('#bLink'); l.textContent = s.label || 'See more'; l.href = s.link || 'shop.html'; };
    if (first || calm) set(); else { banner.classList.add('swap'); setTimeout(() => { set(); banner.classList.remove('swap'); }, 450); }
    clearTimeout(bn.timer); if (!calm && list.length > 1) bn.timer = setTimeout(() => goBanner(bn.cur + 1), bn.dur);
  }
  function setBanners(list, effect, seconds){
    if (!banner) return;
    clearTimeout(bn.timer);
    bn.list = (list || []).filter(s => s && s.img); bn.cur = -1; bn.dur = Math.max(3, Number(seconds) || 6.5) * 1000;
    banner.dataset.effect = ['wipe', 'slide', 'fade'].includes(effect) ? effect : 'fade';
    $('#slides').innerHTML = bn.list.map((s, i) => `<div class="slide${s.ready ? ' ready' : ''}" style="--pos:${esc(s.pos || '50% 50%')}"><picture>${s.mobile ? `<source media="(max-width:720px)" srcset="${esc(s.mobile)}">` : ''}<img src="${esc(s.img)}" alt=""${i ? ' loading="lazy"' : ''}></picture></div>`).join('');
    bn.slides = [...banner.querySelectorAll('.slide')];
    $('#dots').innerHTML = bn.list.length > 1 ? bn.list.map((s, i) => `<button type="button" aria-label="Banner ${i + 1}"><i></i></button>`).join('') : '';
    bn.btns = [...$('#dots').children];
    goBanner(0);
  }
  if (banner) {
    $('#dots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goBanner(bn.btns.indexOf(b)); });
    let x0 = null;
    banner.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive:true});
    banner.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) goBanner(bn.cur + (dx < 0 ? 1 : -1)); }, {passive:true});
    const B = Object.assign({effect:'wipe', seconds:6.5, slides:[]}, window.EMEM_BANNERS || {});
    bn.effect = B.effect; bn.seconds = B.seconds;
    setBanners(B.slides, B.effect, B.seconds);
  }

  /* ---------- scroll: reveals, header, story line ---------- */
  let io = null;
  function watch(){
    const els = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    io = io || new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), {rootMargin:'0px 0px -6% 0px', threshold:.06});
    els.forEach(e => io.observe(e));
  }
  const mm = $('#mm');
  if (mm) { if ('IntersectionObserver' in window) new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { mm.classList.add('in'); o.disconnect(); } }), {threshold:.4}).observe(mm); else mm.classList.add('in'); }
  const top = $('#top'), path = $('#path'), fill = $('#railFill'), walker = $('#walker');
  let tick = false;
  function frame(){
    tick = false;
    top.classList.toggle('solid', scrollY > 30);
    if (path) { const r = path.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .55 - r.top) / r.height)), h = p * r.height;
      fill.style.height = h + 'px'; walker.style.top = h + 'px'; walker.style.transform = `rotate(${p * 540}deg)`; }
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, {passive:true});
  addEventListener('resize', frame);
  frame();

  /* ---------- content edited from the stock system: texts, pictures, sections, story, pages, motion ---------- */
  const accent = v => esc(v).replace(/\*([^*]+)\*/g, '<em class="s">$1</em>');
  const NUMS = ['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
  let pages = [];
  function paintPage(){
    const pg = $('#pg'); if (!pg) return;
    const slug = new URLSearchParams(location.search).get('p') || '', p = pages.find(x => x.slug === slug);
    if (!p) { pg.innerHTML = `<div class="empty">${STAR}<b>This page is not here</b><a class="btn fill" style="margin-top:16px" href="index.html">Back home</a></div>`; return; }
    document.title = p.title + ' — em.em';
    pg.innerHTML = `<div class="caps" style="color:var(--teal)">em.em</div><h1>${accent(p.title)}</h1>${p.pic ? `<img src="${BLANK}" alt="" data-pic="cms-page-${esc(p.slug)}">` : ''}` + String(p.text || '').split(/\n\s*\n/).filter(x => x.trim()).map(x => `<p>${esc(x.trim())}</p>`).join('');
    pg.querySelectorAll('img[data-pic]').forEach(img => pic(img.dataset.pic).then(u => { if (u) { img.src = u; img.removeAttribute('data-pic'); } else img.remove(); }));
  }
  function applyContent(c){
    if (!c || typeof c !== 'object') return;
    const t = c.t || {}, im = c.i || {}, hide = c.hide || {}, fx = c.fx || {};
    document.querySelectorAll('[data-t]').forEach(el => { const v = t[el.dataset.t]; if (typeof v === 'string' && v.trim()) el.innerHTML = accent(v.trim()); });
    document.querySelectorAll('[data-i]').forEach(el => { if (!im[el.dataset.i]) return; pic('cms-' + el.dataset.i).then(u => { if (!u) return;
      if (el.tagName === 'IMG') { el.src = u; el.style.objectPosition = ''; return; }
      let g = el.querySelector('img'); if (!g) { g = document.createElement('img'); g.alt = ''; el.prepend(g); const st = el.querySelector('.star'); if (st) st.remove(); const sm = el.querySelector('small'); if (sm) { const br = el.querySelector('br'); if (br) br.remove(); sm.remove(); } el.classList.remove('none'); }
      g.src = u; }); });
    document.querySelectorAll('[data-sec]').forEach(el => { el.hidden = !!hide[el.dataset.sec]; });
    if (Array.isArray(c.order)) c.order.forEach((k, n) => { const el = document.querySelector('main > [data-sec="' + String(k).replace(/[^a-z]/g, '') + '"]'); if (el) el.style.order = n + 1; });
    const th = c.theme || {}, root = document.documentElement.style, hex = v => /^#[0-9a-f]{6}$/i.test(v || '');
    for (const [k, v] of [['--sand', th.sand], ['--teal', th.teal], ['--deep', th.deep]]) hex(v) ? root.setProperty(k, v) : root.removeProperty(k);
    Number(th.logo) >= 80 && Number(th.logo) <= 220 ? root.setProperty('--logo-w', Number(th.logo) + 'px') : root.removeProperty('--logo-w');
    const seo = c.seo || {};
    if (document.body.classList.contains('home') && seo.title) document.title = seo.title;
    if (seo.desc) { const m = document.querySelector('meta[name="description"]'); if (m && document.body.classList.contains('home')) m.content = seo.desc; }
    document.body.classList.toggle('no-reveal', fx.reveal === false); document.body.classList.toggle('no-zoom', fx.zoom === false);
    const mq = $('.marquee');
    if (mq) { mq.hidden = fx.marquee === false; const ws = String(fx.words || '').split(',').map(x => x.trim()).filter(Boolean);
      if (ws.length && track) { const run = ws.map(w => `<span class="caps">${esc(w)}${STAR}</span>`).join(''); track.innerHTML = run.repeat(Math.max(4, Math.ceil(24 / ws.length))); } }
    const chapters = $('#chapters');
    if (chapters && Array.isArray(c.story) && c.story.length) {
      chapters.innerHTML = c.story.slice(0, 12).map((ch, n) => `<article class="chapter"><div class="txt reveal"><div class="no">${NUMS[n]}</div><h3>${esc(ch.title || '')}</h3><p>${esc(ch.text || '')}</p></div>
        ${ch.pic ? `<div class="art pic reveal d1"><img src="${BLANK}" alt="" data-pic="cms-story-${esc(ch.id)}"></div>` : /^img\/[\w.-]+$/.test(ch.img || '') ? `<div class="art pic reveal d1"><img src="${esc(ch.img)}" alt="" loading="lazy"></div>` : '<div class="art reveal d1"><span class="glyph">em . em</span></div>'}</article>`).join('');
      chapters.querySelectorAll('img[data-pic]').forEach(img => pic(img.dataset.pic).then(u => { if (u) { img.src = u; img.removeAttribute('data-pic'); } }));
      watch(); frame();
    }
    pages = (Array.isArray(c.pages) ? c.pages : []).filter(p => p && /^[a-z0-9-]+$/.test(p.slug || '') && p.title);
    document.querySelectorAll('[data-pg]').forEach(x => x.remove());
    const nav = $('.top nav'), soc = nav && nav.querySelector('.social');
    for (const p of pages) if (p.menu !== false && nav) { const a = document.createElement('a'); a.href = 'page.html?p=' + p.slug; a.textContent = p.title; a.dataset.pg = '1'; if (new URLSearchParams(location.search).get('p') === p.slug && $('#pg')) a.setAttribute('aria-current', 'page'); nav.insertBefore(a, soc); }
    paintPage();
    if (banner && (fx.effect || fx.seconds)) { const ch = (fx.effect && fx.effect !== bn.effect) || (fx.seconds && Number(fx.seconds) !== Number(bn.seconds)); bn.effect = fx.effect || bn.effect; bn.seconds = fx.seconds || bn.seconds; if (ch) setBanners(bn.list, bn.effect, bn.seconds); }
  }
  try { applyContent(JSON.parse(localStorage.getItem('emem.content') || 'null')); } catch (e) {}
  if (!FS) paintPage();

  /* ---------- start ---------- */
  function start(){ restore(); paint(false); renderCart(); }
  if (!FS) start();
  else {
    paint(true); renderCart();
    const siteDocs = get('site?pageSize=60').then(j => (j.documents || []).map(d => Object.assign({id: String(d.name || '').split('/').pop()}, obj(d.fields)))).catch(() => []);
    const settings = siteDocs.then(ds => ds.find(d => d.id === 'settings') || {});
    siteDocs.then(ds => {
      const c = ds.find(d => d.id === 'content');
      if (c) { applyContent(c); try { localStorage.setItem('emem.content', JSON.stringify(c)); } catch (e) {} } else { try { localStorage.removeItem('emem.content'); } catch (e) {} paintPage(); }
      const own = ds.filter(d => d.type === 'banner' && (d.pic || /^data:image\//.test(d.img || ''))).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
      if (!own.length || !banner) return;
      Promise.all(own.map(d => d.pic ? pic(d.pic) : Promise.resolve(d.img))).then(imgs => {
        const list = own.map((d, k) => ({img:imgs[k], ready:!!d.ready, light:!!d.light, kicker:d.kicker || '', text:d.text || '', label:d.label || 'Shop now', link:/^[a-z-]+\.html$/.test(d.link || '') ? d.link : 'shop.html', alt:d.kicker || d.text || 'Open'})).filter(x => x.img);
        if (list.length) setBanners(list, bn.effect, bn.seconds);
      });
    }).catch(() => paintPage());
    Promise.all([listCatalog().catch(() => []), settings]).then(([list, s]) => {
      if (s.whatsapp) SITE.whatsapp = s.whatsapp;
      if (typeof s.instagram === 'string' && s.instagram) SITE.instagram = s.instagram;
      if (typeof s.facebook === 'string' && s.facebook) SITE.facebook = s.facebook;
      setSocial();
      if (s.bazaar && s.bazaar.show) paintBazaar(s.bazaar);
      const bar = $('#announce'); if (bar && s.offerShow && s.offerText) { bar.textContent = s.offerText; bar.hidden = false; }
      const disc = Math.min(90, Math.max(0, Number(s.discount) || 0));
      if (list.length) { linked = true;
        ITEMS = list.filter(p => p && p.code).sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0)).map(p => {
          const full = Number(p.price) || 0, offer = Number(p.offer) || 0;
          const now = offer > 0 && offer < full ? offer : disc && full ? Math.round(full * (1 - disc / 100)) : full;
          return {...p, price: now, was: now < full ? full : 0};
        }); }
    }).then(start, start);
  }
})();
