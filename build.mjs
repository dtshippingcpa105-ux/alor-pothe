import { cp, mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { guidance, history, journeys, library, pages, prayers, seerah } from './content.mjs';
import { icon } from './icons.mjs';
import { lessons } from './lessons.mjs';
import { getDailyEvidence, getPublicContent } from './reviewed-content.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = join(root, 'dist');
const origin = 'https://dtshippingcpa105-ux.github.io/alor-pothe';
const tagline = 'জ্ঞান, আমল ও আত্মশুদ্ধির পথে';
const pending = 'পর্যালোচনা অপেক্ষমাণ';
const { articles, evidence } = getPublicContent();
const bengali = new Intl.NumberFormat('bn-BD', { useGrouping: false });

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const hash = part => part ? `#${part}` : '';
const sections = [
  ['journey', 'আমার ইসলামী যাত্রা'], ['quran-hadith', 'কুরআন ও হাদিস'],
  ['prayer', 'নামাজ ও আমল'], ['guidance', 'জীবন-নির্দেশনা'],
  ['seerah', 'সিরাত'], ['history', 'ইতিহাস ও সভ্যতা'],
  ['library', 'লাইব্রেরি'], ['articles', 'প্রবন্ধ']
];

function render(slug, depth, content, metadata) {
  const prefix = '../'.repeat(depth);
  const href = (path = '', part = '') => `${prefix}${path ? `${path}/` : './'}${hash(part)}`;
  const current = path => slug === path ? ' aria-current="page"' : '';
  const link = ([path, label]) => `<a href="${href(path)}"${current(path)}>${label}</a>`;
  const linkList = items => items.map(link).join('');
  const logo = `${prefix}assets/alor-pothe-mark.svg`;
  const brand = `<a class="brand" href="${href()}"><img class="brand-mark" src="${logo}" width="44" height="44" alt=""><span><strong>আলোর পথে</strong><small>${tagline}</small></span></a>`;
  const nav = `<nav class="navigation" id="navigation" aria-label="প্রধান মেনু">
    ${link(['', 'হোম'])}${linkList(sections.slice(0, 4))}
    <details class="nav-more"><summary>আরও ${icon('down')}</summary><div class="nav-more-links">${linkList(sections.slice(4))}</div></details>
  </nav>`;
  const header = `<header class="site-header"><div class="shell header-inner">
    ${brand}${nav}<div class="header-actions">
      <button class="icon-button theme-control" type="button" aria-label="গাঢ় মোড" aria-pressed="false"><span class="light-icon">${icon('sun')}</span><span class="dark-icon">${icon('moon')}</span></button>
      <span class="icon-button unavailable" role="img" aria-label="সার্চ পরে চালু হবে" title="সার্চ পরে চালু হবে">${icon('search')}</span>
      <span class="language" aria-label="সাইটের ভাষা বাংলা">বাংলা</span>
      <button class="icon-button menu-control" type="button" aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="navigation"><span class="open-icon">${icon('menu')}</span><span class="close-icon">${icon('close')}</span></button>
    </div></div></header>`;
  const footer = `<footer class="site-footer"><div class="shell">
    <div class="footer-grid"><div class="footer-intro">${brand}<p>সহজ বাংলায় ইসলামি শিক্ষা, দৈনন্দিন আমল, সিরাত ও ইতিহাসের পাঠকেন্দ্র।</p></div>
      <div><h2>ইসলামি বিভাগ</h2><nav aria-label="ইসলামি বিভাগ">${linkList(sections.slice(0, 4))}</nav></div>
      <div><h2>আরও পড়ুন</h2><nav aria-label="আরও পড়ুন">${linkList(sections.slice(4))}</nav></div>
      <div><h2>আলোর পথে</h2><nav aria-label="সম্পাদকীয় ও যোগাযোগ">${linkList([['about', 'আমাদের সম্পর্কে'], ['editorial', 'সম্পাদকীয় নীতিমালা'], ['corrections', 'তথ্য সংশোধনের অনুরোধ'], ['contact', 'যোগাযোগ']])}</nav></div>
    </div>
    <div class="footer-bottom"><span>© আলোর পথে। সর্বস্বত্ব সংরক্ষিত।</span><nav aria-label="সাইটের নীতি">${linkList([['privacy', 'গোপনীয়তা নীতি'], ['terms', 'ব্যবহারের শর্তাবলি']])}</nav></div>
  </div></footer>`;
  const title = slug ? `${metadata[0]} | আলোর পথে` : 'আলোর পথে | বাংলায় ইসলামি শিক্ষা';
  const description = metadata?.[1] ?? 'সহজ বাংলায় ঈমান, ইবাদত, কুরআন, হাদিস, সিরাত ও ইসলামের ইতিহাস শিখুন।';
  return `<!doctype html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#103d32">
  <meta name="description" content="${escape(description)}">
  <title>${escape(title)}</title>
  <link rel="canonical" href="${origin}/${slug ? `${slug}/` : ''}">
  <link rel="icon" type="image/svg+xml" href="${logo}">
  <link rel="stylesheet" href="${prefix}assets/style.css">
  <script src="${prefix}assets/theme.js"></script>
  <script src="${prefix}assets/site.js" defer></script>
</head>
<body>
<a class="skip-link" href="#main">মূল বিষয়বস্তুতে যান</a>
${header}
${content(href)}
${footer}
</body>
</html>`;
}

const arrowLink = (href, label) => `<a class="text-link" href="${href}">${label} ${icon('arrow')}</a>`;
const button = (href, label, style = 'primary', glyph = 'arrow') => `<a class="button ${style}" href="${href}">${label}${icon(glyph)}</a>`;
const badge = label => `<span class="status"><span></span>${label}</span>`;

function heading(title, description, action = '') {
  return `<div class="section-heading"><div><h2>${title}</h2>${description ? `<p>${description}</p>` : ''}</div>${action}</div>`;
}

function cards(entries, href, classes = '') {
  return `<div class="card-grid ${classes}">${entries.map(([id, title, description, glyph]) => `
    <a class="topic-card" href="${href(id)}"><span class="tile-icon">${icon(glyph)}</span><div class="tile-copy"><h3>${title}</h3><p>${description}</p></div><span class="tile-arrow">${icon('arrow')}</span></a>`).join('')}</div>`;
}

function evidenceBlock(record) {
  const reference = record.kind === 'verse'
    ? `সূরা ${bengali.format(record.surah)}, আয়াত ${bengali.format(record.ayah)}`
    : `${record.collection} · ${record.chapter} · ${record.number} · ${record.edition} · ${record.grade} (${record.grader})`;
  return `<figure class="evidence"><figcaption>${escape(reference)}</figcaption>
    <div class="evidence-text"><blockquote lang="ar" dir="rtl">${escape(record.arabic)}</blockquote><blockquote>${escape(record.bangla)}</blockquote></div>
    <p>অর্থানুবাদ ও প্রকাশের অনুমতি — ${escape(record.translator)} · ${escape(record.translationRights)}</p>
    ${sourceLinks([record.source])}${reviewLine(record)}</figure>`;
}

function dailyCards(href) {
  const daily = [
    ['verse', 'আজকের আয়াত', 'আয়াত', 'book'],
    ['hadith', 'আজকের হাদিস', 'হাদিস', 'quote']
  ];
  return `<div class="daily-grid">${daily.map(([kind, title, word, glyph]) => {
    const dates = new Set([...evidence.values()].filter(record => record.kind === kind).map(record => record.dailyDate));
    const scheduled = [...dates].map(date => getDailyEvidence(evidence, kind, date)).filter(Boolean);
    return `<article class="daily-card"><div class="daily-top"><span class="tile-icon">${icon(glyph)}</span><h3>${title}</h3></div>
      <div data-daily="${kind}"><p class="empty-copy">পর্যালোচনা-সম্পন্ন ${word} যুক্ত হলে এখানে দেখানো হবে।</p>${badge(pending)}</div>
      ${scheduled.map(record => `<template data-kind="${kind}" data-date="${record.dailyDate}">${evidenceBlock(record)}</template>`).join('')}
      ${arrowLink(href('quran-hadith', kind === 'verse' ? 'reading-quran' : 'reading-hadith'), word + ' বিভাগ দেখুন')}</article>`;
  }).join('')}</div>`;
}

function articleListing(list, href) {
  if (!list.length) return `<div class="empty-panel"><span class="tile-icon">${icon('file')}</span><div><h3>প্রকাশিত প্রবন্ধ আসছে</h3><p>পর্যালোচনা-সম্পন্ন প্রবন্ধ প্রকাশিত হলে এখানে দেখানো হবে।</p></div></div>`;
  return `<div class="card-grid">${list.map(article => `<a class="topic-card article-card" href="${href(`articles/${article.id}`)}"><span class="tile-icon">${icon('file')}</span><div><h3>${escape(article.title)}</h3><p>${escape(article.summary)}</p></div><span class="tile-arrow">${icon('arrow')}</span></a>`).join('')}</div>`;
}

function home(href) {
  const featured = articles.filter(article => article.featured === true);
  const selected = [...featured, ...articles.filter(article => article.featured !== true)].slice(0, 3);
  return `<main id="main">
    <div class="shell"><section class="hero">
      <div class="hero-content">
        <div class="hero-label"><span></span> বাংলায় ইসলামি শিক্ষা</div>
        <h1>ফিরে আসুন<br><em>আলোর পথে</em></h1>
        <p>ঈমানের ভিত্তি থেকে দৈনন্দিন ইবাদত, কুরআন পাঠ থেকে রাসুলুল্লাহ ﷺ-এর জীবন ও আদর্শ—সহজ বাংলায় ধাপে ধাপে শিখুন। আজ আপনার জীবনে যে বিষয়টি সবচেয়ে প্রয়োজন, সেখান থেকেই শুরু করুন।</p>
        <div class="button-row">${button(href('journey'), 'আমার ইসলামী যাত্রা শুরু করুন')}${button(href('', 'daily-practice'), 'আজকের আমল দেখুন', 'outline', 'down')}</div>
      </div>
    </section>
    <section class="home-section" id="daily-light">
      ${heading('আজকের আলো', 'প্রতিদিনের জন্য কুরআন ও হাদিস থেকে একটি করে পাঠ।', arrowLink(href('quran-hadith'), 'কুরআন ও হাদিস'))}
      ${dailyCards(href)}
    </section>
    <section class="home-section" id="journey">
      ${heading('আমার ইসলামী যাত্রা', 'আপনার প্রয়োজনের বিষয়টি বেছে নিয়ে শেখা শুরু করুন।', arrowLink(href('journey'), 'সব ধাপ দেখুন'))}
      ${cards(journeys, id => href('journey', id))}
    </section></div>
    <div class="tinted-band"><section class="shell home-section" id="daily-practice">
      ${heading('নামাজ ও দৈনন্দিন আমল', 'যে ওয়াক্তের পাঠ খুঁজছেন, সেটি বেছে নিন।', arrowLink(href('prayer', 'daily-deeds'), 'দৈনন্দিন আমল'))}
      ${cards(prayers, id => href('prayer', id), 'prayers')}
    </section></div>
    <div class="shell"><section class="home-section" id="guidance">
      ${heading('জীবন-নির্দেশনা', 'ঘর, মন ও কর্মক্ষেত্রের নানা প্রশ্ন নিয়ে বিষয়ভিত্তিক পাঠ।', arrowLink(href('guidance'), 'সব বিষয় দেখুন'))}
      ${cards(guidance, id => href('guidance', id))}
    </section>
    <section class="home-section seerah-panel" id="seerah">
      ${heading('রাসুলুল্লাহ ﷺ-এর সিরাত', 'জীবনের ঘটনাগুলো ধারাবাহিকভাবে পড়ুন অথবা চরিত্রের একটি দিক দিয়ে শুরু করুন।')}
      ${cards(seerah, id => href('seerah', id), 'two-columns')}
    </section>
    <section class="home-section" id="history">
      ${heading('ইসলামের ইতিহাস ও সভ্যতা', 'বিশ্বের মুসলিম সমাজের ইতিহাস এবং বাংলার নিজস্ব ইতিহাস অনুসরণ করুন।', arrowLink(href('history'), 'ইতিহাস বিভাগ'))}
      ${cards(history, id => href('history', id))}
    </section></div>
    <div class="tinted-band"><section class="shell home-section" id="library">
      ${heading('ইসলামিক লার্নিং লাইব্রেরি', 'বিষয় ধরে পাঠ ও প্রকাশিত লেখা খুঁজুন।', arrowLink(href('library'), 'লাইব্রেরি খুলুন'))}
      ${cards(library, id => id === 'articles' ? href('articles') : href('library', id), 'library-grid')}
    </section></div>
    <div class="shell"><section class="home-section" id="articles">
      ${heading('নির্বাচিত প্রবন্ধ', '', arrowLink(href('articles'), 'সব প্রবন্ধ'))}
      ${articleListing(selected, href)}
    </section>
    <section class="home-section about-panel"><div><h2>আলোর পথে সম্পর্কে</h2><p>সহজ বাংলায় ইসলামের মৌলিক পাঠ, জীবনের প্রাসঙ্গিক প্রশ্ন এবং পাঠের উৎস এক জায়গায় আনতে আলোর পথের যাত্রা।</p></div>
      <div class="button-row">${button(href('about'), 'আমাদের সম্পর্কে')}${button(href('editorial'), 'সম্পাদকীয় নীতিমালা', 'outline')}</div>
    </section></div>
  </main>`;
}

function sourceLinks(sources) {
  return `<ul class="sources">${sources.map(({ label, url }) => `<li><a href="${escape(url)}">${escape(label)}</a></li>`).join('')}</ul>`;
}

function reviewLine(record) {
  const { name, qualification, date } = record.review;
  return `<p class="review-line">পর্যালোচনা করেছেন ${escape(name)} · ${escape(qualification)} · <time datetime="${date}">${date}</time></p>`;
}

function interior(metadata, contents, href, parent = []) {
  const [title, description, glyph] = metadata;
  return `<main id="main" class="interior"><div class="shell">
    <nav class="breadcrumb" aria-label="আপনি এখানে"><a href="${href()}">হোম</a>${parent.map(([slug, name]) => `${icon('more')}<a href="${href(slug)}">${name}</a>`).join('')}${icon('more')}<span aria-current="page">${escape(title)}</span></nav>
    <header class="page-banner"><span class="tile-icon">${icon(glyph)}</span><h1>${escape(title)}</h1><p>${escape(description)}</p></header>
    ${contents}
  </div></main>`;
}

function lessonList(points = []) {
  if (!points.length) return '';
  return `<ul class="lesson-points">${points.map(([lead, text]) => `<li><strong>${escape(lead)}:</strong> ${escape(text)}</li>`).join('')}</ul>`;
}

function sectionList(entries, extra = () => '', page = '') {
  return `<div class="reading-grid">${entries.map(([id, title, description, glyph]) => {
    const ready = extra(id);
    return `<section id="${id}" class="reading-panel"><div class="reading-head"><span class="tile-icon">${icon(glyph)}</span><h2>${title}</h2></div><p>${description}</p>${lessonList(lessons[page]?.[id])}${ready || badge(pending)}</section>`;
  }).join('')}</div>`;
}

function topicPage(entries, extra = () => '', page = '') {
  return `<nav class="jump-list" aria-label="এই পাতায়">${entries.map(([id, title]) => `<a href="#${id}">${title}</a>`).join('')}</nav>${sectionList(entries, extra, page)}`;
}

const draftNote = text => `<div class="notice">${badge(pending)}<p>${text}</p></div>`;
const prose = (title, body) => `<section class="reading-panel prose"><h2>${title}</h2>${body}</section>`;
const libraryLinks = {
  quran: ['quran-hadith', 'reading-quran'], hadith: ['quran-hadith', 'reading-hadith'],
  seerah: ['seerah'], dua: ['journey', 'dua']
};
const sources = {
  tanzil: { label: 'Tanzil-এর আরবি মূলপাঠ ব্যবহারের শর্ত', url: 'https://tanzil.net/docs/text_license' },
  tafsir: { label: 'Quran.com-এর বাংলা তাফসির সংগ্রহ', url: 'https://quran.com/bn/tafsirs' },
  hadith: { label: 'Sunnah.com-এর সূত্র ও নম্বরায়ন পদ্ধতি', url: 'https://sunnah.com/about' },
  world: { label: 'The New Cambridge History of Islam', url: 'https://www.cambridge.org/core/books/the-new-cambridge-history-of-islam/F5168228014274EAA4D7DCDB25627720' },
  bengal: { label: 'রিচার্ড ইটনের বাংলায় ইসলামের ইতিহাস নিয়ে গবেষণা', url: 'https://www.ucpress.edu/books/the-rise-of-islam-and-the-bengal-frontier-1204-1760/paper' }
};

const evidenceFor = (filter) => [...evidence.values()].filter(filter).map(evidenceBlock).join('');
const historyTopics = [
  ...history,
  ['research', 'গবেষণার সূচনা', 'বিশ্ব ও বাংলার ইতিহাসের প্রাথমিক পাঠতালিকা।', 'books']
];
const pageBodies = {
  journey: () => topicPage(journeys, undefined, 'journey'),
  'quran-hadith': href => `${dailyCards(href)}
    ${topicPage([
      ['reading-quran', 'কুরআন শেখা', 'আরবি পাঠ, বাংলা অর্থানুবাদ ও তাফসিরে প্রবেশের পাঠ।', 'book'],
      ['reading-hadith', 'হাদিস শেখা', 'গ্রন্থ, বর্ণনা ও হাদিসের মান সম্পর্কিত প্রাথমিক পাঠ।', 'quote']
    ], id => evidenceFor(record => !record.dailyDate && record.kind === (id === 'reading-quran' ? 'verse' : 'hadith')))}
    ${prose('সূত্র কীভাবে মিলিয়ে দেখা হবে', `<p>আয়াতের জন্য সূরা, আয়াত নম্বর, মূলপাঠ ও অনুবাদের সংস্করণ মিলিয়ে দেখা হবে। হাদিসের জন্য গ্রন্থ, অধ্যায়, সংস্করণ, নম্বর ও প্রযোজ্য মূল্যায়ন উল্লেখ করা হবে।</p>${sourceLinks([sources.tanzil, sources.tafsir, sources.hadith])}${arrowLink(href('editorial'), 'সম্পাদকীয় পদ্ধতি দেখুন')}`)}`,
  prayer: () => topicPage([...prayers,
    ['daily-deeds', 'দৈনন্দিন আমল', 'সকাল-সন্ধ্যার যিকর, ঘুম, খাবার ও দৈনন্দিন কাজের পাঠসূচি।', 'hands'],
    ['learn-prayer', 'নামাজ শেখা', 'অজু, নামাজের প্রস্তুতি, জুমা, সফর ও অসুস্থতায় প্রাসঙ্গিক বিষয়।', 'book']], undefined, 'prayer'),
  guidance: () => topicPage(guidance, undefined, 'guidance'),
  seerah: () => topicPage(seerah, undefined, 'seerah'),
  history: () => `<figure class="history-photo" id="masjid-al-aqsa">
    <img src="../assets/masjid-al-aqsa.jpg" width="1280" height="719" decoding="async" alt="আল-কিবলি মসজিদের পাথরের খিলান, ধূসর গম্বুজ ও সামনের খোলা চত্বর">
    <figcaption>
      <h2>মসজিদুল আকসা</h2>
      <p>জেরুজালেমের মসজিদুল আকসা প্রাঙ্গণে আল-কিবলি মসজিদ।</p>
      <p class="history-photo-credit">ছবি <a href="https://commons.wikimedia.org/wiki/File:Al-Aqsa_Mosque_(Jerusalem).jpg" lang="en">Yazan Jwailes</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" lang="en">CC BY-SA 4.0</a></p>
    </figcaption>
  </figure>` + topicPage(historyTopics, id => id === 'research' ? sourceLinks([sources.world, sources.bengal]) + badge(pending) : '', 'history'),
  library: href => topicPage(library.filter(([id]) => id !== 'articles'), id => {
    const listed = articles.filter(article => article.topic === id);
    const references = id === 'dua' ? evidenceFor(record => record.isDua === true) : '';
    return (listed.length ? articleListing(listed, href) : badge(pending)) + references
      + (libraryLinks[id] ? arrowLink(href(...libraryLinks[id]), 'সংশ্লিষ্ট পাঠ দেখুন') : '');
  }, 'library') + prose('প্রবন্ধ', arrowLink(href('articles'), 'সব প্রবন্ধ দেখুন')),
  articles: href => articleListing(articles, href),
  about: href => draftNote('এই পরিচিতির ভাষা সম্পাদকীয় পর্যালোচনার অপেক্ষায়।')
    + prose('আমাদের উদ্দেশ্য', '<p>আলোর পথে বাংলাভাষী পাঠকের জন্য ইসলামের প্রাথমিক শিক্ষা, দৈনন্দিন আমল, জীবনঘনিষ্ঠ বিষয়, সিরাত ও ইতিহাসের পাঠ সাজায়।</p>')
    + prose('আমাদের পদ্ধতি', `<p>পর্যালোচকের অনুমোদনের পর দলিল ও প্রবন্ধ প্রকাশের ব্যবস্থা রাখা হয়েছে। প্রতিটি প্রকাশিত লেখার সঙ্গে সূত্র ও সংশোধনের পথ থাকবে।</p>${arrowLink(href('editorial'), 'সম্পাদকীয় নীতিমালা')}${arrowLink(href('corrections'), 'ভুল সম্পর্কে জানান')}`),
  contact: href => prose('যোগাযোগের তথ্য', `<p>যোগাযোগের ইমেইল বা ফর্ম এখনো যোগ করা হয়নি।</p>${arrowLink(href('corrections'), 'সংশোধনের জন্য কী তথ্য লাগবে দেখুন')}`),
  editorial: href => draftNote('এটি প্রস্তাবিত সম্পাদকীয় নীতিমালা।')
    + prose('সূত্র ও পর্যালোচনা', '<p>কুরআনের মূলপাঠ, অনুবাদ, হাদিসের উদ্ধৃতি ও ব্যাখ্যা তাদের নির্দিষ্ট উৎসের সঙ্গে মিলিয়ে দেখার পর প্রকাশ করা হবে। অনুবাদকের নাম ও ব্যবহারের অনুমতি নথিভুক্ত থাকবে।</p>')
    + prose('প্রকাশের অবস্থা', '<ol><li>খসড়া</li><li>পর্যালোচনা অপেক্ষমাণ</li><li>অনুমোদিত</li><li>প্রকাশিত</li></ol><p>কোনো প্রকাশিত দলিল বা ব্যাখ্যা সংশোধনের প্রয়োজন হলে সংশোধিত সংস্করণ আবার পর্যালোচনায় যাবে।</p>')
    + prose('সংশোধন ও ব্যক্তিগত মাসআলা', `<p>ফতোয়া নয়। এই সাইটের পাঠগুলো শিক্ষামূলক। ব্যক্তিগত মাসআলার জন্য যোগ্য আলেমের সঙ্গে কথা বলুন।</p>${arrowLink(href('corrections'), 'তথ্য সংশোধনের অনুরোধ')}`),
  corrections: href => prose('অনুরোধের সঙ্গে যা রাখবেন', `<ol><li>পাতার লিংক ও শিরোনাম</li><li>যে অংশটিতে সমস্যা দেখেছেন, তার বিবরণ</li><li>সম্ভব হলে সঠিক তথ্য, সূত্র বা গ্রন্থের সংস্করণ</li></ol><p>অনুরোধ পাঠানোর ঠিকানা যোগাযোগ পাতায় যোগ করা হবে।</p>${arrowLink(href('contact'), 'যোগাযোগ পাতা')}`),
  privacy: href => draftNote('এটি গোপনীয়তা নীতির খসড়া; আইনি পর্যালোচনার পর চূড়ান্ত হবে।')
    + prose('আমরা কী তথ্য সংগ্রহ করি', '<p>এই সাইটে কোনো অ্যাকাউন্ট, ফর্ম, কুকি বা বিশ্লেষণ (অ্যানালিটিক্স) টুল নেই। আমরা আপনার নাম, ইমেইল বা অন্য কোনো ব্যক্তিগত তথ্য সংগ্রহ করি না।</p>')
    + prose('আপনার ব্রাউজারে যা থাকে', '<p>আপনি হালকা বা গাঢ় মোড বেছে নিলে সেই পছন্দটি শুধু আপনার ব্রাউজারের লোকাল স্টোরেজে থাকে। এটি আমাদের কাছে পাঠানো হয় না; ব্রাউজারের ডেটা মুছে ফেললে এটিও মুছে যায়।</p>')
    + prose('হোস্টিং', '<p>সাইটটি GitHub Pages-এ প্রকাশিত। পরিষেবা চালাতে GitHub নিজস্ব নীতি অনুযায়ী ভিজিটরের আইপি ঠিকানার মতো প্রযুক্তিগত তথ্য লগ করতে পারে।</p><ul class="sources"><li><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub-এর গোপনীয়তা বিবৃতি</a></li></ul>')
    + prose('পরিবর্তন ও যোগাযোগ', `<p>ভবিষ্যতে যোগাযোগ ফর্ম বা অ্যাকাউন্ট যোগ হলে এই নীতি হালনাগাদ করা হবে।</p>${arrowLink(href('contact'), 'যোগাযোগ পাতা')}`),
  terms: href => draftNote('এটি ব্যবহারের শর্তাবলির খসড়া; আইনি পর্যালোচনার পর চূড়ান্ত হবে।')
    + prose('শিক্ষামূলক উদ্দেশ্য', '<p>আলোর পথের পাঠগুলো সাধারণ শিক্ষার জন্য। এগুলো ফতোয়া নয়; ব্যক্তিগত মাসআলার জন্য যোগ্য আলেমের পরামর্শ নিন।</p>')
    + prose('বিষয়বস্তুর ব্যবহার', '<p>ব্যক্তিগত পাঠ ও অ-বাণিজ্যিক শিক্ষার জন্য সূত্রসহ (আলোর পথে ও পাতার লিংক) বিষয়বস্তু শেয়ার করতে পারেন। কুরআনের অনুবাদ, হাদিসের সংস্করণ ও ছবির ক্ষেত্রে সংশ্লিষ্ট উৎসের নিজস্ব লাইসেন্স প্রযোজ্য।</p>')
    + prose('নির্ভুলতা', `<p>আমরা সূত্র মিলিয়ে প্রকাশের চেষ্টা করি, তবু ভুল থাকতে পারে। কোনো ভুল চোখে পড়লে জানান।</p>${arrowLink(href('corrections'), 'তথ্য সংশোধনের অনুরোধ')}`)
    + prose('বাইরের লিংক', '<p>সাইটে অন্য ওয়েবসাইটের লিংক থাকতে পারে; সেসব সাইটের বিষয়বস্তু ও নীতির দায় তাদের নিজেদের।</p>')
};

function articlePage(article, href) {
  const related = articles.filter(entry => entry.id !== article.id && entry.topic === article.topic).slice(0, 3);
  const paragraphs = text => text.split(/\n\s*\n/).map(part => `<p>${escape(part)}</p>`).join('');
  return `<article class="article-body">
    <p class="article-byline">লেখক ${escape(article.author)} · <time datetime="${article.date}">${article.date}</time></p>
    ${prose('ভূমিকা', paragraphs(article.intro))}
    ${article.evidenceIds.length ? prose('কুরআন ও হাদিসের দলিল', article.evidenceIds.map(id => evidenceBlock(evidence.get(id))).join('')) : ''}
    ${prose('বাস্তব শিক্ষা', paragraphs(article.practice))}
    ${article.duaId ? prose('দোয়া', evidenceBlock(evidence.get(article.duaId))) : ''}
    ${prose('তথ্যসূত্র', sourceLinks(article.sources))}
    ${prose('পর্যালোচনা', reviewLine(article) + arrowLink(href('corrections'), 'তথ্য সংশোধনের অনুরোধ'))}
    ${related.length ? prose('সম্পর্কিত প্রবন্ধ', articleListing(related, href)) : ''}
  </article>`;
}

async function createPage(slug, contents) {
  const folder = slug ? join(output, ...slug.split('/')) : output;
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, 'index.html'), contents, 'utf8');
}

await mkdir(output, { recursive: true });
await cp(join(root, 'assets'), join(output, 'assets'), { recursive: true });
await createPage('', render('', 0, home));
for (const [slug, metadata] of Object.entries(pages)) {
  await createPage(slug, render(slug, 1, href => interior(metadata, pageBodies[slug](href), href), metadata));
}
const publicArticleIds = new Set(articles.map(article => article.id));
for (const entry of await readdir(join(output, 'articles'), { withFileTypes: true })) {
  if (entry.isDirectory() && /^[a-z0-9-]+$/.test(entry.name) && !publicArticleIds.has(entry.name)) {
    const staleIndex = join(output, 'articles', entry.name, 'index.html');
    try {
      const contents = await readFile(staleIndex, 'utf8');
      if (contents.startsWith('<!doctype html>')) await unlink(staleIndex);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
}
for (const article of articles) {
  const slug = `articles/${article.id}`;
  const metadata = [article.title, article.summary, 'file'];
  await createPage(slug, render(slug, 2, href => interior(metadata, articlePage(article, href), href, [['articles', 'প্রবন্ধ']]), metadata));
}
console.log(`Built ${Object.keys(pages).length + 1 + articles.length} pages with ${articles.length} published articles.`);
