/* You do NOT need to edit this file. Edit the top of index.html instead. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ok = v => !!v && !/^YOUR_/i.test(String(v).trim());       // true when a value is filled in
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const url = v => /^https?:\/\//i.test(v) ? v : 'https://' + v;

  document.documentElement.classList.add('js');
  window.INITIALS = SITE.fullName.replace(/^MD\.?\s+/i, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

  // Page title and description
  document.title = `${SITE.fullName} | ${SITE.title}`;
  $('meta[name=description]').content = `Portfolio of ${SITE.fullName}, ${SITE.title}.`;

  // Simple text fields and footer year
  $$('[data-c]').forEach(e => e.textContent = SITE[e.dataset.c]);
  $$('.year').forEach(e => e.textContent = new Date().getFullYear());

  // Profile photo (falls back to initials if empty or the file is not found)
  $('#photo').innerHTML = ok(SITE.photo)
    ? `<img src="${esc(SITE.photo)}" alt="${esc(SITE.fullName)}" onerror="this.parentNode.innerHTML='<span>'+INITIALS+'</span>'">`
    : `<span>${INITIALS}</span>`;

  // About
  $('#aboutText').innerHTML = SITE.aboutMe.map(p => `<p>${esc(p)}</p>`).join('');
  $('#highlights').innerHTML = [['Location', SITE.location], ['Experience level', SITE.experience]]
    .map(([k, v]) => `<div class="card rv"><h3>${k}</h3><p>${esc(v)}</p></div>`).join('');

  // Services, marquee and contact dropdown
  const groups = {};
  SITE.services.forEach(s => (groups[s.group] = groups[s.group] || []).push(s));
  $('#serviceList').innerHTML = Object.entries(groups).map(([g, items]) =>
    `<h3 class="grp">${esc(g)}</h3><div class="grid">${items.map(i =>
      `<div class="card rv"><h4>${esc(i.title)}</h4><p>${esc(i.description)}</p></div>`).join('')}</div>`).join('');
  const names = SITE.services.map(s => s.title);
  $('#marquee').innerHTML = `<div class="track">${[...names, ...names].map(n => `<span>${esc(n)}</span>`).join('')}</div>`;
  $('#svc').innerHTML = `<option value="">Select a service</option>` + names.map(n => `<option>${esc(n)}</option>`).join('');

  // Portfolio: filter buttons, cards and preview window
  const cats = ['All', ...new Set(SITE.projects.map(p => p.category))];
  $('#filters').innerHTML = cats.map((c, i) => `<button class="pill${i ? '' : ' on'}" data-f="${esc(c)}">${esc(c)}</button>`).join('');
  const imgTag = (p, cls) => `<img src="${esc(p.image)}" alt="${esc(p.title)}" ${cls} onerror="this.outerHTML='<span>Image not found. Check the path.</span>'">`;
  $('#projects').innerHTML = SITE.projects.map((p, i) =>
    `<button class="proj" data-i="${i}" data-cat="${esc(p.category)}">
      <div class="thumb">${ok(p.image) ? imgTag(p, 'loading="lazy"') : '<span>Add project image</span>'}</div>
      <div class="cap"><b>${esc(p.title)}</b><small>${esc(p.category)}</small></div></button>`).join('');
  $('#filters').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('.pill').forEach(x => x.classList.toggle('on', x === b));
    $$('.proj').forEach(x => x.hidden = b.dataset.f !== 'All' && x.dataset.cat !== b.dataset.f);
  };
  const dlg = $('#dlg');
  $('#projects').onclick = e => {
    const b = e.target.closest('.proj'); if (!b) return;
    const p = SITE.projects[b.dataset.i];
    $('#dlgBody').innerHTML = `${ok(p.image) ? imgTag(p, '') : ''}
      <h3>${esc(p.title)}</h3><p class="muted">${esc(p.category)}</p><p>${esc(p.description)}</p>
      ${ok(p.link) ? `<a class="btn" href="${esc(url(p.link))}" target="_blank" rel="noopener">View project</a>` : ''}`;
    dlg.showModal();
  };
  dlg.onclick = e => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); };

  // Skills, process, FAQ
  $('#toolList').innerHTML = SITE.skills.map(t => `<span class="chip">${esc(t)}</span>`).join('');
  $('#steps').innerHTML = SITE.process.map(s => `<li class="card rv"><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></li>`).join('');
  $('#faqList').innerHTML = SITE.faq.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('');

  // Contact details (only filled-in items are shown)
  $('#mail').innerHTML = ok(SITE.email) ? `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : esc(SITE.email);
  const links = [];
  if (ok(SITE.whatsapp)) links.push(['WhatsApp', 'https://wa.me/' + SITE.whatsapp.replace(/\D/g, '')]);
  if (ok(SITE.linkedin)) links.push(['LinkedIn', url(SITE.linkedin)]);
  if (ok(SITE.facebook)) links.push(['Facebook', url(SITE.facebook)]);
  SITE.otherLinks.forEach(o => { if (ok(o.url)) links.push([o.label, url(o.url)]); });
  $('#social').innerHTML = links.map(([l, u]) => `<a class="chip" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join('');

  // Email-based contact form (opens the visitor's email app)
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    if (!ok(SITE.email)) { $('#note').textContent = 'The email address has not been set yet. Add it in the edit area at the top of index.html.'; return; }
    const f = new FormData(e.target);
    const body = `Name: ${f.get('name')}\nEmail: ${f.get('email')}\nService: ${f.get('service') || 'Not selected'}\n\n${f.get('message')}`;
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Project enquiry from ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
    $('#note').textContent = 'Your email app should now open with the message ready. Press send there to finish. If nothing opened, please email me directly at the address shown.';
  });

  // Mobile menu
  const nav = $('.nav'), burger = $('.burger');
  burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
  $$('#menu a').forEach(a => a.onclick = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); });

  // Hero entrance (staggered) and gentle card reveal on scroll
  $$('.hero-i').forEach((e, i) => e.style.animationDelay = (i * 0.12) + 's');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  $$('.rv').forEach(e => io.observe(e));
})();
