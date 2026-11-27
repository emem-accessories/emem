/* em.em website.
   Pages are built from blocks. The blocks, the theme and the settings come from the stock system
   (Firestore, public documents); without it the site shows its built-in defaults (defaults.js, products.js, banners.js). */
(function(){
  document.documentElement.classList.add('js');
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const accent = v => esc(v).replace(/\*([^*]+)\*/g, '<em class="s">$1</em>').replace(/_([^_]+)_/g, '<span class="slogan">$1</span>');
  const SITE = Object.assign({whatsapp:'', instagram:'', facebook:'', currency:'EGP', nextBazaar:{}, firebase:null}, window.EMEM_SITE || {});
  const DEFAULTS = window.EMEM_DEFAULTS || {home:[]};
  const LOCAL = (window.EMEM_PRODUCTS || []).filter(p => p && p.code);
  const QS = new URLSearchParams(location.search), PREVIEW = QS.has('preview');
  const IS_HOME = document.body.classList.contains('home'), SLUG = QS.get('p') || '';
  let ITEMS = [], CONTENT = null, loading = false, bazaar = SITE.nextBazaar || {};
  const money = n => Math.round(Number(n) || 0).toLocaleString('en-US');
  const priced = p => Number(p.price) > 0;
  const STAR = '<i class="star"></i>';
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NUMS = ['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
  const CATS = [['necklaces','Necklaces','img/ankh.jpg'],['bracelets','Bracelets','img/coinpearl-stone.jpg'],['stones','Stones','img/aqua.jpg'],['bangles','Bangles',''],['earrings','Earrings','']];
  const CATN = Object.fromEntries(CATS.map(c => [c[0], c[1]]));
  const href = l => /^(?:[a-z0-9-]+\.html(?:\?p=[a-z0-9-]+)?(?:#[a-z0-9-]+)?|https:\/\/[^\s"'<>]+)$/i.test(l || '') ? l : 'shop.html';

  /* ---------- menu, social ---------- */
  const burger = $('#burger');
  if (burger) burger.addEventListener('click', () => { const on = document.body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', on); });
  function setSocial(){
    const ig = String(SITE.instagram || '').replace(/^@/, '').trim(), fb = String(SITE.facebook || '').trim();
    document.querySelectorAll('[data-ig]').forEach(a => { a.hidden = !ig; if (ig) a.href = 'https://instagram.com/' + encodeURIComponent(ig); });
    document.querySelectorAll('[data-fb]').forEach(a => { const ok = /^https:\/\//.test(fb); a.hidden = !ok; if (ok) a.href = fb; });
  }

  /* ---------- the stock system (Firestore REST, read-only public documents) ---------- */
  const pid = SITE.firebase && SITE.firebase.projectId;
  const FS = pid ? `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(pid)}/databases/(default)/documents/` : '';
  const val = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'mapValue' in v ? obj(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(val) : null;
  const obj = f => { const o = {}; for (const k in (f || {})) o[k] = val(f[k]); return o; };
  async function get(path){ const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(FS + path, {signal:c.signal}); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
  async function listCatalog(){ const out = []; let tok = ''; do { const j = await get('catalog?pageSize=300' + (tok ? '&pageToken=' + encodeURIComponent(tok) : '')); for (const d of j.documents || []) out.push(obj(d.fields)); tok = j.nextPageToken || ''; } while (tok); return out; }
  const pics = new Map();
  function pic(id){ if (!FS) return Promise.resolve(''); if (!pics.has(id)) pics.set(id, get('catalogImg/' + encodeURIComponent(id)).then(j => { const u = obj(j.fields).img; return /^data:image\//.test(u || '') ? u : ''; }).catch(() => '')); return pics.get(id); }
  let picIO = null;
  function hydrate(root){
    root.querySelectorAll('img[data-pic]').forEach(img => {
      const done = u => { if (u) { img.src = u; img.removeAttribute('data-pic'); } else if (img.dataset.gone === 'hide') { const h = img.closest('[data-pichost]'); (h || img).remove(); } };
      if (!('IntersectionObserver' in window) || img.closest('.drawer') || img.closest('.banner')) return pic(img.dataset.pic).then(done);
      picIO = picIO || new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { o.unobserve(en.target); en.target._load(); } }), {rootMargin:'300px'});
      img._load = () => pic(img.dataset.pic).then(done); picIO.observe(img);
    });
  }
  const imgTag = (p, alt) => p.img ? `<img src="${esc(p.img)}" alt="${esc(alt)}" loading="lazy">` : `<img src="${BLANK}" alt="${esc(alt)}"${p.hasImg ? ` data-pic="${esc(p.code)}"` : ''}>`;

  /* ---------- product cards ---------- */
  const link = p => 'product.html?c=' + encodeURIComponent(p.code);
  const priceTag = p => priced(p) ? `<div class="price">${p.was ? `<s>${money(p.was)}</s>` : ''}${money(p.price)}<small>${esc(SITE.currency)}</small></div>` : '<div class="price ask">Ask for the price</div>';
  const CARE = { stainless:'Stainless steel keeps its colour with everyday wear. Rinse it with water and dry it with a soft cloth. Keep perfume and creams away from it, and store each piece on its own so the chains do not tangle.',
                 handmade:'Handmade pieces are delicate. Put them on last and take them off first. Keep them dry and away from perfume, and store them flat in their bag.' };
  const card = (p, i) => `
    <article class="card reveal" style="transition-delay:${Math.min(i, 7) * 60}ms">
      <a class="ph" href="${link(p)}">${imgTag(p, p.name)}${p.tag ? `<span class="badge">${esc(p.tag)}</span>` : ''}${p.was ? '<span class="badge offer">Offer</span>' : ''}</a>
      <div class="body">
        <h3><a href="${link(p)}">${esc(p.name)}</a></h3>
        <p>${esc(p.note || '')}</p>
        <div class="foot">${priceTag(p)}${p.sold ? '<button class="add" type="button" disabled>Sold out</button>' : `<button class="add" type="button" data-add="${esc(p.code)}">Add to order ${STAR}</button>`}</div>
      </div>
    </article>`;
  const pickItems = (source, count) => { const live = ITEMS.filter(p => !p.sold);
    const list = source === 'offers' ? live.filter(p => p.was) : source === 'stones' ? live.filter(p => p.stone) : CATN[source] ? live.filter(p => p.cat === source) : live;
    return list.slice(0, Math.max(1, Number(count) || 4)); };

  /* ---------- blocks ---------- */
  const lum = h => { const m = /^#([0-9a-f]{6})$/i.exec(h || ''); if (!m) return 1; const n = parseInt(m[1], 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) / 255; };
  const BG = {sand:'var(--sand)', cream:'var(--cream)', paper:'var(--paper)', teal:'var(--teal)', dark:'var(--night)'};
  const paras = v => String(v || '').split(/\n\s*\n/).filter(x => x.trim()).map(x => `<p>${esc(x.trim())}</p>`).join('');
  const head = (p, more) => (p.kicker || p.title || more) ? `<div class="sec-head"><div>${p.kicker ? `<div class="caps">${esc(p.kicker)}</div>` : ''}${p.title ? `<h2>${accent(p.title)}</h2>` : ''}</div>${more || ''}</div>` : '';
  const bpic = (b, key, fallback, alt) => b.props[key] ? `<img src="${BLANK}" alt="${esc(alt || '')}" data-pic="cms-b-${esc(b.id)}${key === 'pic' ? '' : '-' + key}">` : /^img\/[\w.-]+$/.test(fallback || '') ? `<img src="${esc(fallback)}" alt="${esc(alt || '')}" loading="lazy">` : '';
  const btn = (p, cls) => p.btn ? `<a class="btn ${cls}" href="${esc(href(p.link))}">${esc(p.btn)}</a>` : '';
  const TW = [[18,58,20,0],[10,64,31,1.1],[14,86,62,.6],[9,44,74,1.9],[12,76,16,2.4]].map(([w,x,y,d]) => `<i class="star" style="width:${w}px;height:${w}px;left:${x}%;top:${y}%;animation-delay:${d}s"></i>`).join('');
  const BLOCK = {
    banner: b => `<div class="banner" id="banner" aria-label="Featured"><div id="slides"></div><a class="cover" id="bCover" href="shop.html" hidden></a><div class="shade"></div><div class="sky" aria-hidden="true">${TW}</div>
      <div class="banner-in"><div class="caps kicker" id="bKicker"><i class="star"></i> </div><h1 class="slogan"><span class="ln"><span>${esc(b.props.l1 || '')}</span></span><span class="ln"><span>${esc(b.props.l2 || '')}</span></span></h1><p id="bText"></p>
      <div class="cta"><a class="btn sand" href="shop.html">Shop all ${STAR}</a><a class="btn ghost" id="bLink" href="story.html">Our story</a></div></div><div class="dots" id="dots"></div></div>`,
    marquee: b => `<div class="marquee" aria-hidden="true"><div class="track" data-words="${esc(b.props.words || '')}"></div></div>`,
    hero: b => { const p = b.props, im = bpic(b, 'pic', p.img, ''), body = `${p.kicker ? `<div class="caps">${esc(p.kicker)}</div>` : ''}${p.title ? `<h1>${accent(p.title)}</h1>` : ''}${p.text ? `<p>${esc(p.text)}</p>` : ''}${btn(p, 'fill')}`;
      if (p.layout === 'split') return `<div class="wrap split big">${im ? `<div class="pic reveal" data-pichost>${im}</div>` : ''}<div class="reveal d1">${body}</div></div>`;
      return im ? `<div class="hero2 ${p.layout === 'left' ? 'left' : 'center'}"><div class="hero2-bg">${im}</div><div class="shade2"></div><div class="wrap hero2-in">${body.replace('btn fill', 'btn sand')}</div></div>` : `<div class="wrap hero2-plain ${p.layout === 'left' ? 'left' : 'center'}">${body}</div>`; },
    text: b => `<div class="wrap narrow">${head(b.props)}<div class="prose reveal">${paras(b.props.text)}</div></div>`,
    imgtext: b => { const p = b.props, im = bpic(b, 'pic', p.img, ''); return `<div class="wrap split${p.side === 'right' ? ' flip' : ''}">${im ? `<div class="pic reveal" data-pichost>${im}</div>` : ''}<div class="reveal d1">${p.kicker ? `<div class="caps">${esc(p.kicker)}</div>` : ''}${p.title ? `<h2>${accent(p.title)}</h2>` : ''}${paras(p.text)}${btn(p, 'line')}</div></div>`; },
    cats: b => `<div class="wrap">${head(b.props, '<a class="more" href="shop.html">Shop all</a>')}<div class="cats">${CATS.map(([k, n, def], i) => { const im = bpic(b, k, def, ''); return im ? `<a class="cat reveal" href="${k}.html" style="transition-delay:${i * 70}ms">${im}<span>${n}</span></a>` : `<a class="cat none reveal" href="${k}.html" style="transition-delay:${i * 70}ms">${STAR}<span>${n}<br><small>coming soon</small></span></a>`; }).join('')}</div></div>`,
    products: b => `<div class="wrap">${head(b.props, `<a class="more" href="${CATN[b.props.source] ? b.props.source + '.html' : 'shop.html'}">See all</a>`)}<div class="grid four" data-grid data-source="${esc(b.props.source || 'new')}" data-count="${esc(b.props.count || '4')}"></div></div>`,
    steps: b => { const it = (b.props.items || []).filter(x => x && (x.title || x.text)).slice(0, 4); return `<div class="wrap">${head(b.props)}<div class="steps n${it.length}">${it.map((x, i) => `<div class="step reveal" style="transition-delay:${i * 90}ms"><div class="n">${NUMS[i]}</div><h3>${esc(x.title || '')}</h3><p>${esc(x.text || '')}</p></div>`).join('')}</div></div>`; },
    gallery: b => { const g = [1, 2, 3, 4, 5, 6].filter(n => b.props['g' + n]); return `<div class="wrap">${head(b.props)}<div class="gal n${g.length}">${g.map((n, i) => `<div class="gimg reveal" style="transition-delay:${i * 70}ms">${bpic(b, 'g' + n, '', '')}</div>`).join('')}</div></div>`; },
    quote: b => `<div class="wrap narrow quote reveal"><p class="q">${accent(b.props.text || '')}</p>${b.props.by ? `<span class="caps">${esc(b.props.by)}</span>` : ''}</div>`,
    cta: b => { const p = b.props; return `<div class="wrap"><div class="band reveal"><i class="star deco" aria-hidden="true"></i><div style="position:relative">${p.kicker ? `<div class="caps">${esc(p.kicker)}</div>` : ''}${p.title ? `<h2>${accent(p.title)}</h2>` : ''}${p.text ? `<p>${esc(p.text)}</p>` : ''}</div>${btn(p, 'ghost').replace('<a ', '<a style="position:relative" ')}</div></div>`; },
    bazaar: b => { const p = b.props, z = bazaar && bazaar.name ? bazaar : null; return `<div class="wrap"><div class="band reveal"><i class="star deco" aria-hidden="true"></i><div style="position:relative">${p.kicker ? `<div class="caps">${esc(p.kicker)}</div>` : ''}<h2>${z ? esc(z.name) : accent(p.title || '')}</h2><p>${z ? 'Come try the pieces on, and take one home the same day.' : esc(p.text || '')}</p><div class="meta">${z ? [z.date, z.place].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('') : ''}</div></div><a class="btn ghost" style="position:relative" href="#" data-ig target="_blank" rel="noopener" hidden>Follow on Instagram</a></div></div>`; },
    faq: b => `<div class="wrap narrow">${head(b.props)}<div class="acc reveal">${(b.props.items || []).filter(x => x && x.title).map(x => `<details><summary>${esc(x.title)}</summary><p>${esc(x.text || '')}</p></details>`).join('')}</div></div>`,
    spacer: b => `<div class="space ${esc(b.props.size || 'm')}"></div>`
  };
  function blockHTML(b){
    if (!b || !BLOCK[b.type] || b.off) return '';
    b = {id:String(b.id || ''), type:b.type, props:b.props || {}, style:b.style || {}};
    const s = b.style, custom = /^#[0-9a-f]{6}$/i.test(s.bgc || '') && s.bg === 'custom', bg = custom ? s.bgc : (BG[s.bg] || ''), dark = s.bg === 'teal' || s.bg === 'dark' || (custom && lum(s.bgc) < .5);
    const fg = /^#[0-9a-f]{6}$/i.test(s.fgc || '') && s.fg === 'custom' ? s.fgc : '';
    const flat = b.type === 'banner' || b.type === 'marquee' || (b.type === 'hero' && b.props.layout !== 'split');
    let css = ''; if (bg) css += `background:${bg};`; if (fg) css += `color:${fg};--blk-fg:${fg};`;
    if (b.type === 'marquee' && bg) css = `--mq:${bg};` + (fg ? `color:${fg};` : '');
    if ((b.type === 'cta' || b.type === 'bazaar') && bg) { css = `--band:${bg};` + (fg ? `--band-fg:${fg};` : dark ? '' : '--band-fg:var(--deep);'); }
    return `<section class="blk b-${b.type}${flat ? ' flat' : ''}${dark && b.type !== 'cta' && b.type !== 'bazaar' ? ' on-dark' : ''} pad-${/^[sml]$/.test(s.pad || '') ? s.pad : 'm'} al-${s.align === 'center' ? 'center' : 'left'}" style="${esc(css)}" data-blk="${esc(b.id)}">${BLOCK[b.type](b)}</section>`;
  }
  function pageBlocks(){
    const pv = CONTENT && Array.isArray(CONTENT.pv) ? CONTENT.pv : [];
    if (IS_HOME) { const h = pv.find(p => p.slug === 'home'); return {blocks: h && Array.isArray(h.blocks) && h.blocks.length ? h.blocks : DEFAULTS.home, page:h || null}; }
    const p = pv.find(x => x.slug === SLUG); return {blocks: p ? (p.blocks || []) : null, page:p || null};
  }
  function mount(){
    const host = $('#blocks'); if (!host) return;
    const {blocks, page} = pageBlocks();
    if (!IS_HOME) {
      if (!blocks) { host.innerHTML = loading ? '' : `<div class="wrap"><div class="empty" style="margin-block:40px">${STAR}<b>This page is not here</b><a class="btn fill" style="margin-top:16px" href="index.html">Back home</a></div></div>`; return; }
      document.title = (page.title || 'em.em') + ' — em.em';
    }
    stopBanner();
    host.innerHTML = blocks.map(blockHTML).join('');
    const first = blocks.find(b => b && !b.off);
    document.body.classList.toggle('tb', !!first && (first.type === 'banner' || (first.type === 'hero' && first.props && first.props.layout !== 'split' && (first.props.pic || first.props.img))));
    applyTheme(page && page.theme);
    document.querySelectorAll('.marquee .track').forEach(t => { const ws = String(t.dataset.words || '').split(',').map(x => x.trim()).filter(Boolean); if (!ws.length) { t.closest('.blk').hidden = true; return; } const run = ws.map(w => `<span class="caps">${esc(w)}${STAR}</span>`).join(''); t.innerHTML = run.repeat(Math.max(4, Math.ceil(28 / ws.length))); });
    initBanner(); paint(); setSocial(); hydrate(host); watch(); frame();
  }

  /* ---------- shop grids, product page ---------- */
  const grid = $('#grid'), pd = $('#pd'), rel = $('#rel');
  let pq = 1;
  function paintProduct(){
    if (loading) { pd.innerHTML = `<div class="empty" style="grid-column:1/-1">${STAR}<b>One moment</b>Bringing the piece closer.</div>`; return; }
    const code = QS.get('c') || '', p = ITEMS.find(x => x.code === code), relSec = rel.closest('section');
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
  function paint(){
    if (pd) paintProduct();
    if (grid) {
      const cat = document.body.dataset.cat || 'all', list = ITEMS.filter(p => cat === 'all' || (cat === 'stones' ? p.stone : p.cat === cat));
      grid.innerHTML = loading ? `<div class="empty">${STAR}<b>One moment</b>Laying the pieces on the table.</div>` : list.length ? list.map(card).join('')
        : `<div class="empty">${STAR}<b>Coming soon</b>We are still making these. Have a look at the rest of the pieces meanwhile.</div>`;
      const n = $('#howMany'); if (n) n.textContent = !loading && list.length ? (list.length === 1 ? '1 piece' : list.length + ' pieces') : '';
      hydrate(grid);
    }
    document.querySelectorAll('[data-grid]').forEach(g => { const f = loading ? [] : pickItems(g.dataset.source, g.dataset.count); g.innerHTML = f.map(card).join(''); const blk = g.closest('.blk'); if (blk) blk.hidden = !loading && !f.length; hydrate(g); });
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
  const bump = () => { const b = $('#count'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); };
  document.addEventListener('click', e => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) { const c = add.dataset.add; cart.set(c, (cart.get(c) || 0) + 1); save(); renderCart();
      add.classList.add('done'); add.innerHTML = 'Added ' + STAR; setTimeout(() => { add.classList.remove('done'); add.innerHTML = 'Add to order ' + STAR; }, 1300); bump(); toast('Added to your order'); return; }
    const pqb = t.closest('[data-pq]');
    if (pqb) { const p = ITEMS.find(x => x.code === QS.get('c')); const max = p && Number(p.left) > 0 ? Number(p.left) : 99; pq = Math.max(1, Math.min(max, pq + Number(pqb.dataset.pq))); $('#pq').textContent = pq; return; }
    const addn = t.closest('[data-addn]');
    if (addn) { const c = addn.dataset.addn; cart.set(c, (cart.get(c) || 0) + pq); save(); renderCart(); bump(); toast(pq > 1 ? `${pq} added to your order` : 'Added to your order'); return; }
    const q = t.closest('[data-q]');
    if (q) { const c = q.dataset.c, v = (cart.get(c) || 0) + Number(q.dataset.q); v > 0 ? cart.set(c, v) : cart.delete(c); save(); renderCart(); return; }
    if (t.closest('[data-open-order]')) return openDrawer(true);
    if (t.closest('#closeOrder') || t === $('#veil')) return openDrawer(false);
    const dot = t.closest('#dots button'); if (dot) goBanner(bn.btns.indexOf(dot));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { openDrawer(false); document.body.classList.remove('menu-open'); } });
  $('#send').addEventListener('click', () => {
    const {n, total, open} = renderCart(); if (!n) return;
    const num = String(SITE.whatsapp || '').replace(/\D/g, '');
    if (!num) { $('#hint').textContent = 'The WhatsApp number is not set yet.'; toast('WhatsApp number is not set yet'); return; }
    const lines = [...cart].map(([code, q]) => { const p = ITEMS.find(x => x.code === code); return `• ${q} × ${p.name} (${p.code})` + (priced(p) ? ` = ${money(q * p.price)} ${SITE.currency}` : ''); });
    const name = $('#custName').value.trim(), area = $('#custArea').value.trim();
    const tail = [open ? 'Please send me the prices.' : `Total: ${money(total)} ${SITE.currency}`]; if (name) tail.push('Name: ' + name); if (area) tail.push('Area: ' + area);
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(['Hello em.em ✦ I would like to order:', '', ...lines, '', ...tail].join('\n')), '_blank', 'noopener');
  });

  /* ---------- banner carousel ---------- */
  const B0 = Object.assign({effect:'wipe', seconds:6.5, slides:[]}, window.EMEM_BANNERS || {});
  const bn = {all:(B0.slides || []).filter(s => s && s.img), list:[], cur:-1, timer:0, dur:6500, effect:B0.effect, seconds:B0.seconds, slides:[], btns:[], el:null};
  function stopBanner(){ clearTimeout(bn.timer); bn.el = null; document.body.classList.remove('banner-light'); }
  function goBanner(i){
    const list = bn.list, banner = bn.el; if (!banner || !list.length) return;
    i = (i + list.length) % list.length; if (i === bn.cur) return;
    const s = list[i], first = bn.cur < 0, old = bn.cur; bn.cur = i;
    bn.slides.forEach((x, k) => { x.classList.toggle('first', first && k === i); x.classList.toggle('prev', k === old); x.classList.toggle('on', k === i); });
    bn.btns.forEach((b, k) => { b.classList.remove('on'); if (k === i) { void b.offsetWidth; b.style.setProperty('--dur', bn.dur + 'ms'); b.classList.add('on'); } });
    banner.classList.toggle('is-ready', !!s.ready); document.body.classList.toggle('banner-light', !!(s.ready && s.light));
    const cover = $('#bCover'); cover.hidden = !s.ready; cover.href = href(s.link); cover.setAttribute('aria-label', s.alt || 'Open');
    const set = () => { if (s.ready || !bn.el) return; $('#bKicker').lastChild.textContent = s.kicker || ''; $('#bText').textContent = s.text || ''; const l = $('#bLink'); l.textContent = s.label || 'See more'; l.href = href(s.link); };
    if (first || calm) set(); else { banner.classList.add('swap'); setTimeout(() => { set(); banner.classList.remove('swap'); }, 450); }
    clearTimeout(bn.timer); if (!calm && list.length > 1) bn.timer = setTimeout(() => goBanner(bn.cur + 1), bn.dur);
  }
  function initBanner(){
    const banner = $('#banner'); clearTimeout(bn.timer); bn.el = banner; if (!banner) return;
    bn.list = bn.all; bn.cur = -1; bn.dur = Math.max(3, Number(bn.seconds) || 6.5) * 1000;
    banner.dataset.effect = ['wipe', 'slide', 'fade'].includes(bn.effect) ? bn.effect : 'fade';
    $('#slides').innerHTML = bn.list.map((s, i) => `<div class="slide${s.ready ? ' ready' : ''}" style="--pos:${esc(s.pos || '50% 50%')}"><picture>${s.mobile ? `<source media="(max-width:720px)" srcset="${esc(s.mobile)}">` : ''}<img src="${esc(s.img)}" alt=""${i ? ' loading="lazy"' : ''}></picture></div>`).join('');
    bn.slides = [...banner.querySelectorAll('.slide')];
    $('#dots').innerHTML = bn.list.length > 1 ? bn.list.map((s, i) => `<button type="button" aria-label="Banner ${i + 1}"><i></i></button>`).join('') : '';
    bn.btns = [...$('#dots').children];
    let x0 = null;
    banner.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive:true});
    banner.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) goBanner(bn.cur + (dx < 0 ? 1 : -1)); }, {passive:true});
    goBanner(0);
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

  /* ---------- theme, settings, content ---------- */
  const FONTS = {'Lexend Deca':'', 'Poppins':'Poppins:wght@300;400;500', 'Montserrat':'Montserrat:wght@300;400;500', 'Jost':'Jost:wght@300;400;500', 'Nunito Sans':'Nunito+Sans:wght@300;400;600', 'Playfair Display':'Playfair+Display:wght@400;500', 'Cormorant Garamond':'Cormorant+Garamond:wght@400;500;600',
                 'Sacramento':'', 'Dancing Script':'Dancing+Script:wght@400;500', 'Great Vibes':'Great+Vibes', 'Parisienne':'Parisienne'};
  const loadedFonts = new Set();
  function useFont(name){ if (!FONTS[name] || loadedFonts.has(name)) return; loadedFonts.add(name); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + FONTS[name] + '&display=swap'; document.head.appendChild(l); }
  function applyTheme(pageTheme){
    const g = (CONTENT && CONTENT.theme) || {}, p = pageTheme || {}, root = document.documentElement.style, hex = v => /^#[0-9a-f]{6}$/i.test(v || '');
    for (const [k, key] of [['--sand', 'sand'], ['--teal', 'teal'], ['--deep', 'deep'], ['--night', 'night']]) { const v = hex(p[key]) ? p[key] : hex(g[key]) ? g[key] : ''; v ? root.setProperty(k, v) : root.removeProperty(k); }
    Number(g.logo) >= 80 && Number(g.logo) <= 220 ? root.setProperty('--logo-w', Number(g.logo) + 'px') : root.removeProperty('--logo-w');
    if (g.font in FONTS && g.font !== 'Lexend Deca') { useFont(g.font); root.setProperty('--sans', `"${g.font}",system-ui,sans-serif`); } else root.removeProperty('--sans');
    if (g.script in FONTS && g.script !== 'Sacramento') { useFont(g.script); root.setProperty('--script', `"${g.script}",cursive`); } else root.removeProperty('--script');
    const br = {pill:'999px', round:'12px', square:'2px'}[g.buttons]; br ? root.setProperty('--btn-r', br) : root.removeProperty('--btn-r');
    Number(g.corners) >= 0 && g.corners !== '' && g.corners != null ? root.setProperty('--card-r', Number(g.corners) + 'px') : root.removeProperty('--card-r');
  }
  function applySettings(s){
    if (!s) return;
    if (s.whatsapp) SITE.whatsapp = s.whatsapp;
    if (typeof s.instagram === 'string' && s.instagram) SITE.instagram = s.instagram;
    if (typeof s.facebook === 'string' && s.facebook) SITE.facebook = s.facebook;
    bazaar = s.bazaar && s.bazaar.show && s.bazaar.name ? s.bazaar : (SITE.nextBazaar || {});
    const bar = $('#announce'); if (bar) { bar.hidden = !(s.offerShow && s.offerText); bar.textContent = s.offerText || ''; }
    setSocial();
  }
  function applyContent(c){
    if (!c || typeof c !== 'object') return;
    CONTENT = c;
    const t = c.t || {}, fx = c.fx || {};
    document.querySelectorAll('[data-t]').forEach(el => { const v = t[el.dataset.t]; if (typeof v === 'string' && v.trim()) el.innerHTML = accent(v.trim()); });
    document.body.classList.toggle('no-reveal', fx.reveal === false); document.body.classList.toggle('no-zoom', fx.zoom === false);
    if (fx.effect) bn.effect = fx.effect; if (fx.seconds) bn.seconds = fx.seconds;
    const chapters = $('#chapters');
    if (chapters && Array.isArray(c.story) && c.story.length) {
      chapters.innerHTML = c.story.slice(0, 12).map((ch, n) => `<article class="chapter"><div class="txt reveal"><div class="no">${NUMS[n]}</div><h3>${esc(ch.title || '')}</h3><p>${esc(ch.text || '')}</p></div>
        ${ch.pic ? `<div class="art pic reveal d1"><img src="${BLANK}" alt="" data-pic="cms-story-${esc(ch.id)}"></div>` : /^img\/[\w.-]+$/.test(ch.img || '') ? `<div class="art pic reveal d1"><img src="${esc(ch.img)}" alt="" loading="lazy"></div>` : '<div class="art reveal d1"><span class="glyph">em . em</span></div>'}</article>`).join('');
      hydrate(chapters);
    }
    const pv = (Array.isArray(c.pv) ? c.pv : []).filter(p => p && p.slug !== 'home' && /^[a-z0-9-]+$/.test(p.slug || '') && p.title);
    document.querySelectorAll('[data-pg]').forEach(x => x.remove());
    const nav = $('.top nav'), soc = nav && nav.querySelector('.social');
    for (const p of pv) if (p.menu !== false && nav) { const a = document.createElement('a'); a.href = 'page.html?p=' + p.slug; a.textContent = p.title; a.dataset.pg = '1'; if ($('#blocks') && !IS_HOME && SLUG === p.slug) a.setAttribute('aria-current', 'page'); nav.insertBefore(a, soc); }
    const seo = c.seo || {};
    if (IS_HOME && seo.title) document.title = seo.title;
    if (IS_HOME && seo.desc) { const m = document.querySelector('meta[name="description"]'); if (m) m.content = seo.desc; }
    applyTheme(null);
    if ($('#blocks')) mount(); else { watch(); frame(); }
  }

  /* ---------- start ---------- */
  setSocial();
  if (!PREVIEW) { try { const c = JSON.parse(localStorage.getItem('emem.content') || 'null'); if (c) CONTENT = c; } catch (e) {} }
  loading = !!FS;
  if (CONTENT) applyContent(CONTENT); else if ($('#blocks')) mount();
  paint(); renderCart(); frame();
  function ready(){ loading = false; restore(); if ($('#blocks')) mount(); else paint(); renderCart(); }
  if (PREVIEW) {
    addEventListener('message', e => { const d = e.data; if (!d || d.type !== 'emem-preview') return; if (d.settings) applySettings(d.settings); if (Array.isArray(d.banners)) bn.all = d.banners.length ? d.banners : bn.all; if (d.content) applyContent(d.content); });
    try { parent.postMessage({type:'emem-preview-ready'}, '*'); } catch (e) {}
  }
  if (!FS) { ITEMS = LOCAL; ready(); }
  else {
    const siteDocs = get('site?pageSize=60').then(j => (j.documents || []).map(d => Object.assign({id:String(d.name || '').split('/').pop()}, obj(d.fields)))).catch(() => []);
    const own = siteDocs.then(ds => { const bs = ds.filter(d => d.type === 'banner' && (d.pic || /^data:image\//.test(d.img || ''))).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
      return Promise.all(bs.map(d => d.pic ? pic(d.pic) : Promise.resolve(d.img))).then(imgs => bs.map((d, k) => ({img:imgs[k], ready:!!d.ready, light:!!d.light, kicker:d.kicker || '', text:d.text || '', label:d.label || 'Shop now', link:d.link || 'shop.html', alt:d.kicker || d.text || 'Open'})).filter(x => x.img)); }).catch(() => []);
    Promise.all([listCatalog().catch(() => []), siteDocs, own]).then(([list, ds, banners]) => {
      const s = ds.find(d => d.id === 'settings') || {}, c = ds.find(d => d.id === 'content');
      const disc = Math.min(90, Math.max(0, Number(s.discount) || 0));
      ITEMS = list.filter(p => p && p.code).sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0)).map(p => { const full = Number(p.price) || 0, offer = Number(p.offer) || 0, now = offer > 0 && offer < full ? offer : disc && full ? Math.round(full * (1 - disc / 100)) : full; return {...p, price:now, was:now < full ? full : 0}; });
      if (!PREVIEW) { applySettings(s); if (banners.length) bn.all = banners;
        if (c) { CONTENT = c; try { localStorage.setItem('emem.content', JSON.stringify(c)); } catch (e) {} } else { CONTENT = null; try { localStorage.removeItem('emem.content'); } catch (e) {} } }
      loading = false; restore();
      if (CONTENT) applyContent(CONTENT); else if ($('#blocks')) mount(); else paint();
      paint(); renderCart();
    }).catch(ready);
  }
})();
