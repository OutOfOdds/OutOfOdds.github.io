(function () {
  'use strict';

  var store = function (id) { return ['App Store', 'https://apps.apple.com/app/id' + id]; };
  var mail = function (box) { return ['Support', 'mailto:' + box + '@oddlyworking.app']; };
  var caps = function (screen) { return '/Capsula-Site/capsula/screens/en/' + screen.toLowerCase() + '_dark.webp'; };
  var pal = function (screen) { return '/pokerpal/media/screens/' + screen.toLowerCase() + '_dark.webp'; };
  var three = function (key) { return [1, 2, 3].map(function (n) { return ['Screenshot ' + n, '/assets/shots/' + key + '-' + n + '.jpg']; }); };

  // One entry per app, in home screen order: the full name, one line about it and the links on its card.
  // short is the label under the icon, soon means not out yet, shots are [alt, src] screenshots.
  // The first link is also where the name in index.html goes.
  var APPS = {
    flipscore: { name: 'Flip & Score', short: 'Flip & Score', shots: three('flipscore'), desc: 'Score keeping for the Flip Seven card game.', links: [store('6747075064'), mail('flipscore')] },
    skyjo: { name: 'Skyjo Scorepad', short: 'Skyjo', shots: three('skyjo'), desc: 'Score keeping for Skyjo game nights.', links: [store('6830564784'), ['Support', '/skyjo/index.html'], ['Privacy', '/skyjo/privacy.html']] },
    riichiclub: { name: 'RiichiClub', shots: three('riichiclub'), desc: 'Score keeping for riichi mahjong.', links: [store('6499211526'), mail('riichi'), ['Privacy', '/riichiclub/privacy.html']] },
    tmhelper: { name: 'TMHelper', shots: three('tmhelper'), desc: 'A helper for Terraforming Mars.', links: [store('1627456078'), mail('tmhelper')] },
    voidbound: { name: 'Voidbound', shots: three('voidbound'), desc: 'A companion for Sorcery TCG games.', links: [store('6759371512'), mail('voidbound')] },
    oracle: { name: 'Oracle: Find the Mole', short: 'Oracle', shots: three('oracle'), desc: 'A word party game for 4–8 friends sharing one phone.', links: [store('1564639558'), ['Details', '/apps/oracle/'], mail('oracle'), ['Privacy', '/en-US/privacy.html']] },
    pokerlog: { name: 'PokerLog', shots: three('pokerlog'), desc: 'A log of poker sessions and results.', links: [store('1547807748'), mail('pokerlog')] },
    capsula: { name: 'Capsula', shots: ['Today', 'Medicines', 'Journal'].map(function (s) { return [s, caps(s)]; }), desc: 'Medication reminders and a journal of every dose.', links: [store('6823259496'), ['Site', '/Capsula-Site/'], mail('capsula')] },
    dew: { name: 'Dew', shots: three('dew'), desc: 'Flashcards, a few a day.', links: [store('6845964093'), ['Support', '/dew/'], ['Privacy', '/dew/privacy.html']] },
    pokerpal: { name: 'PokerPal', soon: true, shots: ['Overview', 'Sessions', 'Statistics'].map(function (s) { return [s, pal(s)]; }), desc: 'PokerLog’s successor, rebuilt from scratch.', links: [['Page', '/pokerpal/']] },
    houserules: { name: 'House Rules', soon: true, shots: three('houserules'), desc: 'Home poker nights, from buy-ins to settle up.', links: [['Site', '/house-rules/'], ['Wiki', '/house-rules/wiki/']] }
  };

  const feed = document.querySelector('#feed');
  const choices = document.querySelector('#choices');
  const box = document.querySelector('dialog');
  if (!box.showModal) return;

  function show(view) {
    for (const bubble of feed.querySelectorAll('[data-views]')) {
      bubble.hidden = !bubble.dataset.views.split(' ').includes(view);
    }
    for (const button of choices.children) button.hidden = button.dataset.view === view;
  }

  choices.addEventListener('click', event => {
    const view = event.target.dataset.view;
    if (!view) return;
    show(view);
    feed.focus({preventScroll: true});
    window.scrollTo(0, 0);
  });

  feed.addEventListener('click', event => {
    const link = event.target.closest('[data-app]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    card(link.dataset.app);
  });

  const icons = Object.fromEntries(Array.from(feed.querySelectorAll('[data-app]'),
    link => [link.dataset.app, link.querySelector('img').src]));

  const order = Object.keys(APPS);
  let open = null;
  // step is -1 or 1 when the card was reached with an arrow: the same arrow keeps the focus
  function card(key, step) {
    const app = APPS[key];
    const at = order.indexOf(key);
    const prev = order[(at + order.length - 1) % order.length];
    const next = order[(at + 1) % order.length];
    open = key;
    const links = app.links.map(([label, url], index) => {
      if (index === 0) {
        if (label === 'App Store') label = 'View in App Store ↗';
        else if (label === 'Support') label = 'Visit support';
        else label = 'Explore ' + app.name + ' ↗';
      }
      return `<a href="${url}">${label}</a>`;
    });
    const screens = (app.shots || []).map(([alt, src]) =>
      `<img tabindex="0" role="button" loading="lazy" src="${src}" alt="${alt}">`);
    box.innerHTML = `
      <button class="close" aria-label="Close">×</button>
      <img class="logo" alt="" src="${icons[key]}">
      <h2 id="title">${app.name}</h2>
      <p>${app.desc}</p>
      ${screens.length ? '<div class="shots">' + screens.join('') + '</div>' : ''}
      <div class="links">${links.join('')}</div>
      <div class="step">
        <button data-step="-1" data-to="${prev}" aria-label="Previous app: ${APPS[prev].name}">‹ ${APPS[prev].short || APPS[prev].name}</button>
        <button data-step="1" data-to="${next}" aria-label="Next app: ${APPS[next].name}">${APPS[next].short || APPS[next].name} ›</button>
      </div>`;
    if (!box.open) box.showModal();
    if (step) box.querySelector('[data-step="' + step + '"]').focus();
  }

  // The home screen: every app as an icon, a tap opens the app card.
  const grid = document.querySelector('#grid');
  grid.innerHTML = Object.keys(APPS).map(key => {
    const app = APPS[key];
    return `<button data-pick="${key}" aria-haspopup="dialog"><img src="${icons[key]}" alt="" width="62" height="62">` +
      `<span${app.soon ? ' class="soon"' : ''}>${app.short || app.name}</span></button>`;
  }).join('');
  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-pick]');
    if (button) card(button.dataset.pick);
  });

  function zoom(event) {
    const target = event.target;
    if (!target.matches('.shots img')) return;
    target.parentElement.classList.toggle('zoom');
    target.scrollIntoView({inline:'center', block:'nearest'});
  }
  function keys(event) {
    if (event.target.matches('.shots img') && ['Enter',' '].includes(event.key)) {
      event.preventDefault();
      event.target.click();
    }
  }
  box.addEventListener('click', event => {
    const target = event.target;
    if (target === box || target.closest('.close')) box.close();
    const arrow = target.closest('[data-step]');
    if (arrow) card(arrow.dataset.to, Number(arrow.dataset.step));
    zoom(event);
  });
  box.addEventListener('keydown', keys);
  box.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    card(box.querySelector('[data-step="' + step + '"]').dataset.to, step);
  });
  show('home');
  choices.hidden = false;
})();
