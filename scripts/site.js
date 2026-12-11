const sitePages = new Set(['home', 'services', 'events', 'news', 'contact', 'about', 'booking']);
const rootElement = document.documentElement;
const isTextSizeLarge = localStorage.getItem('cwh-text-size') === 'large';
rootElement.dataset.textSize = isTextSizeLarge ? 'aaa' : 'aa';

if (localStorage.getItem('cwh-theme') === 'dark') {
  rootElement.dataset.theme = 'dark';
} else {
  delete rootElement.dataset.theme;
}

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const urlPath = window.location.pathname.replace(/\\/g, '/');
    const pathSegments = urlPath.split('/');
    const pageFile = pathSegments[pathSegments.length - 1].replace(/\.html$/i, '');
    const currentPage = pageFile === 'index' || !pageFile ? 'home' : pageFile;
    if (!sitePages.has(currentPage)) {
      throw new Error(`Unknown site header page: ${currentPage}`);
    }

    const isInPagesDirectory = pathSegments[pathSegments.length - 2] === 'pages';
    const root = isInPagesDirectory ? '../' : '';
    const pages = isInPagesDirectory ? '' : 'pages/';
    const routes = {
      home: `${root}index.html`,
      services: `${pages}services.html`,
      events: `${pages}events.html`,
      news: `${pages}news.html`,
      contact: `${pages}contact.html`,
      about: `${pages}about.html`,
      booking: `${pages}booking.html`,
    };
    const navIcons = {
      home: 'house-icon.png',
      services: 'heart-handshake.png',
      events: 'event-calendar-icon.png',
      news: 'news-and-stories-icon.png',
      contact: 'phone-icon.png',
      about: 'info-circle-line-icon.png',
    };
    const navLink = (page, label) =>
      `<a href="${routes[page]}"${currentPage === page ? ' aria-current="page"' : ''}><img class="primary-nav__icon" src="${root}assets/icons/${navIcons[page]}" alt="" aria-hidden="true"><span>${label}</span></a>`;

    const template = document.createElement('template');
    template.innerHTML = `
      <header class="site-header">
        <a class="brand" href="${routes.home}">
          <img class="brand-mark" src="${root}assets/icons/cwh-icon.png" alt="" width="70" height="70">
          <span class="brand-name">Community <strong>Well-being Hub</strong></span>
        </a>
        <button class="menu-toggle" type="button" aria-controls="site-navigation" aria-expanded="false" data-menu-toggle data-menu-icon="${root}assets/icons/hamburger.png">
          <span class="menu-toggle__icon" aria-hidden="true"></span>
          <span>Menu</span>
        </button>
        <nav class="site-nav" id="site-navigation" aria-label="Primary navigation">
          <div class="primary-nav">
            ${navLink('home', 'Home')}
            ${navLink('services', 'Services')}
            ${navLink('events', 'Events')}
            ${navLink('news', 'News &amp; stories')}
            ${navLink('contact', 'Contact')}
            ${navLink('about', 'About')}
          </div>
          <div class="header-tools">
            <div class="text-size-controls">
              <button type="button" data-text-size-toggle aria-label="Increase text size">A+</button>
            </div>
            <button class="theme-toggle" type="button" data-theme-toggle aria-pressed="false">Dark mode</button>
            <span class="language-badge" aria-hidden="true">EN</span>
            <a class="urgent-menu-link" href="${routes.contact}#urgent-help">Urgent help</a>
            <a class="button button--small button--nav" href="${routes.booking}#booking-form">Book a place</a>
          </div>
        </nav>
      </header>
    `;
    this.replaceWith(template.content);
  }
}

if (!customElements.get('site-header')) {
  customElements.define('site-header', SiteHeader);
}

document.documentElement.classList.add('js-ready');

const urgentHelpNotice = document.querySelector('.notice-bar');
if (urgentHelpNotice) {
  const dismissButton = urgentHelpNotice.querySelector('.notice-bar__dismiss');
  if (!dismissButton) {
    throw new Error('The urgent help notice is missing its dismiss button.');
  }

  const urgentHelpDismissedKey = 'urgent-help-notice-dismissed';
  if (sessionStorage.getItem(urgentHelpDismissedKey) === 'true') {
    urgentHelpNotice.hidden = true;
  }

  dismissButton.addEventListener('click', () => {
    sessionStorage.setItem(urgentHelpDismissedKey, 'true');
    urgentHelpNotice.hidden = true;
  });
}

const bookingBackLink = document.querySelector('[data-booking-return]');
if (bookingBackLink) {
  const currentUrl = new URL(window.location.href);
  const siteRootPath = currentUrl.pathname.replace(/pages\/booking\.html$/i, '');
  const previousUrl = document.referrer ? new URL(document.referrer) : null;
  const hasInternalPreviousPage =
    previousUrl &&
    previousUrl.protocol === currentUrl.protocol &&
    previousUrl.host === currentUrl.host &&
    previousUrl.pathname.startsWith(siteRootPath) &&
    previousUrl.pathname !== currentUrl.pathname;

  if (hasInternalPreviousPage) {
    bookingBackLink.href = previousUrl.href;
  }

  bookingBackLink.addEventListener('click', (event) => {
    if (window.history.length > 1) {
      event.preventDefault();
      window.history.back();
    }
  });
}

const menuToggle = document.querySelector('[data-menu-toggle]');
const siteNavigation = document.querySelector('#site-navigation');

if (menuToggle && siteNavigation) {
  function renderMenuToggle(isOpen) {
    const label = document.createElement('span');
    label.textContent = isOpen ? 'Close menu' : 'Menu';

    if (isOpen) {
      menuToggle.replaceChildren(label);
      return;
    }

    const icon = document.createElement('span');
    const iconUrl = new URL(menuToggle.dataset.menuIcon, window.location.href);
    icon.style.setProperty('--menu-icon-image', `url("${iconUrl.href}")`);
    icon.setAttribute('aria-hidden', 'true');
    icon.className = 'menu-toggle__icon';
    menuToggle.replaceChildren(icon, label);
  }

  renderMenuToggle(false);

  function closeMenu(returnFocus) {
    siteNavigation.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    renderMenuToggle(false);

    if (returnFocus) {
      menuToggle.focus();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
  const arrows = document.querySelectorAll(".action-card__arrow");
  if (!arrows.length) return;

  const isSubpage = window.location.pathname.includes("/pages/");
  const iconPath = `${isSubpage ? ".." : "."}/assets/icons/arrow-right.svg`;

  for (const arrow of arrows) {
    if (arrow.children.length > 0) continue;
    const img = document.createElement("img");
    img.src = iconPath;
    img.alt = "";
    img.width = 16;
    img.height = 16;
    arrow.append(img);
  }
});

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    siteNavigation.classList.toggle('is-open', !isOpen);
    renderMenuToggle(!isOpen);
  });

  siteNavigation.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      closeMenu(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu(true);
    }
  });
}

for (const button of document.querySelectorAll('[data-text-size-toggle]')) {
  const isLarger = rootElement.dataset.textSize === 'aaa';
  button.textContent = isLarger ? 'A-' : 'A+';
  button.setAttribute('aria-label', isLarger ? 'Restore standard text size' : 'Increase text size');

  button.addEventListener('click', () => {
    const isLarger = rootElement.dataset.textSize === 'aaa';
    if (isLarger) {
      rootElement.dataset.textSize = 'aa';
      localStorage.setItem('cwh-text-size', 'standard');
      button.textContent = 'A+';
      button.setAttribute('aria-label', 'Increase text size');
    } else {
      rootElement.dataset.textSize = 'aaa';
      localStorage.setItem('cwh-text-size', 'large');
      button.textContent = 'A-';
      button.setAttribute('aria-label', 'Restore standard text size');
    }
  });
}

for (const button of document.querySelectorAll('[data-theme-toggle]')) {
  const isDark = rootElement.dataset.theme === 'dark';
  button.setAttribute('aria-pressed', String(isDark));
  button.textContent = isDark ? 'Light mode' : 'Dark mode';

  button.addEventListener('click', () => {
    const isDark = rootElement.dataset.theme === 'dark';
    if (isDark) {
      delete rootElement.dataset.theme;
      button.textContent = 'Dark mode';
      localStorage.setItem('cwh-theme', 'light');
    } else {
      rootElement.dataset.theme = 'dark';
      button.textContent = 'Light mode';
      localStorage.setItem('cwh-theme', 'dark');
    }
    button.setAttribute('aria-pressed', String(!isDark));
  });
}

for (const form of document.querySelectorAll('[data-demo-form]')) {
  const submitButton = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-form-status]');

  if (!submitButton || !status) {
    throw new Error('The contact form is missing its demo status or submit button.');
  }

  submitButton.disabled = false;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    status.textContent = 'Thank you — your message has been sent.';
  });
}

const contactTopic = document.querySelector('#contact-topic');
if (contactTopic) {
  const requestedTopic = new URLSearchParams(window.location.search).get('service');
  if (requestedTopic && [...contactTopic.options].some((option) => option.value === requestedTopic)) {
    contactTopic.value = requestedTopic;
  }
}

const contactHint = document.querySelector('[data-contact-hint]');
const contactLayout = document.querySelector('.contact-layout');
if (contactHint && contactLayout && 'IntersectionObserver' in window) {
  const contactHintObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      contactHint.hidden = true;
    } else if (entry.boundingClientRect.top > 0) {
      contactHint.hidden = false;
    }
  });
  contactHintObserver.observe(contactLayout);
}
