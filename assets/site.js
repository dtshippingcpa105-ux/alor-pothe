const menu = document.querySelector('.menu-control');
const navigation = document.querySelector('#navigation');
const more = navigation.querySelector('.nav-more');
const mobile = window.matchMedia('(max-width: 900px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন');
  navigation.classList.toggle('is-open', open);
  if (!open) more.open = false;
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (!more.contains(event.target)) more.open = false;
  if (!navigation.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (more.open) {
    more.open = false;
    more.querySelector('summary').focus();
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const dhakaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit'
});
const dateParts = Object.fromEntries(dhakaDate.formatToParts(new Date()).map(({ type, value }) => [type, value]));
const today = [dateParts.year, dateParts.month, dateParts.day].join('-');
for (const template of document.querySelectorAll('template[data-date]')) {
  if (template.dataset.date !== today) continue;
  document.querySelector(`[data-daily="${template.dataset.kind}"]`)
    ?.replaceChildren(template.content.cloneNode(true));
}
