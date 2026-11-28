/* ===== Veera Engineering – behaviour ===== */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const pages = ['home', 'products', 'capabilities', 'about', 'contact'];
  const header = $('#header'), nav = $('#nav'), toggle = $('#menuToggle'), toast = $('#toast');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const titles = { home: 'Veera Engineering | Rubber, Rubber-to-Metal & Foam Components', products: 'Products | Veera Engineering', capabilities: 'Capabilities | Veera Engineering', about: 'About Us | Veera Engineering', contact: 'Contact Us | Veera Engineering' };

  /* Hash-based page navigation */
  function showPage() {
    const id = pages.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
    $$('.page').forEach(p => p.classList.toggle('active', p.id === id));
    $$('.nav a[data-page]').forEach(a => {
      const on = a.dataset.page === id;
      a.classList.toggle('active', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    document.title = titles[id];
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    closeMenu(); observe(); onScroll();
  }

  /* Mobile menu */
  const closeMenu = () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); };
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  addEventListener('resize', () => innerWidth > 900 && closeMenu());
  document.addEventListener('keydown', e => e.key === 'Escape' && closeMenu());

  /* Header shadow + scroll progress */
  function onScroll() {
    header.classList.toggle('scrolled', scrollY > 30);
    const h = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* Reveal + count-up numbers */
  const countUp = el => {
    const end = +el.dataset.count, suf = el.dataset.suf || '';
    if (reduce) { el.textContent = end + suf; return; }
    const t0 = performance.now();
    const step = t => { const p = Math.min((t - t0) / 1100, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: .15 }) : null;
  function observe() { $$('.page.active .reveal:not(.in)').forEach(el => io ? io.observe(el) : (el.classList.add('in'), $$('[data-count]', el).forEach(countUp))); }

  /* Pointer effects: card spotlight + hero parallax (pointer devices only) */
  if (matchMedia('(hover:hover)').matches) {
    $$('.spot').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
    const art = $('#heroArt');
    if (!reduce) $('.hero').addEventListener('pointermove', e => {
      art.style.transform = `translate(${(e.clientX / innerWidth - .5) * -22}px,${(e.clientY / innerHeight - .5) * -22}px)`;
    });
  }

  /* Material picker: highlight materials that suit the selected condition */
  const chips = $$('#picker .chips button'), mats = $('#mats'), result = $('#result');
  chips.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', String(on));
    const t = on ? b.dataset.t : null;
    mats.classList.toggle('filtering', !!t);
    const hits = [];
    $$('.mat', mats).forEach(m => {
      const hit = !!t && m.dataset.tags.split(' ').includes(t);
      m.classList.toggle('hit', hit);
      if (hit) hits.push($('small', m).textContent);
    });
    result.innerHTML = t ? 'Suited to <b>' + b.textContent.toLowerCase() + '</b>: <b>' + hits.join(', ') + '</b>. Share your conditions and we will confirm the right choice.' : 'Select a condition to highlight matching materials.';
  }));

  /* Toast + copy buttons */
  let t;
  const say = m => { toast.textContent = m; toast.classList.add('show'); clearTimeout(t); t = setTimeout(() => toast.classList.remove('show'), 2200); };
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say('Copied: ' + b.dataset.copy); }
    catch { say('Copy not supported – select the text instead'); }
  }));

  /* Save contact (vCard) */
  $('#vcard').addEventListener('click', () => {
    const v = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:Anbumani. U', 'N:U;Anbumani;;;', 'ORG:Veera Engineering',
      'TITLE:Rubber, Rubber-to-Metal and Foam Components', 'TEL;TYPE=CELL:+919444148668', 'TEL;TYPE=CELL:+917448888212',
      'EMAIL:veera20engineering@gmail.com',
      'ADR;TYPE=WORK:;;No.107A\\, Diary Road\\, Sidco Industrial Estate\\, Pattaravakkam;Ambattur\\, Chennai;;600098;India', 'END:VCARD'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([v], { type: 'text/vcard' })), download: 'Veera-Engineering.vcf' });
    a.click(); URL.revokeObjectURL(a.href); say('Contact file downloaded');
  });

  /* Product tabs (also opened from links carrying data-tab) */
  const tabs = $$('.tabs [role=tab]');
  function setTab(name) {
    tabs.forEach(t => { const on = t.dataset.tab === name; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    $$('.tabpanel').forEach(p => p.hidden = p.id !== 'tab-' + name);
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => setTab(t.dataset.tab));
    t.addEventListener('keydown', e => {
      const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (n) { const x = tabs[(i + n + tabs.length) % tabs.length]; x.focus(); setTab(x.dataset.tab); }
    });
  });
  document.addEventListener('click', e => { const a = e.target.closest('a[data-tab]'); if (a) setTab(a.dataset.tab); });

  /* Product lightbox + enquiry prefill */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbName = $('#lbName');
  document.addEventListener('click', e => {
    const c = e.target.closest('.pcard');
    if (c && lb.showModal) { lbImg.src = c.dataset.img; lbImg.alt = c.dataset.name; lbName.textContent = c.dataset.name; lb.showModal(); return; }
    if (e.target === lb || e.target.closest('.lb-close')) lb.close();
  });
  const lbMail = $('#lbMail');
  document.addEventListener('click', e => {
    if (e.target.closest('.pcard')) lbMail.href = 'mailto:veera20engineering@gmail.com?subject=' + encodeURIComponent('Enquiry: ' + lbName.textContent);
  });

  $('#year').textContent = new Date().getFullYear();
  addEventListener('hashchange', showPage);
  showPage();
})();
