const events = [
  {
    id: 'chair-yoga',
    title: 'Chair yoga',
    weekday: 2,
    time: '10:00',
    category: 'physical-activity',
    categoryLabel: 'Physical activity',
    features: ['Free', 'Step-free', 'Hub Room 2']
  },
  {
    id: 'healthy-eating-with-diabetes',
    title: 'Healthy eating with diabetes',
    weekday: 2,
    time: '11:00',
    category: 'nutrition',
    categoryLabel: 'Food and nutrition',
    features: ['Free', 'Online option']
  },
  {
    id: 'art-and-chat',
    title: 'Art and chat',
    weekday: 2,
    time: '18:00',
    category: 'social-connection',
    categoryLabel: 'Social connection',
    features: ['Free', 'Small group']
  },
  {
    id: 'walking-group',
    title: 'Walking group',
    weekday: 4,
    time: '11:00',
    category: 'physical-activity',
    categoryLabel: 'Physical activity',
    features: ['Free', 'Outdoors', 'Meet at hub entrance']
  },
  {
    id: 'managing-anxiety',
    title: 'Managing anxiety',
    weekday: 6,
    time: '',
    category: 'family-support',
    categoryLabel: 'Family support',
    features: ['Free', 'Ages 8–12 + parent', 'Hub Room 2']
  }
];

const calendarCaption = document.querySelector('[data-calendar-caption]');
const calendarBody = document.querySelector('[data-calendar-body]');
const selectedDateHeading = document.querySelector('[data-selected-date]');
const dayEventList = document.querySelector('[data-day-event-list]');
const currentWeekList = document.querySelector('[data-week-events="current"]');
const nextWeekList = document.querySelector('[data-week-events="next"]');
const currentWeekCount = document.querySelector('[data-week-event-count="current"]');
const nextWeekCount = document.querySelector('[data-week-event-count="next"]');
const monthShiftButtons = document.querySelectorAll('[data-month-shift]');
const eventViewButtons = document.querySelectorAll('[data-event-view-button]');
const eventViewPanels = document.querySelectorAll('[data-event-view-panel]');

if (
  !calendarCaption ||
  !calendarBody ||
  !selectedDateHeading ||
  !dayEventList ||
  !currentWeekList ||
  !nextWeekList ||
  !currentWeekCount ||
  !nextWeekCount ||
  monthShiftButtons.length === 0 ||
  eventViewButtons.length !== 2 ||
  eventViewPanels.length !== 2
) {
  throw new Error('The events calendar is missing required page elements.');
}

const today = getLocalDate(new Date());
let selectedDate = today;
let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);

function getLocalDate(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, amount) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatLongDate(date) {
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function getEventsForDate(date) {
  if (date < today) {
    return [];
  }

  return events
    .filter((event) => event.weekday === date.getDay())
    .sort((first, second) => (first.time || '99:99').localeCompare(second.time || '99:99'));
}

function makeEventFacts(event) {
  const facts = document.createElement('ul');
  facts.className = 'event-facts';

  if (event.time) {
    const item = document.createElement('li');
    item.className = 'event-fact event-fact--time';
    const icon = document.createElement('span');
    icon.className = 'event-clock';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '◷';
    const time = document.createElement('time');
    time.dateTime = event.time;
    time.textContent = event.time;
    item.append(icon, time);
    facts.append(item);
  }

  for (const feature of event.features) {
    const item = document.createElement('li');
    item.className = 'event-fact';
    item.textContent = feature;
    facts.append(item);
  }

  return facts;
}

function makeEventListItem(event, date, headingLevel, articleClass) {
  const item = document.createElement('li');
  const article = document.createElement('article');
  article.className = articleClass;

  if (headingLevel === 4) {
    const dateParagraph = document.createElement('p');
    dateParagraph.className = 'event-date';
    const dateTime = document.createElement('time');
    dateTime.dateTime = toISODate(date);
    const weekday = document.createElement('span');
    weekday.className = 'event-date__weekday';
    weekday.textContent = date.toLocaleDateString('en-GB', { weekday: 'short' });
    const day = document.createElement('strong');
    day.className = 'event-date__day';
    day.textContent = String(date.getDate());
    const month = document.createElement('span');
    month.className = 'event-date__month';
    month.textContent = date.toLocaleDateString('en-GB', { month: 'short' });
    dateTime.append(weekday, day, month);
    dateParagraph.append(dateTime);
    article.append(dateParagraph);
  }

  article.dataset.category = event.category;
  const details = document.createElement('div');
  if (headingLevel === 4) {
    details.className = 'event-details';
  }

  const category = document.createElement('p');
  category.className = 'event-category';
  category.textContent = `${event.categoryLabel} · Every week`;
  const heading = document.createElement(`h${headingLevel}`);
  heading.textContent = event.title;
  details.append(category, heading, makeEventFacts(event));

  const bookingLink = document.createElement('a');
  bookingLink.className = 'button';
  bookingLink.href = `booking.html?event=${encodeURIComponent(event.id)}&date=${encodeURIComponent(toISODate(date))}`;
  bookingLink.textContent = 'Book a place';
  bookingLink.setAttribute('aria-label', `Book a place for ${event.title}`);

  if (headingLevel === 4) {
    article.append(details, bookingLink);
  } else {
    details.append(bookingLink);
    article.append(details);
  }
  item.append(article);
  return item;
}

function renderCalendar() {
  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const firstDayOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weekCount = Math.ceil((firstDayOffset + daysInMonth) / 7);
  const rows = document.createDocumentFragment();

  calendarCaption.textContent = displayedMonth.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric'
  });

  for (let week = 0; week < weekCount; week += 1) {
    const row = document.createElement('tr');

    for (let weekday = 0; weekday < 7; weekday += 1) {
      const cell = document.createElement('td');
      const dayNumber = week * 7 + weekday - firstDayOffset + 1;

      if (dayNumber >= 1 && dayNumber <= daysInMonth) {
        const date = new Date(year, month, dayNumber);
        const dayEvents = getEventsForDate(date);
        const button = document.createElement('button');
        button.className = 'calendar-day';
        button.type = 'button';
        button.textContent = String(dayNumber);
        button.dataset.calendarDate = toISODate(date);
        const eventCountLabel = dayEvents.length === 1 ? '1 event' : `${dayEvents.length} events`;
        button.setAttribute('aria-label', `${formatLongDate(date)}, ${eventCountLabel}`);
        button.setAttribute('aria-pressed', String(isSameDate(date, selectedDate)));

        if (dayEvents.length > 0) {
          button.classList.add('has-events');
        }
        if (isSameDate(date, today)) {
          button.setAttribute('aria-current', 'date');
          button.classList.add('is-today');
        }

        button.addEventListener('click', () => {
          selectedDate = date;
          renderCalendar();
          renderSelectedDay();
          const selectedDayButton = calendarBody.querySelector(
            `[data-calendar-date="${toISODate(date)}"]`
          );
          if (!selectedDayButton) {
            throw new Error('The selected calendar date is missing after rendering.');
          }
          selectedDayButton.focus();
        });

        cell.append(button);
      }

      row.append(cell);
    }

    rows.append(row);
  }

  calendarBody.replaceChildren(rows);
}

function isSameDate(first, second) {
  return first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate();
}

function renderSelectedDay() {
  const dateTime = document.createElement('time');
  dateTime.dateTime = toISODate(selectedDate);
  dateTime.textContent = formatLongDate(selectedDate);
  selectedDateHeading.replaceChildren(dateTime);

  const dayEvents = getEventsForDate(selectedDate);
  if (dayEvents.length === 0) {
    const item = document.createElement('li');
    const message = document.createElement('p');
    const hasPastRecurringEvents = selectedDate < today &&
      events.some((event) => event.weekday === selectedDate.getDay());
    message.textContent = hasPastRecurringEvents
      ? 'Events scheduled for this day have already taken place.'
      : 'No events scheduled for this day.';
    item.append(message);
    dayEventList.replaceChildren(item);
    return;
  }

  const items = dayEvents.map((event) => makeEventListItem(event, selectedDate, 3, 'day-event'));
  dayEventList.replaceChildren(...items);
}

function getMonday(date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

function renderWeek(list, countElement, weekStart, excludePastDays) {
  const entries = [];

  for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
    const date = addDays(weekStart, dayOffset);
    if (excludePastDays && date < today) {
      continue;
    }

    for (const event of getEventsForDate(date)) {
      entries.push(makeEventListItem(event, date, 4, 'event-listing'));
    }
  }

  countElement.textContent = `${entries.length} ${entries.length === 1 ? 'event' : 'events'}`;

  if (entries.length === 0) {
    const item = document.createElement('li');
    const message = document.createElement('p');
    message.textContent = excludePastDays ? 'No more events this week.' : 'No events scheduled next week.';
    item.append(message);
    list.replaceChildren(item);
    return;
  }

  list.replaceChildren(...entries);
}

function renderUpcomingEvents() {
  const thisWeekStart = getMonday(today);
  renderWeek(currentWeekList, currentWeekCount, thisWeekStart, true);
  renderWeek(nextWeekList, nextWeekCount, addDays(thisWeekStart, 7), false);
}

function setEventView(view) {
  if (view !== 'list' && view !== 'calendar') {
    throw new Error(`Unknown events view: ${view}`);
  }

  for (const button of eventViewButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.eventViewButton === view));
  }

  for (const panel of eventViewPanels) {
    panel.hidden = panel.dataset.eventViewPanel !== view;
  }
}

for (const button of eventViewButtons) {
  button.addEventListener('click', () => setEventView(button.dataset.eventViewButton));
  button.disabled = false;
}

for (const button of monthShiftButtons) {
  button.addEventListener('click', () => {
    const shift = Number(button.dataset.monthShift);
    if (shift !== -1 && shift !== 1) {
      throw new Error('Calendar month navigation must shift by one month.');
    }

    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + shift, 1);
    const lastDayOfMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 0).getDate();
    selectedDate = new Date(
      displayedMonth.getFullYear(),
      displayedMonth.getMonth(),
      Math.min(selectedDate.getDate(), lastDayOfMonth)
    );
    renderCalendar();
    renderSelectedDay();
  });
  button.disabled = false;
}

setEventView('list');
renderCalendar();
renderSelectedDay();
renderUpcomingEvents();