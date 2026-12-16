'use strict';

const BIRTHDATE = '2006-10-18';

const ASSETS = {
  newYear: {
    css: '/assets/css/winter.css',
    logoSrc: '/assets/svg/icon-ny.svg',
    wordmarkSrc: '/assets/svg/wordmark-ny.svg',
  },
  birthday: {
    logoSrc: '/assets/svg/icon-bday.svg',
    wordmarkSrc: '/assets/svg/wordmark.svg',
  },
  duo: {
    css: '/assets/css/duo.css',
    logoSrc: '/assets/svg/icon-2.svg',
    wordmarkSrc: '/assets/svg/wordmark-2.svg',
    faviconHref: '/assets/svg/icon-2.svg',
    title: 'Ёженька 2',
  },
};

const SECRET_WORD = 'awesome';
const DUO_CLICKS = 5;

const declension = (n, [one, few, many]) => {
  const v = Math.abs(n) % 100, d = v % 10;
  if (v > 10 && v < 20) return many;
  if (d > 1 && d < 5) return few;
  return d === 1 ? one : many;
};

const ageOf = (date) => {
  const today = new Date(), birth = new Date(date);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--;
  return `${age} ${declension(age, ['год', 'года', 'лет'])}`;
};

const loadCSS = (href) =>
  document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }));

const setIdentity = ({ logoSrc, wordmarkSrc, faviconHref, title } = {}) => {
  const logo = document.getElementById('site-logo');
  const wordmark = document.getElementById('site-wordmark');
  const favicon = document.querySelector('link[rel~="icon"]');
  if (logoSrc && logo) logo.src = logoSrc;
  if (wordmarkSrc && wordmark) wordmark.src = wordmarkSrc;
  if (faviconHref && favicon) favicon.href = faviconHref;
  if (title) document.title = title;
};

const initAge = () => {
  const el = document.getElementById('user-age');
  if (el) el.textContent = ageOf(BIRTHDATE);
};

const initSeasonalTheme = () => {
  const [, month, day] = BIRTHDATE.split('-').map(Number);
  const today = new Date();
  const code = (today.getMonth() + 1) * 100 + today.getDate();

  if (today.getMonth() + 1 === month && today.getDate() === day) {
    setIdentity(ASSETS.birthday);
  } else if (code >= 1215 || code <= 115) {
    loadCSS(ASSETS.newYear.css);
    setIdentity(ASSETS.newYear);
  }
};

const initSecretWord = () => {
  let buf = '';
  document.addEventListener('keydown', ({ key }) => {
    if (key.length !== 1) return;
    buf = (buf + key.toLowerCase()).slice(-SECRET_WORD.length);
    if (buf === SECRET_WORD) {
      document.body.classList.toggle('awesome-mode');
      buf = '';
    }
  });
};

const initDuoMode = () => {
  const trigger = document.getElementById('secret-trigger');
  if (!trigger) return;

  const original = {
    title: document.title,
    faviconHref: document.querySelector('link[rel~="icon"]')?.href || '',
    logoSrc: document.getElementById('site-logo')?.src || '',
    wordmarkSrc: document.getElementById('site-wordmark')?.src || '',
  };

  let clicks = 0, active = false, css = null;

  trigger.addEventListener('click', () => {
    if (++clicks < DUO_CLICKS) return;
    clicks = 0;
    active = !active;

    if (active) {
      css = loadCSS(ASSETS.duo.css);
      setIdentity(ASSETS.duo);
    } else {
      css?.remove();
      css = null;
      setIdentity(original);
    }
  });
};

const initBannerCopy = () => {
  const banner = document.getElementById('banner-img');
  const toast = document.getElementById('toast');
  if (!banner) return;

  const code = `<a href="//yozh.seedrian.ru" title="Ёженька" target="_blank">` +
    `<img src="//yozh.seedrian.ru/assets/img/88x31.png" alt="Ёженька"></a>`;

  banner.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast?.classList.add('show');
      setTimeout(() => toast?.classList.remove('show'), 2500);
    } catch (err) {
      console.error('Ошибка копирования:', err);
    }
  });
};

document.addEventListener('DOMContentLoaded', () => {
  initAge();
  initSeasonalTheme();
  initDuoMode();
  initBannerCopy();
});

initSecretWord();
