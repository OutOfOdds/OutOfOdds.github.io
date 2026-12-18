(function () {
  'use strict';

  var store = function (id) { return ['App Store', 'https://apps.apple.com/app/id' + id]; };
  var mail = function (box) { return ['Support', 'mailto:' + box + '@oddlyworking.app']; };

  // One entry per app: the full name, one line about it and the links on its card.
  // The first link is also where the name in index.html goes.
  var APPS = {
    flipscore: { name: 'Flip & Score', desc: 'Score keeping for the Flip Seven card game.', links: [store('6747075064'), mail('flipscore')] },
    skyjo: { name: 'Skyjo Scorepad', desc: 'Score keeping for Skyjo game nights.', links: [store('6830564784'), ['Support', '/skyjo/index.html'], ['Privacy', '/skyjo/privacy.html']] },
    riichiclub: { name: 'RiichiClub', desc: 'Score keeping for riichi mahjong.', links: [store('6499211526'), mail('riichi')] },
    tmhelper: { name: 'TMHelper', desc: 'A helper for Terraforming Mars.', links: [store('1627456078'), mail('tmhelper')] },
    voidbound: { name: 'Voidbound', desc: 'A companion for Sorcery TCG games.', links: [store('6759371512'), mail('voidbound')] },
    oracle: { name: 'Oracle: Find the Mole', desc: 'A word party game for 4–8 friends sharing one phone.', links: [store('1564639558'), ['Details', '/apps/oracle/'], mail('oracle'), ['Privacy', '/en-US/privacy.html']] },
    pokerlog: { name: 'PokerLog', desc: 'A log of poker sessions and results.', links: [store('1547807748'), mail('pokerlog')] },
    capsula: { name: 'Capsula', desc: 'Medication reminders and a journal of every dose.', links: [store('6823259496'), ['Site', '/Capsula-Site/'], mail('capsula')] },
    pokerpal: { name: 'PokerPal', desc: 'PokerLog’s successor, rebuilt from scratch.', links: [['Page', '/pokerpal/'], ['Ideas', '/pokerpal/ideas/']] },
    houserules: { name: 'House Rules', desc: 'Home poker nights, from buy-ins to settle up.', links: [['Site', '/house-rules/'], ['Wiki', '/house-rules/wiki/']] },
    dew: { name: 'Dew', desc: 'Flashcards, a few a day.', links: [['Support', '/dew/'], ['Privacy', '/dew/privacy.html']] }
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

  const shots = ['today','medicines','journal'].map(screen =>
    '/Capsula-Site/capsula/screens/en/' + screen + '_dark.webp');
  const icons = Object.fromEntries(Array.from(feed.querySelectorAll('[data-app]'),
    link => [link.dataset.app, link.querySelector('img').src]));
  function card(key) {
    const app = APPS[key];
    const links = app.links.map(([label, url], index) => {
      if (index === 0) {
        if (label === 'App Store') label = 'View in App Store ↗';
        else if (label === 'Support') label = 'Visit support';
        else label = 'Explore ' + app.name + ' ↗';
      }
      return `<a href="${url}">${label}</a>`;
    });
    const screens = key === 'capsula' ? shots.map((src, index) => {
      const alt = ['Today', 'Medicines', 'Journal'][index];
      return `<img tabindex="0" role="button" src="${src}" alt="${alt}">`;
    }) : [];

    box.innerHTML = `
      <button class="close" aria-label="Close">×</button>
      <img class="logo" alt="" src="${icons[key]}">
      <h2 id="title">${app.name}</h2>
      <p>${app.desc}</p>
      ${screens.length ? '<div class="shots">' + screens.join('') + '</div>' : ''}
      <div class="links">${links.join('')}</div>`;
    box.showModal();
  }

  box.addEventListener('click', event => {
    const target = event.target;
    if (target === box || target.closest('.close')) box.close();
    if (target.matches('.shots img')) {
      target.parentElement.classList.toggle('zoom');
      target.scrollIntoView({inline:'center', block:'nearest'});
    }
  });
  box.addEventListener('keydown', event => {
    if (event.target.matches('.shots img') && ['Enter',' '].includes(event.key)) {
      event.preventDefault();
      event.target.click();
    }
  });
  show('home');
  choices.hidden = false;
})();
