/* Compra Clara · aplicación web (SPA en JavaScript puro, datos guardados en el navegador) */
(() => {
  'use strict';
  const KEY = 'compraclara_state_v4';
  const clone = o => JSON.parse(JSON.stringify(o));
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => 'S/ ' + Number(n).toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const today = () => new Date().toISOString().slice(0, 10);
  const ICONS = { cam: 'i-cam', shoe: 'i-shoe', fridge: 'i-fridge', laptop: 'i-laptop', phone: 'i-phone', bike: 'i-bike', box: 'i-box' };
  const CAT_ICON = { 'Tecnología': 'laptop', 'Calzado': 'shoe', 'Electrodomésticos': 'fridge', 'Deporte': 'bike' };
  const icon = (ic, s = 60) => `<svg width="${s}" height="${s}"><use href="#${ICONS[ic] || 'i-box'}"/></svg>`;
  const ST = { v: ['Todo confirmado', 'v'], a: ['Con observaciones', 'a'], r: ['Defecto declarado', 'r'] };

  let S;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { const st = JSON.parse(raw); if (st.version === CC_SEED.version) return st; } } catch (e) {}
    return Object.assign(clone(CC_SEED), { orders: [], messages: [], cart: [{ pid: 'p1', qty: 1 }], favs: [], session: null, checks: {}, filters: null });
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar en este navegador (memoria llena)'); } }
  S = load();
  const me = () => S.users.find(u => u.id === S.session) || null;
  const userName = id => (S.users.find(u => u.id === id) || { nombre: 'Usuario' }).nombre;
  const prod = id => S.products.find(p => p.id === id);
  const statusOf = p => p.f.some(x => x[0] === 'r') ? 'r' : p.f.some(x => x[0] === 'a') ? 'a' : 'v';
  const active = () => S.products.filter(p => p.estado === 'activo');
  const cartCount = () => S.cart.reduce((a, c) => a + c.qty, 0);

  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2200); }
  function modal(html) { $('#mbody').innerHTML = html; $('#modal').classList.add('on'); const f = $('#mbody input, #mbody textarea, #mbody select'); if (f) setTimeout(() => f.focus(), 50); }
  function closeModal() { $('#modal').classList.remove('on'); }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  function needLogin(next) { if (me()) return false; toast('Inicia sesión para continuar'); go('#/login?next=' + encodeURIComponent(next)); return true; }
  function getProdImg(p, i = 0) {
    if (p.fotos && p.fotos[i]) return p.fotos[i];
    if (i === 0 && p.img) return p.img;
    return null;
  }
  function imgOrIcon(p, s = 60, i = 0) {
    const src = getProdImg(p, i);
    return src ? `<img src="${src}" alt="${esc(p.n)}">` : icon(p.ic, s);
  }
  function semDots(p) { return p.f.map(x => `<span class="dot ${x[0]}"></span>`).join(''); }
  function card(p) {
    const s = ST[statusOf(p)], fav = S.favs.includes(p.id);
    return `<div class="pcard" data-act="open" data-id="${p.id}" tabindex="0" role="link" aria-label="${esc(p.n)}">
      <div class="pimg"><span class="tag ${s[1]}"><span class="dot ${s[1]}"></span> ${s[0]}</span>
      <button class="fav ${fav ? 'on' : ''}" data-act="fav" data-id="${p.id}" aria-label="Guardar en favoritos"><svg width="16" height="16"><use href="#i-heart"/></svg></button>${imgOrIcon(p, 92)}</div>
      <div class="pbody"><div class="muted small">${esc(p.c)}</div><b>${esc(p.n)}</b>
      <div style="margin-top:4px"><span class="price">${money(p.p)}</span><span class="old">${money(p.o)}</span></div>
      <div class="sem">${semDots(p)}<span>Ficha Clara</span></div></div></div>`;
  }
  function q(name) { return new URLSearchParams(location.hash.split('?')[1] || '').get(name); }

  function renderNav(route) {
    $$('#links a').forEach(a => a.classList.toggle('on', a.dataset.nav === route));
    $('#links').classList.remove('open');
    const u = me();
    $('#navr').innerHTML = `
      <a class="iconbtn" href="#/carrito" aria-label="Carrito"><svg width="22" height="22"><use href="#i-cart"/></svg>${cartCount() ? `<b>${cartCount()}</b>` : ''}</a>
      ${u ? `<div class="userchip"><button class="row" data-act="umenu" style="gap:8px"><span class="av">${esc(u.nombre[0])}</span>${esc(u.nombre.split(' ')[0])} ▾</button>
        <div class="menu" id="umenu">
          ${u.rol === 'admin' ? '<a href="#/admin">Panel administrador</a>' : ''}
          <a href="#/perfil/compras">Mis compras</a><a href="#/perfil/publicaciones">Mis publicaciones</a>
          <a href="#/perfil/favoritos">Favoritos</a><a href="#/perfil/mensajes">Mensajes</a>
          <button data-act="logout">Cerrar sesión</button></div></div>`
        : `<a class="btn p" href="#/login">Ingresar</a>`}`;
  }

  const V = {};
  V.inicio = () => {
    const dest = active().filter(p => statusOf(p) !== 'r').slice(0, 4);
    const ej = prod('p1') || active()[0] || S.products[0];
    return `<section class="pg"><div class="hero"><div class="wrap"><div>
      <span class="tag" style="background:rgba(255,255,255,.18);color:#fff">Marketplace de seminuevos con información verificada</span>
      <h1 style="margin-top:16px">Compra seminuevos sabiendo exactamente qué compras</h1>
      <p>Cada publicación trae su ficha con semáforo, un checklist según el tipo de producto y fotos de evidencia. Nada de comprar a ciegas.</p>
      <div class="row"><a class="btn o" href="#/productos">Ver productos</a><a class="btn n" href="#/publicar">Publicar un producto</a></div></div>
      <div class="herocard"><div class="row between" style="margin-bottom:8px"><h3>Ficha Clara · ${esc(ej.n.split(' ').slice(0, 2).join(' '))}</h3><span class="tag c">Ejemplo</span></div>
      <div class="mini">${ej.f.slice(0, 4).map(r => `<div class="rw"><span><span class="dot ${r[0]}"></span>${esc(r[1])}</span><b>${esc(r[2].split(',')[0])}</b></div>`).join('')}</div>
      <a class="btn s full" style="margin-top:14px" href="#/producto/${ej.id}">Ver ficha completa</a></div></div></div>
      <div class="wrap"><div class="grid g3 lift">
        <div class="card"><span class="tag v"><span class="dot v"></span> Ficha con semáforo</span><h3 style="margin:10px 0 4px">Estado real a simple vista</h3><p class="muted">Verde lo confirmado, amarillo lo dudoso y rojo los defectos.</p></div>
        <div class="card"><span class="tag c"><svg width="14" height="14"><use href="#i-list"/></svg> Checklist por producto</span><h3 style="margin:10px 0 4px">Sabes qué revisar</h3><p class="muted">Pruebas guiadas para cámaras, zapatillas, electrodomésticos y más.</p></div>
        <div class="card"><span class="tag a"><svg width="14" height="14"><use href="#i-photo"/></svg> Guía de evidencias</span><h3 style="margin:10px 0 4px">Fotos que sí sirven</h3><p class="muted">El vendedor sube las fotos que importan: suela, etiqueta, pantalla.</p></div></div>
      <h2 style="margin-top:44px">Categorías</h2>
      <div class="grid g4" style="margin-top:14px">${Object.keys(CAT_ICON).map(c => `<a class="cat" href="#/productos?cat=${encodeURIComponent(c)}"><div class="ic">${icon(CAT_ICON[c], 34)}</div>${c}<div class="muted small" style="font-weight:500">${active().filter(p => p.c === c).length} productos</div></a>`).join('')}</div>
      <div class="row between" style="margin-top:44px;align-items:end"><div><h2>Destacados con ficha completa</h2><p class="muted">Productos con toda su información confirmada.</p></div><a class="btn o" href="#/productos">Ver todos</a></div>
      <div class="grid g4" style="margin-top:16px">${dest.map(card).join('')}</div>
      <h2 style="margin-top:48px">¿Cómo funciona?</h2>
      <div class="grid g3" style="margin-top:16px">
        <div class="card step"><div class="num">1</div><div><h3>Busca y filtra</h3><p class="muted">Filtra por categoría, precio y estado del semáforo.</p></div></div>
        <div class="card step"><div class="num">2</div><div><h3>Revisa la ficha y el checklist</h3><p class="muted">Confirma uso, reparaciones y defectos antes de decidir.</p></div></div>
        <div class="card step"><div class="num">3</div><div><h3>Compra con confianza</h3><p class="muted">Paga sabiendo qué está confirmado y qué falta preguntar.</p></div></div></div></div></section>`;
  };

  function getFilters() {
    const f = S.filters || { cats: Object.keys(CAT_ICON), sem: ['v', 'a', 'r'], max: 2000, q: '', sort: 'reciente' };
    const cat = q('cat'); if (cat) { f.cats = [cat]; }
    const qq = q('q'); if (qq !== null) f.q = qq;
    return f;
  }
  function filtered(f) {
    let list = active().filter(p => f.cats.includes(p.c) && f.sem.includes(statusOf(p)) && p.p <= f.max &&
      (!f.q || (p.n + ' ' + p.c).toLowerCase().includes(f.q.toLowerCase())));
    const so = { reciente: (a, b) => b.fecha.localeCompare(a.fecha), menor: (a, b) => a.p - b.p, mayor: (a, b) => b.p - a.p, ahorro: (a, b) => (b.o - b.p) / b.o - (a.o - a.p) / a.o };
    return list.sort(so[f.sort] || so.reciente);
  }
  V.productos = () => {
    const f = getFilters(); S.filters = f;
    const list = filtered(f);
    return `<section class="pg"><div class="wrap"><div class="pagehead"><div class="crumb"><a href="#/">Inicio</a> / Productos</div><h2>Productos seminuevos</h2><p class="muted">Todas las publicaciones incluyen ficha con semáforo y pasaron revisión.</p></div>
      <div class="layout"><aside class="card filters" aria-label="Filtros"><div class="row between"><h3>Filtros</h3><button class="small" style="color:var(--celeste);font-weight:700" data-act="clearf">Limpiar</button></div>
        <h4>Categoría</h4>${Object.keys(CAT_ICON).map(c => `<label class="chk-l"><input type="checkbox" data-f="cat" value="${c}" ${f.cats.includes(c) ? 'checked' : ''}> ${c}</label>`).join('')}
        <h4>Estado (semáforo)</h4>${['v', 'a', 'r'].map(s => `<label class="chk-l"><input type="checkbox" data-f="sem" value="${s}" ${f.sem.includes(s) ? 'checked' : ''}> <span class="dot ${s}"></span> ${ST[s][0]}</label>`).join('')}
        <h4>Precio máximo</h4><input type="range" min="100" max="2000" step="50" value="${f.max}" data-f="max" aria-label="Precio máximo"><div class="muted small" id="maxl">Hasta ${money(f.max)}</div></aside>
      <div><form class="toolbar" data-form="search" role="search"><input name="q" placeholder="Buscar: cámara, zapatillas, refrigeradora…" value="${esc(f.q)}" aria-label="Buscar"><select name="sort" data-f="sort" aria-label="Ordenar">
        <option value="reciente" ${f.sort === 'reciente' ? 'selected' : ''}>Más recientes</option><option value="menor" ${f.sort === 'menor' ? 'selected' : ''}>Precio: menor a mayor</option><option value="mayor" ${f.sort === 'mayor' ? 'selected' : ''}>Precio: mayor a menor</option><option value="ahorro" ${f.sort === 'ahorro' ? 'selected' : ''}>Mayor ahorro</option></select>
        <button class="btn p"><svg width="18" height="18"><use href="#i-search"/></svg>Buscar</button></form>
        <p class="muted small" style="margin-bottom:12px">${list.length} resultado${list.length === 1 ? '' : 's'}${f.q ? ` para «${esc(f.q)}»` : ''}</p>
        ${list.length ? `<div class="grid g3">${list.map(card).join('')}</div>` : `<div class="card empty"><svg width="48" height="48"><use href="#i-search"/></svg><h3>No hay productos con esos filtros</h3><p>Prueba con otra búsqueda o limpia los filtros.</p><button class="btn s" style="margin-top:12px" data-act="clearf">Limpiar filtros</button></div>`}
      </div></div></div></section>`;
  };

  V.producto = id => {
    const p = prod(id);
    if (!p || (p.estado !== 'activo' && !(me() && (me().id === p.seller || me().rol === 'admin')))) return `<section class="pg"><div class="wrap"><div class="card empty" style="margin-top:40px"><h3>Este producto no está disponible</h3><a class="btn p" style="margin-top:12px" href="#/productos">Ver productos</a></div></div></section>`;
    const s = ST[statusOf(p)], checks = S.checks[p.id] || [], done = checks.filter(Boolean).length;
    const ths = p.th.map((t, i) => {
      const src = getProdImg(p, i);
      return `<button class="thumb ${i ? '' : 'on'}" data-act="thumb" data-i="${i}">${src ? `<img src="${src}" alt="${esc(t)}">` : esc(t)}</button>`;
    }).join('');
    const sim = active().filter(x => x.c === p.c && x.id !== p.id).slice(0, 3);
    return `<section class="pg"><div class="wrap"><div class="pagehead" style="padding-bottom:16px"><div class="crumb"><a href="#/productos">Productos</a> / <a href="#/productos?cat=${encodeURIComponent(p.c)}">${esc(p.c)}</a> / ${esc(p.n)}</div>
      ${p.estado !== 'activo' ? `<span class="tag a">Vista previa · publicación ${esc(p.estado)}</span>` : ''}</div>
      <div class="det"><div><div class="gal"><div class="main" id="gmain">${imgOrIcon(p, 150, 0)}<span class="tag c" id="glbl">Foto: ${esc(p.th[0])}</span></div><div class="thumbs">${ths}</div></div>
        <div class="card" style="margin-top:22px"><h3>Checklist antes de pagar</h3><p class="muted small">Marca cada prueba cuando la hagas en el encuentro o por videollamada. Se guarda en tu navegador.</p>
          <div class="bar"><i id="bar" style="width:${p.k.length ? done / p.k.length * 100 : 0}%"></i></div>
          <div class="chk">${p.k.map((k, i) => `<label class="${checks[i] ? 'done' : ''}"><input type="checkbox" data-act="chk" data-i="${i}" ${checks[i] ? 'checked' : ''}> ${esc(k)}</label>`).join('')}</div>
          <div class="muted small" id="chkTxt">${done} de ${p.k.length} pruebas hechas${done < p.k.length ? ' · completa todas antes de pagar' : ' · ¡listo para decidir!'}</div></div></div>
      <div><div class="card"><div class="row between"><span class="tag ${s[1]}"><span class="dot ${s[1]}"></span> ${s[0]}</span>
          <button class="btn sm o" data-act="fav" data-id="${p.id}">${S.favs.includes(p.id) ? '♥ Guardado' : '♡ Guardar'}</button></div>
        <h2 style="margin-top:10px">${esc(p.n)}</h2><div><span class="price" style="font-size:30px">${money(p.p)}</span><span class="old">${money(p.o)} nuevo</span> <span class="tag v" style="margin-left:6px">Ahorras ${Math.round((p.o - p.p) / p.o * 100)} %</span></div>
        <div class="seller" style="margin-top:16px"><div class="av">${esc(userName(p.seller)[0])}</div><div><b>${esc(userName(p.seller))}</b><div class="muted small">Vendedor verificado · publicado el ${esc(p.fecha)}</div></div></div>
        <div class="row" style="margin-top:18px"><div class="qty" aria-label="Cantidad"><button data-act="dq" data-d="-1">−</button><span id="dqty">1</span><button data-act="dq" data-d="1">+</button></div>
          <button class="btn p" style="flex:1" data-act="add" data-id="${p.id}">Agregar al carrito</button></div>
        <div class="row" style="margin-top:10px"><button class="btn o" style="flex:1" data-act="ask" data-id="${p.id}">Preguntar al vendedor</button><button class="btn o" data-act="report" data-id="${p.id}">Reportar</button></div></div>
        <div class="card" style="margin-top:22px"><h3>Ficha Clara</h3><div class="ficha" style="margin-top:6px">${p.f.map(r => `<div class="fr"><span class="dot ${r[0]}"></span><b>${esc(r[1])}</b><span>${esc(r[2])}</span></div>`).join('')}</div></div>
        <div class="card" style="margin-top:22px"><h3>Preguntas sugeridas al vendedor</h3><p class="muted small" style="margin-bottom:10px">Basadas en lo que falta confirmar en la ficha.</p>
          <ul class="qs">${p.q.map((x, i) => `<li><span>${esc(x)}</span><span class="row" style="gap:10px"><button data-act="copyq" data-i="${i}">Copiar</button><button data-act="sendq" data-i="${i}" data-id="${p.id}">Enviar</button></span></li>`).join('')}</ul></div></div></div>
      ${sim.length ? `<h2 style="margin-top:44px">También en ${esc(p.c)}</h2><div class="grid g3" style="margin-top:14px">${sim.map(card).join('')}</div>` : ''}</div></section>`;
  };

  V.carrito = () => {
    const items = S.cart.map(c => ({ ...c, p: prod(c.pid) })).filter(c => c.p && c.p.estado === 'activo');
    if (items.length !== S.cart.length) { S.cart = items.map(({ pid, qty }) => ({ pid, qty })); save(); }
    const sub = items.reduce((a, c) => a + c.p.p * c.qty, 0), env = items.length ? 15 : 0;
    return `<section class="pg"><div class="wrap"><div class="pagehead"><div class="crumb"><a href="#/">Inicio</a> / Carrito</div><h2>Tu carrito</h2></div>
      ${!items.length ? `<div class="card empty"><svg width="48" height="48"><use href="#i-cart"/></svg><h3>Tu carrito está vacío</h3><p>Explora productos con ficha completa.</p><a class="btn p" style="margin-top:12px" href="#/productos">Ver productos</a></div>` :
      `<div class="grid" style="grid-template-columns:1.4fr .9fr;align-items:start"><div class="card">${items.map(c => `<div class="citem"><a class="ic" href="#/producto/${c.p.id}">${imgOrIcon(c.p, 52)}</a>
        <div><a href="#/producto/${c.p.id}"><b>${esc(c.p.n)}</b></a><div class="sem" style="margin-top:4px">${semDots(c.p)}<span>${esc(userName(c.p.seller))}</span></div>
        <div class="row" style="margin-top:8px"><div class="qty"><button data-act="cq" data-id="${c.pid}" data-d="-1" aria-label="Menos">−</button><span>${c.qty}</span><button data-act="cq" data-id="${c.pid}" data-d="1" aria-label="Más">+</button></div>
        <button class="muted small" style="text-decoration:underline" data-act="rm" data-id="${c.pid}">Quitar</button></div></div><span></span><span class="price">${money(c.p.p * c.qty)}</span></div>`).join('')}
        <div class="row" style="margin-top:16px"><a class="btn o" href="#/productos">Seguir comprando</a><button class="btn o" data-act="emptycart">Vaciar carrito</button></div></div>
      <div><div class="card sum"><h3 style="margin-bottom:8px">Resumen</h3><div class="sr2"><span>Subtotal</span><span>${money(sub)}</span></div><div class="sr2"><span>Envío coordinado</span><span>${money(env)}</span></div><div class="sr2 tot"><span>Total</span><span>${money(sub + env)}</span></div></div>
        <div class="card" style="margin-top:18px"><h3>¿Listo para pagar?</h3><p class="muted small" style="margin:4px 0 10px">Lo que está confirmado y lo que conviene revisar antes de pagar.</p>
        ${items.map(c => { const ch = S.checks[c.pid] || [], d = ch.filter(Boolean).length; const pend = c.p.f.filter(r => r[0] !== 'v');
          return `<div style="padding:8px 0;border-bottom:1px solid var(--borde)"><b class="small">${esc(c.p.n)}</b><div class="small muted">Checklist: ${d} de ${c.p.k.length} pruebas</div>${pend.length ? pend.map(r => `<div class="small row" style="gap:6px"><span class="dot ${r[0]}"></span>Revisar: ${esc(r[1])} — ${esc(r[2])}</div>`).join('') : '<div class="small row" style="gap:6px"><span class="dot v"></span>Todo confirmado</div>'}</div>`; }).join('')}
        <button class="btn p full" style="margin-top:14px" data-act="checkout">Continuar al pago</button></div></div></div>`}</div></section>`;
  };

  V.publicar = () => {
    if (needLogin('#/publicar')) return '';
    const cat = (S._pub && S._pub.c) || 'Calzado';
    const guides = CC_SEED.photoGuides[cat];
    return `<section class="pg"><div class="wrap"><div class="pagehead"><div class="crumb"><a href="#/">Inicio</a> / Publicar</div><h2>Publicar un producto</h2><p class="muted">Los campos con <span class="req">*</span> son obligatorios: así el comprador sabe exactamente qué compra.</p></div>
      <div class="grid" style="grid-template-columns:1.35fr .85fr;align-items:start"><form class="card" data-form="publicar" novalidate>
        <h3>1. Datos del producto</h3><div class="grid g2" style="gap:14px">
          <div><label class="l" for="fn">Nombre del producto <span class="req">*</span></label><input id="fn" name="n" placeholder="Ej.: Zapatillas Nike Air Max 90" data-pv><div class="errtxt">Escribe el nombre del producto.</div></div>
          <div><label class="l" for="fc">Categoría <span class="req">*</span></label><select id="fc" name="c" data-act="pubcat">${Object.keys(CAT_ICON).map(c => `<option ${c === cat ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div><label class="l" for="fp">Tu precio de venta (S/) <span class="req">*</span></label><input id="fp" name="p" type="number" min="1" placeholder="220" data-pv><div class="errtxt">Ingresa un precio mayor a 0.</div><div class="hint">Lo que vas a cobrar al comprador.</div></div>
          <div><label class="l" for="fo">Precio del producto nuevo en tienda (S/) <span class="req">*</span></label><input id="fo" name="o" type="number" min="1" placeholder="599" data-pv><div class="errtxt">El precio nuevo en tienda debe ser mayor que tu precio de venta: es lo que costaría comprarlo nuevo.</div><div class="hint">Cuánto cuesta hoy nuevo. Sirve para mostrar al comprador cuánto ahorra.</div></div></div>
        <h3 style="margin-top:24px">2. Ficha Clara (obligatoria)</h3>
        <label class="l">Tiempo de uso <span class="req">*</span></label><div class="radios">${['Menos de 6 meses', '6 a 12 meses', 'Más de 1 año'].map(x => `<label><input type="radio" name="uso" value="${x}" data-pv> ${x}</label>`).join('')}</div><div class="errtxt" data-err="uso">Elige el tiempo de uso.</div>
        <label class="l">¿Tuvo reparaciones? <span class="req">*</span></label><div class="radios"><label><input type="radio" name="rep" value="No" data-pv> No</label><label><input type="radio" name="rep" value="Sí" data-pv> Sí</label></div><div class="errtxt" data-err="rep">Indica si tuvo reparaciones.</div>
        <input name="repd" placeholder="Describe la reparación (qué se cambió y cuándo)" style="margin-top:8px;display:none" data-pv>
        <label class="l" for="fd">Defectos conocidos <span class="req">*</span></label><textarea id="fd" name="def" placeholder="Escribe «Ninguno» si no tiene defectos." data-pv></textarea><div class="errtxt">Describe los defectos o escribe «Ninguno».</div>
        <label class="l">¿Tiene boleta o caja original?</label><div class="radios">${['Caja y boleta', 'Solo caja', 'Ninguna'].map((x, i) => `<label><input type="radio" name="bol" value="${x}" ${i === 2 ? 'checked' : ''} data-pv> ${x}</label>`).join('')}</div>
        <h3 style="margin-top:24px">3. Fotos guiadas <span class="req">*</span></h3><p class="muted small">Para ${esc(cat.toLowerCase())} pedimos estas fotos. Mínimo 3. Toca un recuadro para elegir la foto desde tu equipo.</p>
        <div class="photos" style="margin-top:10px">${guides.map((g, i) => `<label class="ph" data-ph="${i}"><input type="file" accept="image/*" class="sr" data-act="photo" data-i="${i}"><div><svg width="24" height="24"><use href="#i-photo"/></svg><br>${esc(g)}</div></label>`).join('')}</div>
        <div class="errtxt" data-err="fotos">Sube al menos 3 fotos guiadas.</div>
        <label class="chk-l" style="margin-top:18px"><input type="checkbox" name="acepto"> Declaro que la información es real y acepto la revisión del administrador.</label><div class="errtxt" data-err="acepto">Debes aceptar para enviar.</div>
        <button class="btn p" style="margin-top:20px">Enviar a revisión</button></form>
      <div class="card" style="position:sticky;top:90px"><h3>Vista previa del semáforo</h3><p class="muted small" style="margin-bottom:8px">Así verá tu ficha el comprador. Se actualiza mientras escribes.</p><div class="ficha" id="pv"></div>
        <div class="tag c" style="margin-top:12px;white-space:normal">Un administrador revisa cada publicación antes de mostrarla</div></div></div></div></section>`;
  };
  function pubPreview() {
    const fm = $('form[data-form=publicar]'); if (!fm) return;
    const d = new FormData(fm), fotos = (S._pub && S._pub.fotos || []).filter(Boolean).length;
    const uso = d.get('uso'), rep = d.get('rep'), def = (d.get('def') || '').trim(), bol = d.get('bol');
    const rows = [
      [uso ? (uso === 'Más de 1 año' ? 'a' : 'v') : 'a', 'Tiempo de uso', uso || 'Sin completar'],
      [rep ? (rep === 'No' ? 'v' : 'a') : 'a', 'Reparaciones', rep ? (rep === 'No' ? 'Ninguna' : (d.get('repd') || 'Sí, sin detalle')) : 'Sin completar'],
      [def ? (/^ningun/i.test(def) ? 'v' : 'a') : 'a', 'Defectos', def || 'Sin completar'],
      [bol === 'Ninguna' ? 'a' : 'v', 'Boleta / caja', bol || '—'],
      [fotos >= 3 ? 'v' : 'a', 'Fotos', `${fotos} de 5`]];
    $('#pv').innerHTML = rows.map(r => `<div class="fr"><span class="dot ${r[0]}"></span><b>${esc(r[1])}</b><span>${esc(r[2])}</span></div>`).join('');
    fm.repd.style.display = rep === 'Sí' ? 'block' : 'none';
    if (fotos >= 3) { const fe = fm.querySelector('[data-err=fotos]'); if (fe) fe.classList.remove('on'); }
  }

  V.comunidad = () => {
    const t = q('t') || 'Todas';
    const list = S.posts.filter(p => t === 'Todas' || p.tipo === t);
    return `<section class="pg"><div class="wrap"><div class="pagehead"><div class="crumb"><a href="#/">Inicio</a> / Comunidad</div><h2>Comunidad Compra Clara</h2><p class="muted">Consejos, reseñas y preguntas de compradores y vendedores.</p></div>
      <div class="grid" style="grid-template-columns:1.3fr .7fr;align-items:start"><div>
        <form class="card" data-form="post"><h3>Comparte con la comunidad</h3><div class="row" style="margin-top:10px"><select name="tipo" style="width:150px" aria-label="Tipo"><option>Pregunta</option><option>Consejo</option><option>Reseña</option></select><input name="texto" placeholder="Ej.: ¿Qué reviso en una laptop seminueva?" aria-label="Texto"><button class="btn p">Publicar</button></div></form>
        <div class="tabsline">${['Todas', 'Pregunta', 'Consejo', 'Reseña'].map(x => `<a class="chip ${x === t ? 'on' : ''}" href="#/comunidad?t=${x}">${x === 'Todas' ? 'Todas' : x + (x === 'Pregunta' ? 's' : 's')}</a>`).join('')}</div>
        ${list.length ? list.map(p => `<div class="card post" style="margin-top:16px"><div class="av">${esc(p.autor[0])}</div><div style="flex:1"><b>${esc(p.autor)}</b> <span class="tag ${p.tipo === 'Pregunta' ? 'a' : p.tipo === 'Reseña' ? 'v' : 'c'}" style="margin-left:6px">${esc(p.tipo)}</span>
          ${p.stars ? `<div class="stars">${'★'.repeat(p.stars)}${'☆'.repeat(5 - p.stars)}</div>` : ''}<p style="margin-top:6px">${esc(p.texto)}</p>
          ${p.replies.map(r => `<div class="reply"><b>${esc(r.autor)}:</b> ${esc(r.texto)}</div>`).join('')}
          <div class="actions"><button data-act="replyopen" data-id="${p.id}">Responder (${p.replies.length})</button><button data-act="util" data-id="${p.id}" class="${(S.utilVotes || []).includes(p.id) ? 'on' : ''}">Útil · ${p.util}</button></div>
          <form data-form="reply" data-id="${p.id}" style="display:none;margin-top:10px" class="row"><input name="texto" placeholder="Escribe tu respuesta" aria-label="Respuesta"><button class="btn sm p">Enviar</button></form></div></div>`).join('') : `<div class="card empty" style="margin-top:16px">Todavía no hay publicaciones de este tipo.</div>`}</div>
      <div><div class="card"><h3>Guías rápidas</h3><div style="margin-top:10px;display:grid;gap:10px">${Object.entries(S.guides).map(([k, g]) => `<button class="tag c" style="padding:10px 12px;border-radius:10px;white-space:normal;text-align:left" data-act="guide" data-k="${k}">${esc(g.t)}</button>`).join('')}</div></div>
        <div class="card" style="margin-top:20px;background:var(--azul);color:#fff"><h3>¿Vendes algo?</h3><p style="opacity:.9;margin:6px 0 14px">Publica con ficha completa y vende más rápido.</p><a class="btn n" href="#/publicar">Publicar ahora</a></div></div></div></div></section>`;
  };

  V.nosotros = () => `<section class="pg"><div class="wrap"><div class="pagehead"><div class="crumb"><a href="#/">Inicio</a> / Nosotros</div><h2>Nosotros</h2></div>
    <div class="grid g2" style="align-items:center"><div><h1 style="font-size:36px">Que nadie compre un seminuevo a ciegas</h1><p class="muted" style="font-size:17px;margin-top:14px">Compra Clara nació de escuchar a personas que compraron seminuevos por internet y descubrieron fallas cuando ya habían pagado. Creamos un marketplace donde cada producto muestra su estado real antes de la compra.</p></div>
      <div class="grid g2"><div class="card"><span class="tag c">Misión</span><p style="margin-top:8px">Dar a compradores y vendedores información clara y verificable para comprar seminuevos con confianza.</p></div>
        <div class="card"><span class="tag c">Visión</span><p style="margin-top:8px">Ser el marketplace de seminuevos más confiable del Perú.</p></div>
        <div class="card"><span class="tag v">Economía circular</span><p style="margin-top:8px">Cada seminuevo vendido alarga la vida útil de un producto y evita un desecho.</p></div>
        <div class="card"><span class="tag a">Transparencia</span><p style="margin-top:8px">Ninguna publicación sin ficha, fotos guiadas y revisión.</p></div></div></div>
    <h2 style="margin-top:44px">Nuestro equipo</h2><div class="grid g4" style="margin-top:14px">${[['R', 'Rodrigo Pichilingue', 'var(--azul)'], ['B', 'Brando Vargas', 'var(--celeste)'], ['A', 'Aracely Porras', 'var(--naranja)'], ['G', 'Grisel Merino', 'var(--verde)']].map(m => `<div class="card center"><div class="av" style="margin:0 auto 10px;width:64px;height:64px;font-size:22px;background:${m[2]}">${m[0]}</div><b>${m[1]}</b><div class="muted small">Desarrollo de Sistemas · IDAT</div></div>`).join('')}</div>
    <div class="grid g2" style="margin-top:44px;align-items:start"><div><h2>Contáctanos</h2><p class="muted">¿Tienes una duda o una sugerencia? Escríbenos y te respondemos en menos de 24 horas.</p></div>
      <form class="card" data-form="contacto" novalidate><label class="l" for="cn">Nombre</label><input id="cn" name="nombre"><div class="errtxt">Escribe tu nombre.</div><label class="l" for="ce">Correo</label><input id="ce" name="email" type="email"><div class="errtxt">Escribe un correo válido.</div><label class="l" for="cm">Mensaje</label><textarea id="cm" name="msg"></textarea><div class="errtxt">Escribe tu mensaje.</div><button class="btn p" style="margin-top:14px">Enviar mensaje</button></form></div></div></section>`;

  V.login = () => {
    const tab = q('rol') === 'admin' ? 'admin' : 'cliente';
    return `<section class="pg"><div class="wrap"><div class="card authbox"><div class="logo" style="justify-content:center"><span class="mark"><svg width="20" height="20"><use href="#i-eye"/></svg></span>Compra Clara</div>
      <h2 class="center" style="margin-top:14px">Inicia sesión</h2>
      <div class="tabs"><button class="${tab === 'cliente' ? 'on' : ''}" data-act="ltab" data-t="cliente">Cliente</button><button class="${tab === 'admin' ? 'on' : ''}" data-act="ltab" data-t="admin">Administrador</button></div>
      <form data-form="login" data-rol="${tab}" novalidate><label class="l" for="le">Correo</label><input id="le" name="email" type="email" autocomplete="username"><div class="errtxt">Escribe tu correo.</div>
        <label class="l" for="lp">Contraseña</label><input id="lp" name="pass" type="password" autocomplete="current-password"><div class="errtxt" id="lerr">Correo o contraseña incorrectos.</div>
        <button class="btn p full" style="margin-top:20px">Ingresar como ${tab === 'admin' ? 'administrador' : 'cliente'}</button></form>
      <div class="demo"><b>Cuentas de prueba:</b><br>${tab === 'admin' ? 'admin@compraclara.pe · admin123' : 'camila@compraclara.pe · camila123'} <button style="color:var(--celeste);font-weight:700" data-act="filldemo" data-t="${tab}">Usar</button></div>
      ${tab === 'cliente' ? `<p class="muted center small" style="margin-top:14px">¿No tienes cuenta? <a href="#/registro${q('next') ? '?next=' + encodeURIComponent(q('next')) : ''}" style="color:var(--celeste);font-weight:700">Regístrate</a></p>` : ''}</div></div></section>`;
  };
  V.registro = () => `<section class="pg"><div class="wrap"><div class="card authbox"><h2 class="center">Crea tu cuenta</h2><p class="muted center small">Compra y vende seminuevos con información verificada.</p>
    <form data-form="registro" novalidate><label class="l" for="rn">Nombre y apellido</label><input id="rn" name="nombre"><div class="errtxt">Escribe tu nombre completo.</div>
    <label class="l" for="re">Correo</label><input id="re" name="email" type="email"><div class="errtxt" id="rerr">Escribe un correo válido.</div>
    <label class="l" for="rp">Contraseña</label><input id="rp" name="pass" type="password"><div class="errtxt">Mínimo 6 caracteres.</div>
    <label class="chk-l" style="margin-top:14px"><input type="checkbox" name="ok"> Acepto los términos y la política de privacidad.</label><div class="errtxt">Debes aceptar los términos.</div>
    <button class="btn p full" style="margin-top:18px">Crear cuenta</button></form><p class="muted center small" style="margin-top:14px">¿Ya tienes cuenta? <a href="#/login" style="color:var(--celeste);font-weight:700">Inicia sesión</a></p></div></div></section>`;

  V.perfil = tab => {
    if (needLogin('#/perfil/' + (tab || 'compras'))) return '';
    const u = me(); tab = tab || 'compras';
    const tabs = [['compras', 'Mis compras'], ['publicaciones', 'Mis publicaciones'], ['favoritos', 'Favoritos'], ['mensajes', 'Mensajes']];
    let body = '';
    if (tab === 'compras') {
      const os = S.orders.filter(o => o.uid === u.id);
      body = os.length ? `<div class="card"><table><thead><tr><th>Pedido</th><th>Productos</th><th>Total</th><th>Pago</th><th>Estado</th><th></th></tr></thead><tbody>${os.map(o => `<tr><td><b>${o.id.toUpperCase()}</b><div class="muted small">${o.fecha}</div></td><td>${o.items.map(i => esc(prod(i.pid) ? prod(i.pid).n : 'Producto') + ' ×' + i.qty).join('<br>')}</td><td>${money(o.total)}</td><td>${esc(o.pago)}</td><td><span class="tag ${o.estado === 'Entregado' ? 'v' : 'c'}">${esc(o.estado)}</span></td><td>${o.estado === 'Entregado' ? (o.resena ? '<span class="muted small">Reseña enviada</span>' : `<button class="btn sm s" data-act="review" data-id="${o.id}">Dejar reseña</button>`) : `<button class="btn sm g" data-act="received" data-id="${o.id}">Confirmar recepción</button>`}</td></tr>`).join('')}</tbody></table></div>` : `<div class="card empty"><h3>Aún no tienes compras</h3><a class="btn p" style="margin-top:12px" href="#/productos">Ver productos</a></div>`;
    } else if (tab === 'publicaciones') {
      const ps = S.products.filter(p => p.seller === u.id);
      body = `<div class="row between" style="margin-bottom:12px"><span class="muted">${ps.length} publicación(es)</span><a class="btn p sm" href="#/publicar">Nueva publicación</a></div>` + (ps.length ? `<div class="card"><table><thead><tr><th>Producto</th><th>Precio</th><th>Estado</th><th>Observación del administrador</th><th></th></tr></thead><tbody>${ps.map(p => `<tr><td><b>${esc(p.n)}</b><div class="muted small">${esc(p.c)} · ${p.fecha}</div></td><td>${money(p.p)}</td><td><span class="tag ${p.estado === 'activo' ? 'v' : p.estado === 'pendiente' ? 'a' : p.estado === 'vendido' ? 'x' : 'r'}">${esc(p.estado)}</span></td><td class="small">${esc(p.obs || '—')}</td><td class="row" style="gap:6px"><a class="btn sm o" href="#/producto/${p.id}">Ver</a>${p.estado === 'pendiente' || p.estado === 'observado' ? `<button class="btn sm o" data-act="askadmin" data-id="${p.id}">Escribir al administrador</button>` : ''}${p.estado === 'activo' ? `<button class="btn sm s" data-act="sold" data-id="${p.id}">Marcar vendido</button>` : ''}${p.estado === 'observado' ? `<button class="btn sm g" data-act="resend" data-id="${p.id}">Ya corregí: reenviar</button>` : ''}${p.estado !== 'vendido' ? `<button class="btn sm d" data-act="delpub" data-id="${p.id}">Eliminar</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="card empty"><h3>No tienes publicaciones</h3></div>`);
    } else if (tab === 'favoritos') {
      const fs = S.favs.map(prod).filter(p => p && p.estado === 'activo');
      body = fs.length ? `<div class="grid g3">${fs.map(card).join('')}</div>` : `<div class="card empty"><h3>No tienes favoritos</h3><p>Toca el corazón de un producto para guardarlo.</p></div>`;
    } else {
      const ms = S.messages.filter(m => m.from === u.id || m.to === u.id).slice().reverse();
      body = ms.length ? ms.map(m => `<div class="card" style="margin-bottom:12px"><div class="row between"><b>${m.from === u.id ? 'Para ' + esc(userName(m.to)) : 'De ' + esc(userName(m.from))}</b><span class="muted small">${m.fecha}</span></div><div class="muted small">Sobre: ${esc(prod(m.pid) ? prod(m.pid).n : 'producto')}</div><p style="margin-top:6px">${esc(m.texto)}</p>${m.resp ? `<div class="reply"><b>Respuesta:</b> ${esc(m.resp)}</div>` : (m.to === u.id ? `<form class="row" data-form="msgreply" data-id="${m.id}" style="margin-top:8px"><input name="texto" placeholder="Responder" aria-label="Responder"><button class="btn sm p">Enviar</button></form>` : '<div class="muted small" style="margin-top:6px">Esperando respuesta del vendedor</div>')}</div>`).join('') : `<div class="card empty"><h3>Sin mensajes</h3><p>Cuando preguntes algo a un vendedor aparecerá aquí.</p></div>`;
    }
    return `<section class="pg"><div class="wrap"><div class="pagehead"><div class="crumb"><a href="#/">Inicio</a> / Mi cuenta</div><h2>Hola, ${esc(u.nombre.split(' ')[0])}</h2><div class="ptabs">${tabs.map(t => `<a class="chip ${t[0] === tab ? 'on' : ''}" href="#/perfil/${t[0]}">${t[1]}</a>`).join('')}</div></div>${body}</div></section>`;
  };

  V.admin = tab => {
    const u = me();
    if (!u || u.rol !== 'admin') { toast('Ingresa como administrador'); go('#/login?rol=admin'); return ''; }
    tab = tab || 'resumen';
    const pend = S.products.filter(p => p.estado === 'pendiente'), openR = S.reports.filter(r => r.estado === 'abierto');
    const act = active(), full = act.filter(p => p.f.every(x => x[0] !== 'a' || x[1] !== 'Fotos de evidencia')).length;
    const pendRows = list => list.length ? `<table><thead><tr><th>Producto</th><th>Vendedor</th><th>Ficha</th><th>Fotos</th><th>Acción</th></tr></thead><tbody>${list.map(p => { const fe = p.f.find(x => x[1].startsWith('Foto')); return `<tr><td><a href="#/producto/${p.id}"><b>${esc(p.n)}</b></a><div class="muted small">${esc(p.c)} · ${money(p.p)}</div></td><td>${esc(userName(p.seller))}</td><td><span class="tag ${statusOf(p) === 'r' ? 'r' : statusOf(p) === 'a' ? 'a' : 'v'}">${ST[statusOf(p)][0]}</span></td><td>${esc(fe ? fe[2] : '—')}</td><td class="row" style="gap:6px"><button class="btn sm g" data-act="approve" data-id="${p.id}">Aprobar</button><button class="btn sm d" data-act="observe" data-id="${p.id}">Observar</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">No hay publicaciones pendientes. ¡Todo al día!</p>';
    const repRows = list => list.length ? `<table><thead><tr><th>Publicación</th><th>Motivo</th><th>Estado</th><th></th></tr></thead><tbody>${list.map(r => `<tr><td>${esc(prod(r.pid) ? prod(r.pid).n : '—')}</td><td>${esc(r.motivo)}</td><td><span class="tag ${r.estado === 'abierto' ? 'r' : 'v'}">${r.estado === 'abierto' ? 'Abierto' : 'Resuelto'}</span></td><td>${r.estado === 'abierto' ? `<button class="btn sm g" data-act="resolve" data-id="${r.id}">Marcar resuelto</button>` : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Sin reportes.</p>';
    let body;
    if (tab === 'resumen') body = `<h2>Resumen</h2><p class="muted">Estado del marketplace en tiempo real.</p>
      <div class="grid g4" style="margin-top:18px"><div class="card kpi"><div class="muted">Pendientes de revisión</div><div class="n">${pend.length}</div></div><div class="card kpi"><div class="muted">Publicaciones activas</div><div class="n">${act.length}</div></div><div class="card kpi"><div class="muted">Con fotos completas</div><div class="n">${act.length ? Math.round(full / act.length * 100) : 0} %</div></div><div class="card kpi"><div class="muted">Reportes abiertos</div><div class="n" style="color:var(--rojo)">${openR.length}</div></div></div>
      <div class="card" style="margin-top:22px"><h3 style="margin-bottom:8px">Publicaciones pendientes</h3>${pendRows(pend)}</div><div class="card" style="margin-top:22px"><h3 style="margin-bottom:8px">Reportes de usuarios</h3>${repRows(S.reports)}</div>`;
    else if (tab === 'publicaciones') body = `<h2>Publicaciones</h2><div class="card" style="margin-top:14px"><h3 style="margin-bottom:8px">Pendientes</h3>${pendRows(pend)}</div><div class="card" style="margin-top:22px"><h3 style="margin-bottom:8px">Todas</h3><table><thead><tr><th>Producto</th><th>Vendedor</th><th>Estado</th><th></th></tr></thead><tbody>${S.products.map(p => `<tr><td><a href="#/producto/${p.id}">${esc(p.n)}</a></td><td>${esc(userName(p.seller))}</td><td><span class="tag ${p.estado === 'activo' ? 'v' : p.estado === 'pendiente' ? 'a' : 'x'}">${esc(p.estado)}</span></td><td>${p.estado === 'activo' ? `<button class="btn sm d" data-act="hide" data-id="${p.id}">Ocultar</button>` : p.estado === 'oculto' ? `<button class="btn sm g" data-act="approve" data-id="${p.id}">Reactivar</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    else if (tab === 'mensajes') { const am = S.messages.filter(m => m.to === 'admin').slice().reverse(); body = `<h2>Mensajes de vendedores</h2><p class="muted">Consultas sobre la revisión de sus publicaciones.</p>` + (am.length ? am.map(m => `<div class="card" style="margin-top:14px"><div class="row between"><b>De ${esc(userName(m.from))}</b><span class="muted small">${m.fecha}</span></div><div class="muted small">Publicación: ${esc(prod(m.pid) ? prod(m.pid).n : '—')}</div><p style="margin-top:6px">${esc(m.texto)}</p>${m.resp ? `<div class="reply"><b>Tu respuesta:</b> ${esc(m.resp)}</div>` : `<form class="row" data-form="msgreply" data-id="${m.id}" style="margin-top:8px"><input name="texto" placeholder="Responder al vendedor" aria-label="Responder"><button class="btn sm p">Responder</button></form>`}</div>`).join('') : '<div class="card" style="margin-top:14px"><p class="muted">No hay mensajes de vendedores.</p></div>'); }
    else if (tab === 'usuarios') body = `<h2>Usuarios</h2><div class="card" style="margin-top:14px"><table><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Publicaciones</th><th>Compras</th></tr></thead><tbody>${S.users.map(x => `<tr><td><b>${esc(x.nombre)}</b></td><td>${esc(x.email)}</td><td><span class="tag ${x.rol === 'admin' ? 'a' : 'c'}">${x.rol}</span></td><td>${S.products.filter(p => p.seller === x.id).length}</td><td>${S.orders.filter(o => o.uid === x.id).length}</td></tr>`).join('')}</tbody></table></div>`;
    else body = `<h2>Reportes</h2><div class="card" style="margin-top:14px">${repRows(S.reports)}</div>`;
    const side = [['resumen', 'Resumen', 0], ['publicaciones', 'Publicaciones', pend.length], ['usuarios', 'Usuarios', 0], ['reportes', 'Reportes', openR.length], ['mensajes', 'Mensajes', S.messages.filter(m => m.to === 'admin' && !m.resp).length]];
    return `<section class="admin"><div class="side"><div style="font-weight:800;font-size:18px;margin-bottom:22px">Panel administrador</div>${side.map(s => `<a href="#/admin/${s[0]}" class="${s[0] === tab ? 'on' : ''}">${s[1]}${s[2] ? `<b>${s[2]}</b>` : ''}</a>`).join('')}<a href="#/">← Volver a la tienda</a></div><div class="amain">${body}</div></section>`;
  };

  function render() {
    const h = location.hash.replace(/^#\/?/, '').split('?')[0];
    const [r, a] = h.split('/');
    const route = r || 'inicio';
    const map = { inicio: () => V.inicio(), productos: () => V.productos(), producto: () => V.producto(a), carrito: () => V.carrito(), publicar: () => V.publicar(), comunidad: () => V.comunidad(), nosotros: () => V.nosotros(), login: () => V.login(), registro: () => V.registro(), perfil: () => V.perfil(a), admin: () => V.admin(a) };
    const html = (map[route] || (() => `<section class="pg"><div class="wrap"><div class="card empty" style="margin-top:40px"><h3>Página no encontrada</h3><a class="btn p" style="margin-top:12px" href="#/">Ir al inicio</a></div></div></section>`))();
    if (html === '' && !['publicar', 'perfil', 'admin'].includes(route)) return;
    closeModal();
    if (html !== '') { $('#app').innerHTML = html; window.scrollTo(0, 0); }
    document.querySelector('footer').style.display = route === 'admin' ? 'none' : '';
    renderNav(route);
    if (route === 'publicar') { S._pub = S._pub || { c: 'Calzado', fotos: [] }; pubPreview(); restorePhotos(); }
    document.title = 'Compra Clara · ' + ({ inicio: 'Inicio', productos: 'Productos', producto: (prod(a) || {}).n || 'Producto', carrito: 'Carrito', publicar: 'Publicar', comunidad: 'Comunidad', nosotros: 'Nosotros', login: 'Ingresar', registro: 'Registro', perfil: 'Mi cuenta', admin: 'Administrador' }[route] || 'Compra Clara');
  }
  window.addEventListener('hashchange', render);

  function validate(fm, rules) {
    let ok = true;
    for (const [name, test] of Object.entries(rules)) {
      const el = fm.elements[name]; const okk = test(el);
      const box = el && el.nodeType ? el : null;
      let err = fm.querySelector(`[data-err="${name}"]`);
      if (!err && box) { const base = box.type === 'checkbox' ? box.closest('label') : box; const sib = base.nextElementSibling; if (sib && sib.classList.contains('errtxt')) err = sib; }
      if (box && box.tagName) box.classList.toggle('err', !okk);
      if (err) err.classList.toggle('on', !okk);
      if (!okk) ok = false;
    }
    return ok;
  }
  const filled = el => el && el.value && el.value.trim().length > 0;
  const radioOk = el => el && el.value;

  function restorePhotos() { (S._pub.fotos || []).forEach((src, i) => { if (src) setPhoto(i, src); }); }
  function setPhoto(i, src) { const ph = document.querySelector(`.ph[data-ph="${i}"]`); if (!ph) return; ph.classList.add('ok'); ph.querySelector('div').outerHTML = `<img src="${src}" alt="Foto ${i + 1}"><span class="lbl">✓ ${esc(CC_SEED.photoGuides[S._pub.c][i])}</span><div style="display:none"></div>`; }
  function shrink(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 480 / Math.max(im.width, im.height)); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.72)); }; im.onerror = rej; im.src = r.result; }; r.onerror = rej; r.readAsDataURL(file); }); }

  function checkoutModal() {
    const items = S.cart.map(c => ({ ...c, p: prod(c.pid) })).filter(c => c.p);
    const total = items.reduce((a, c) => a + c.p.p * c.qty, 0) + 15;
    const pendCheck = items.filter(c => (S.checks[c.pid] || []).filter(Boolean).length < c.p.k.length);
    modal(`<h2>Confirmar compra</h2><p class="muted small">Total a pagar: <b>${money(total)}</b></p>
      ${pendCheck.length ? `<div class="tag a" style="white-space:normal;margin-top:10px;padding:10px">Aún no completas el checklist de: ${pendCheck.map(c => esc(c.p.n)).join(', ')}. Puedes seguir, pero te recomendamos revisarlo al recibir.</div>` : ''}
      <form data-form="checkout" novalidate><label class="l" for="kd">Dirección o punto de encuentro</label><input id="kd" name="dir" placeholder="Ej.: Av. Arequipa 1234, Lince"><div class="errtxt">Escribe una dirección.</div>
      <label class="l" for="kt">Teléfono</label><input id="kt" name="tel" placeholder="9 dígitos" inputmode="numeric"><div class="errtxt">Escribe un celular de 9 dígitos.</div>
      <label class="l">Método de pago</label><div class="radios"><label><input type="radio" name="pago" value="Yape / Plin" checked> Yape / Plin</label><label><input type="radio" name="pago" value="Tarjeta"> Tarjeta</label><label><input type="radio" name="pago" value="Contraentrega"> Contraentrega</label></div>
      <p class="hint">Pago simulado: es un prototipo académico, no se realiza ningún cobro.</p>
      <button class="btn p full" style="margin-top:16px">Pagar ${money(total)}</button></form>`);
  }

  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-act]');
    if (!e.target.closest('.userchip')) { const m = $('#umenu'); if (m) m.classList.remove('on'); }
    if (e.target === $('#modal')) { closeModal(); return; }
    if (!t) return;
    const a = t.dataset.act, id = t.dataset.id;
    if (t.tagName === 'INPUT' && t.type === 'file') return;
    if (t.tagName === 'INPUT' && t.type === 'checkbox' && a !== 'chk') return;
    switch (a) {
      case 'burger': $('#links').classList.toggle('open'); break;
      case 'umenu': $('#umenu').classList.toggle('on'); break;
      case 'logout': S.session = null; save(); toast('Sesión cerrada'); go('#/'); break;
      case 'close': closeModal(); break;
      case 'reset': if (confirmBox('¿Restablecer todos los datos de prueba? Se borrarán compras, publicaciones y mensajes nuevos.', 'Restablecer', 'doreset')) {} break;
      case 'doreset': try { localStorage.removeItem(KEY); } catch (x) {} S = load(); closeModal(); toast('Datos de prueba restablecidos'); go('#/'); break;
      case 'open': if (e.target.closest('[data-act=fav]')) return; go('#/producto/' + id); break;
      case 'fav': e.stopPropagation(); { const i = S.favs.indexOf(id); if (i >= 0) { S.favs.splice(i, 1); toast('Quitado de favoritos'); } else { S.favs.push(id); toast('Guardado en favoritos'); } save(); render(); } break;
      case 'clearf': S.filters = null; go('#/productos'); render(); break;
      case 'thumb': { const p = prod(location.hash.split('/')[2]); const i = +t.dataset.i; $$('.thumb').forEach(x => x.classList.toggle('on', x === t)); $('#gmain').innerHTML = imgOrIcon(p, 150, i) + `<span class="tag c">Foto: ${esc(p.th[i])}</span>`; } break;
      case 'chk': { const pid = location.hash.split('/')[2], p = prod(pid); const arr = S.checks[pid] || []; arr[+t.dataset.i] = t.checked; S.checks[pid] = arr; save(); t.closest('label').classList.toggle('done', t.checked); const d = arr.filter(Boolean).length; $('#bar').style.width = d / p.k.length * 100 + '%'; $('#chkTxt').textContent = `${d} de ${p.k.length} pruebas hechas` + (d < p.k.length ? ' · completa todas antes de pagar' : ' · ¡listo para decidir!'); if (d === p.k.length) toast('¡Checklist completo!'); } break;
      case 'dq': { const el = $('#dqty'); el.textContent = Math.max(1, Math.min(5, +el.textContent + +t.dataset.d)); } break;
      case 'add': { const qn = +($('#dqty') || { textContent: 1 }).textContent; const c = S.cart.find(x => x.pid === id); if (c) c.qty = Math.min(5, c.qty + qn); else S.cart.push({ pid: id, qty: qn }); save(); renderNav('producto'); toast('Agregado al carrito'); modal(`<div class="center"><div class="okc"><svg width="34" height="34"><use href="#i-check"/></svg></div><h2>Agregado al carrito</h2><p class="muted" style="margin:6px 0 18px">${esc(prod(id).n)} ×${qn}</p><div class="row" style="justify-content:center"><button class="btn o" data-act="close">Seguir viendo</button><a class="btn p" href="#/carrito" data-act="close">Ir al carrito</a></div></div>`); } break;
      case 'askadmin': if (needLogin(location.hash)) return; modal(`<h2>Escribir al administrador</h2><p class="muted small">Revisión de: ${esc(prod(id).n)} · estado ${esc(prod(id).estado)}</p><form data-form="askadmin" data-id="${id}" novalidate><label class="l" for="adq">Tu consulta</label><textarea id="adq" name="texto" placeholder="Ej.: ¿Qué foto me falta para que aprueben mi publicación?"></textarea><div class="errtxt">Escribe tu consulta.</div><button class="btn p full" style="margin-top:14px">Enviar al administrador</button></form>`); break;
      case 'ask': if (needLogin(location.hash)) return; modal(`<h2>Preguntar al vendedor</h2><p class="muted small">${esc(prod(id).n)} · ${esc(userName(prod(id).seller))}</p><form data-form="ask" data-id="${id}" novalidate><label class="l" for="aq">Tu pregunta</label><textarea id="aq" name="texto" placeholder="Escribe tu pregunta"></textarea><div class="errtxt">Escribe tu pregunta.</div><button class="btn p full" style="margin-top:14px">Enviar pregunta</button></form>`); break;
      case 'sendq': if (needLogin(location.hash)) return; { const p = prod(id); S.messages.push({ id: uid('m'), from: me().id, to: p.seller, pid: id, texto: p.q[+t.dataset.i], fecha: today() }); save(); toast('Pregunta enviada al vendedor. La verás en Mensajes.'); } break;
      case 'copyq': { const p = prod(location.hash.split('/')[2]); const txt = p.q[+t.dataset.i]; try { await navigator.clipboard.writeText(txt); toast('Pregunta copiada'); } catch (x) { toast('Copia este texto: ' + txt); } } break;
      case 'report': if (needLogin(location.hash)) return; modal(`<h2>Reportar publicación</h2><form data-form="report" data-id="${id}" novalidate><label class="l" for="rm">Motivo</label><select id="rm" name="motivo"><option>Las fotos no corresponden al producto</option><option>La ficha tiene información falsa</option><option>Precio distinto al acordado</option><option>Posible estafa</option><option>Otro</option></select><label class="l" for="rd">Detalle (opcional)</label><textarea id="rd" name="det"></textarea><button class="btn d full" style="margin-top:14px">Enviar reporte</button></form>`); break;
      case 'cq': { const c = S.cart.find(x => x.pid === id); c.qty = Math.max(1, Math.min(5, c.qty + +t.dataset.d)); save(); render(); } break;
      case 'rm': S.cart = S.cart.filter(x => x.pid !== id); save(); toast('Producto quitado'); render(); break;
      case 'emptycart': confirmBox('¿Vaciar el carrito?', 'Vaciar', 'doempty'); break;
      case 'doempty': S.cart = []; save(); closeModal(); render(); break;
      case 'checkout': if (needLogin('#/carrito')) return; checkoutModal(); break;
      case 'pubcat': break;
      case 'guide': { const g = S.guides[t.dataset.k]; modal(`<h2>${esc(g.t)}</h2><ol style="margin:12px 0 0 20px;display:grid;gap:8px">${g.b.map(x => `<li>${esc(x)}</li>`).join('')}</ol><button class="btn p full" style="margin-top:18px" data-act="close">Entendido</button>`); } break;
      case 'replyopen': { const f = document.querySelector(`form[data-form=reply][data-id="${id}"]`); f.style.display = f.style.display === 'none' ? 'flex' : 'none'; if (f.style.display === 'flex') f.texto.focus(); } break;
      case 'util': { S.utilVotes = S.utilVotes || []; const p = S.posts.find(x => x.id === id); if (S.utilVotes.includes(id)) { S.utilVotes = S.utilVotes.filter(x => x !== id); p.util--; } else { S.utilVotes.push(id); p.util++; } save(); render(); } break;
      case 'ltab': go('#/login' + (t.dataset.t === 'admin' ? '?rol=admin' : (q('next') ? '?next=' + encodeURIComponent(q('next')) : ''))); break;
      case 'filldemo': { const f = $('form[data-form=login]'); if (t.dataset.t === 'admin') { f.email.value = 'admin@compraclara.pe'; f.pass.value = 'admin123'; } else { f.email.value = 'camila@compraclara.pe'; f.pass.value = 'camila123'; } } break;
      case 'received': { const o = S.orders.find(x => x.id === id); o.estado = 'Entregado'; save(); toast('Recepción confirmada'); render(); } break;
      case 'review': modal(`<h2>Deja tu reseña</h2><p class="muted small">Tu opinión ayuda a otros compradores.</p><form data-form="review" data-id="${id}"><div class="starpick row" style="gap:2px;margin:10px 0">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-act="star" data-n="${n}" class="${n <= 5 ? 'on' : ''}">★</button>`).join('')}</div><input type="hidden" name="stars" value="5"><textarea name="texto" placeholder="¿La ficha coincidió con el producto?"></textarea><button class="btn p full" style="margin-top:14px">Publicar reseña</button></form>`); break;
      case 'star': { const n = +t.dataset.n; $$('.starpick button').forEach((b, i) => b.classList.toggle('on', i < n)); $('form[data-form=review]').stars.value = n; } break;
      case 'resend': { const p = prod(id); p.estado = 'pendiente'; p.obs = ''; save(); toast('Publicación reenviada a revisión'); render(); } break;
      case 'sold': { prod(id).estado = 'vendido'; save(); toast('Marcado como vendido'); render(); } break;
      case 'delpub': confirmBox('¿Eliminar esta publicación?', 'Eliminar', 'dodel', id); break;
      case 'dodel': S.products = S.products.filter(p => p.id !== id); save(); closeModal(); toast('Publicación eliminada'); render(); break;
      case 'approve': { const p = prod(id); p.estado = 'activo'; p.obs = ''; save(); toast('Publicación aprobada: ya aparece en Productos'); render(); } break;
      case 'hide': { prod(id).estado = 'oculto'; save(); toast('Publicación ocultada'); render(); } break;
      case 'observe': modal(`<h2>Observar publicación</h2><p class="muted small">${esc(prod(id).n)}</p><form data-form="observe" data-id="${id}" novalidate><label class="l" for="oo">¿Qué debe corregir el vendedor?</label><textarea id="oo" name="obs" placeholder="Ej.: Falta la foto de la etiqueta"></textarea><div class="errtxt">Escribe la observación.</div><button class="btn d full" style="margin-top:14px">Enviar observación</button></form>`); break;
      case 'resolve': { S.reports.find(r => r.id === id).estado = 'resuelto'; save(); toast('Reporte resuelto'); render(); } break;
    }
  });
  function confirmBox(msg, label, act, id) { modal(`<h2>¿Estás seguro?</h2><p class="muted" style="margin:8px 0 18px">${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn o" data-act="close">Cancelar</button><button class="btn d" data-act="${act}" ${id ? `data-id="${id}"` : ''}>${esc(label)}</button></div>`); }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Enter' && e.target.classList.contains('pcard')) go('#/producto/' + e.target.dataset.id);
  });

  document.addEventListener('input', e => {
    const f = e.target.dataset.f;
    if (f === 'max') { S.filters.max = +e.target.value; $('#maxl').textContent = 'Hasta ' + money(S.filters.max); clearTimeout(window._mx); window._mx = setTimeout(() => { save(); render(); }, 250); }
    if (e.target.closest('form[data-form=publicar]')) pubPreview();
    clearErr(e.target);
  });
  function clearErr(el) {
    if (!el || !el.classList) return;
    el.classList.remove('err');
    const base = el.type === 'checkbox' ? el.closest('label') : el.type === 'radio' ? el.closest('.radios') : el;
    const sib = base && base.nextElementSibling; if (sib && sib.classList.contains('errtxt')) sib.classList.remove('on');
    if (el.form && el.name) { const de = el.form.querySelector(`[data-err="${el.name}"]`); if (de) de.classList.remove('on'); }
  }
  document.addEventListener('change', async e => {
    const el = e.target, f = el.dataset.f;
    if (f === 'cat' || f === 'sem') { const arr = S.filters[f === 'cat' ? 'cats' : 'sem']; if (el.checked) arr.push(el.value); else arr.splice(arr.indexOf(el.value), 1); save(); if (q('cat')) history.replaceState(null, '', '#/productos'); render(); }
    if (f === 'sort') { S.filters.sort = el.value; save(); render(); }
    if (el.dataset.act === 'pubcat') { S._pub.c = el.value; S._pub.fotos = []; const keep = new FormData(el.form); render(); const fm = $('form[data-form=publicar]'); for (const [k, v] of keep) { const x = fm.elements[k]; if (!x || k === 'c') continue; if (x.length && x[0] && x[0].type === 'radio') [...x].forEach(r => r.checked = r.value === v); else if (x.type !== 'file') x.value = v; } pubPreview(); }
    if (el.dataset.act === 'photo' && el.files[0]) { try { const src = await shrink(el.files[0]); S._pub.fotos[+el.dataset.i] = src; setPhoto(+el.dataset.i, src); pubPreview(); toast('Foto agregada'); } catch (x) { toast('No se pudo leer esa imagen'); } }
    if (el.name === 'rep') pubPreview();
    if (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') clearErr(el);
  });

  document.addEventListener('submit', e => {
    const fm = e.target, kind = fm.dataset.form; if (!kind) return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(fm));
    if (kind === 'search') { S.filters.q = (d.q || '').trim(); save(); history.replaceState(null, '', '#/productos'); render(); return; }
    if (kind === 'login') {
      if (!validate(fm, { email: filled })) return;
      const u = S.users.find(x => x.email.toLowerCase() === d.email.trim().toLowerCase() && x.pass === d.pass);
      const wrongRole = u && ((fm.dataset.rol === 'admin') !== (u.rol === 'admin'));
      if (!u || wrongRole) { $('#lerr').textContent = wrongRole ? 'Esta cuenta no corresponde a esta pestaña.' : 'Correo o contraseña incorrectos.'; $('#lerr').classList.add('on'); fm.pass.classList.add('err'); return; }
      S.session = u.id; save(); toast('Bienvenido, ' + u.nombre.split(' ')[0]);
      go(u.rol === 'admin' ? '#/admin' : (q('next') || '#/')); return;
    }
    if (kind === 'registro') {
      const ok = validate(fm, { nombre: el => filled(el) && el.value.trim().includes(' '), email: el => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value), pass: el => el.value.length >= 6, ok: el => el.checked });
      if (!ok) return;
      if (S.users.some(u => u.email.toLowerCase() === d.email.toLowerCase())) { $('#rerr').textContent = 'Ese correo ya está registrado.'; $('#rerr').classList.add('on'); return; }
      const u = { id: uid('u'), nombre: d.nombre.trim(), email: d.email.trim(), pass: d.pass, rol: 'cliente' }; S.users.push(u); S.session = u.id; save();
      toast('Cuenta creada. ¡Bienvenido!'); go(q('next') || '#/'); return;
    }
    if (kind === 'publicar') {
      const fotos = (S._pub.fotos || []).filter(Boolean).length;
      const ok = validate(fm, { n: filled, p: el => +el.value > 0, o: el => +el.value > +fm.p.value, uso: radioOk, rep: radioOk, def: filled, acepto: el => el.checked });
      $('[data-err=fotos]').classList.toggle('on', fotos < 3);
      if (!ok || fotos < 3) { toast('Revisa los campos marcados en rojo'); const first = fm.querySelector('.err, .errtxt.on'); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const cat = d.c, def = d.def.trim(), guides = CC_SEED.photoGuides[cat];
      const p = { id: uid('p'), n: d.n.trim(), c: cat, ic: CAT_ICON[cat], p: +d.p, o: +d.o, seller: me().id, estado: 'pendiente', fecha: today(),
        f: [[d.uso === 'Más de 1 año' ? 'a' : 'v', 'Tiempo de uso', d.uso], [d.rep === 'No' ? 'v' : 'a', 'Reparaciones', d.rep === 'No' ? 'Ninguna' : (d.repd || 'Sí, sin detalle')], [/^ningun/i.test(def) ? 'v' : 'a', 'Defectos', def], [d.bol === 'Ninguna' ? 'a' : 'v', 'Boleta / caja', d.bol], [fotos >= 5 ? 'v' : 'a', 'Fotos de evidencia', `${fotos} de 5 fotos guiadas`]],
        k: CC_SEED.checklists[cat].slice(), q: ['¿Me puedes enviar un video del producto funcionando?', '¿Por qué lo vendes?'], th: guides.slice(0, 4), fotos: S._pub.fotos.filter(Boolean) };
      S.products.push(p); S._pub = { c: 'Calzado', fotos: [] }; save();
      modal(`<div class="center"><div class="okc"><svg width="34" height="34"><use href="#i-check"/></svg></div><h2>¡Publicación enviada!</h2><p class="muted" style="margin:8px 0 18px">Un administrador revisará tu ficha y tus fotos. Puedes ver el estado en «Mis publicaciones».</p><a class="btn p" href="#/perfil/publicaciones" data-act="close">Ver mis publicaciones</a></div>`);
      return;
    }
    if (kind === 'post') { if (needLogin('#/comunidad')) return; if (!d.texto.trim()) { fm.texto.classList.add('err'); toast('Escribe algo para publicar'); return; } S.posts.unshift({ id: uid('c'), autor: (me().nombre.split(' ')[0] + ' ' + (me().nombre.split(' ')[1] || '').charAt(0) + '.').replace(/ \.$/, ''), tipo: d.tipo, texto: d.texto.trim(), util: 0, replies: [], stars: d.tipo === 'Reseña' ? 5 : 0 }); save(); toast('Publicado en la comunidad'); render(); return; }
    if (kind === 'reply') { if (needLogin('#/comunidad')) return; if (!d.texto.trim()) return; S.posts.find(p => p.id === fm.dataset.id).replies.push({ autor: me().nombre.split(' ')[0], texto: d.texto.trim() }); save(); toast('Respuesta enviada'); render(); return; }
    if (kind === 'contacto') { if (!validate(fm, { nombre: filled, email: el => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value), msg: filled })) return; fm.reset(); modal(`<div class="center"><div class="okc"><svg width="34" height="34"><use href="#i-check"/></svg></div><h2>¡Mensaje enviado!</h2><p class="muted" style="margin:8px 0 18px">Gracias, ${esc(d.nombre.split(' ')[0])}. Te responderemos a ${esc(d.email)}.</p><button class="btn p" data-act="close">Cerrar</button></div>`); return; }
    if (kind === 'askadmin') { if (!validate(fm, { texto: filled })) return; S.messages.push({ id: uid('m'), from: me().id, to: 'admin', pid: fm.dataset.id, texto: d.texto.trim(), fecha: today() }); save(); closeModal(); toast('Consulta enviada al administrador. Su respuesta llegará a Mi cuenta › Mensajes.'); return; }
    if (kind === 'ask') { if (!validate(fm, { texto: filled })) return; const p = prod(fm.dataset.id); S.messages.push({ id: uid('m'), from: me().id, to: p.seller, pid: p.id, texto: d.texto.trim(), fecha: today() }); save(); closeModal(); toast('Pregunta enviada. La verás en Mi cuenta › Mensajes.'); return; }
    if (kind === 'msgreply') { if (!d.texto.trim()) return; S.messages.find(m => m.id === fm.dataset.id).resp = d.texto.trim(); save(); toast('Respuesta enviada'); render(); return; }
    if (kind === 'report') { S.reports.push({ id: uid('r'), pid: fm.dataset.id, motivo: d.motivo + (d.det ? ' — ' + d.det : ''), estado: 'abierto', autor: me().id }); save(); closeModal(); toast('Reporte enviado. El administrador lo revisará.'); return; }
    if (kind === 'checkout') {
      if (!validate(fm, { dir: filled, tel: el => /^9\d{8}$/.test(el.value.trim()) })) return;
      const items = S.cart.map(c => ({ ...c })), total = items.reduce((a, c) => a + prod(c.pid).p * c.qty, 0) + 15;
      const o = { id: uid('cc'), uid: me().id, items, total, pago: d.pago, dir: d.dir, estado: 'En camino', fecha: today() };
      S.orders.push(o); S.cart = []; save(); renderNav('carrito');
      modal(`<div class="center"><div class="okc"><svg width="34" height="34"><use href="#i-check"/></svg></div><h2>¡Compra confirmada!</h2><p class="muted" style="margin:8px 0 6px">Pedido <b>${o.id.toUpperCase()}</b> · ${money(total)} · ${esc(d.pago)}</p><p class="muted small" style="margin-bottom:18px">Te enviamos el resumen y las evidencias de la ficha. Al recibir, haz el checklist y confirma la recepción.</p><div class="row" style="justify-content:center"><a class="btn o" href="#/" data-act="close">Volver al inicio</a><a class="btn p" href="#/perfil/compras" data-act="close">Ver mis compras</a></div></div>`);
      return;
    }
    if (kind === 'review') { const o = S.orders.find(x => x.id === fm.dataset.id); o.resena = true; S.posts.unshift({ id: uid('c'), autor: me().nombre.split(' ')[0], tipo: 'Reseña', stars: +d.stars, texto: d.texto.trim() || 'La ficha coincidió con el producto.', util: 0, replies: [] }); save(); closeModal(); toast('¡Gracias! Tu reseña está en Comunidad'); render(); return; }
    if (kind === 'observe') { if (!validate(fm, { obs: filled })) return; const p = prod(fm.dataset.id); p.estado = 'observado'; p.obs = d.obs.trim(); save(); closeModal(); toast('Observación enviada al vendedor'); render(); return; }
  });

  render();
})();