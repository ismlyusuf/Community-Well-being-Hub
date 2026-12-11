# Community Well-being Hub

A responsive front-end website prototype for a fictional community well-being hub. It helps visitors explore local support services and activities, find community news and stories, contact the hub, and follow a sample booking flow.

## Features

- Responsive pages for Home, Services, Events, News and Stories, Contact, About, and Booking.
- Service categories, keyword search, and filters.
- Service details presented in an accessible dialog.
- Event browsing in list and calendar views.
- A three-step booking demonstration with validation, review, and confirmation screens.
- Contact form demonstration, frequently asked questions, and urgent-support information.
- Shared navigation with current-page indication, a skip link, and a dismissible urgent-help notice.
- Dark mode and text-size controls that remember the visitor's preferences across pages.


## Technology

The prototype uses HTML, CSS, and vanilla JavaScript. It does not require a package manager or a build step.

## Run locally

1. Open the project root folder in a code editor.
2. Start a local web server from the project root, for example with the VS Code Live Server extension.
3. Open `index.html` through that server.

Using a local server keeps relative links and assets working when navigating between the root page and files in `pages/`.

## Project structure

```text
.
├── index.html
├── assets/
│   ├── icons/
│   └── images/
├── css/
│   ├── global.css
│   ├── home.css
│   ├── about.css
│   ├── booking.css
│   ├── contact.css
│   ├── events.css
│   ├── news.css
│   └── services.css
├── pages/
│   ├── about.html
│   ├── booking.html
│   ├── contact.html
│   ├── events.html
│   ├── news.html
│   └── services.html
└── scripts/
    ├── booking.js
    ├── events-calendar.js
    ├── home.js
    ├── news-filter.js
    ├── service-dialog.js
    ├── services-search.js
    └── site.js
```

## Accessibility

The interface uses semantic page regions, headings, labelled form controls, visible keyboard focus, and keyboard-operable controls. Dynamic search and filter results and form messages are announced to assistive technologies where appropriate. The prototype also provides dark mode and text resizing.

Accessibility was reviewed with manual keyboard navigation and the WAVE browser extension. These checks cover the pages and states inspected; they do not establish full WCAG conformance.

## Prototype limitations

This is a front-end demonstration with no back-end. Booking and contact submissions are not sent to a server, and confirmation screens do not represent real reservations. Review sample contact details, service information, schedules, and local-support information before using the prototype outside coursework.