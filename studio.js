(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const copy = [...document.querySelectorAll('[data-ar]')].map(el => [el, el.textContent]);
  const screens = [...document.querySelectorAll('[data-screen]')];
  const englishTitle = document.title;
  function showScreen(button) {
    for (const item of screens) item.setAttribute('aria-pressed', String(item === button));
    const src = '/assets/' + button.dataset.screen + '.png';
    $('#screen-img').alt = 'PhantomTune Studio — ' + button.textContent;
    if ($('#screen-img').getAttribute('src') !== src) $('#screen-img').src = src;
    $('#shot').href = src;
  }
  screens.forEach(item => item.addEventListener('click', () => showScreen(item)));
  function language(code) {
    const ar = code === 'ar';
    document.documentElement.lang = code;
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.title = ar ? 'PhantomTune Studio — مشغّل موسيقى لويندوز' : englishTitle;
    copy.forEach(([el, en]) => { el.textContent = ar ? el.dataset.ar : en; });
    $('#language span').textContent = ar ? 'English' : 'العربية';
    $('#language span').lang = ar ? 'en' : 'ar';
    $('#language').setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل إلى العربية');
    $('#menu').setAttribute('aria-label', ar ? 'القائمة' : 'Menu');
    $('.switcher').setAttribute('aria-label', ar ? 'صور التطبيق' : 'App screens');
    showScreen($('[data-screen][aria-pressed=true]'));
  }
  let code = new URL(location.href).searchParams.get('lang');
  if (!['ar','en'].includes(code)) {
    try { code = localStorage.getItem('language'); } catch {}
  }
  language(['ar','en'].includes(code) ? code : /^ar\b/i.test(navigator.language) ? 'ar' : 'en');
  $('#language').onclick = () => {
    const choice = document.documentElement.lang === 'ar' ? 'en' : 'ar';
    language(choice);
    try { localStorage.setItem('language', choice); } catch {}
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang',choice);
      history.replaceState(null,'',url);
    }
  };
  function menu(open) {
    $('#menu').setAttribute('aria-expanded', String(open));
    $('#nav').classList.toggle('open',open);
  }
  $('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
  document.addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#nav').classList.contains('open')) { menu(false); $('#menu').focus(); }
  });
  // Always keep the fixed download link usable, even when GitHub limits API requests.
  fetch('https://api.github.com/repos/Riox-CFBK/PhantomTune-Releases/releases/latest?window=' + Math.floor(Date.now() / 600000),
    {credentials:'omit',referrerPolicy:'no-referrer'})
    .then(res => res.ok ? res.json() : null).then(release => {
      if (!release || !/^v\d+\.\d+\.\d+$/.test(release.tag_name)) return;
      const asset = release.assets.find(a => a.name === 'PhantomTune-Setup.exe' && a.state === 'uploaded');
      if (!asset || !(asset.size > 0)) return;
      $('.version').textContent = release.tag_name;
      $('.size').textContent = (asset.size/1048576).toFixed(1) + ' MiB';
      $('.size').hidden = false;
    }).catch(() => {});
})();
