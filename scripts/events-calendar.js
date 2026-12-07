const events = [
  {
    id: 'chair-yoga',
    title: 'Chair yoga',
    weekday: 2,
    time: '10:00',
    details: 'Free · Step-free'
  },
  {
    id: 'healthy-eating-with-diabetes',
    title: 'Healthy eating with diabetes',
    weekday: 2,
    time: '11:00',
    details: 'Free · Online option'
  },
  {
    id: 'art-and-chat',
    title: 'Art and chat',
    weekday: 2,
    time: '18:00',
    details: 'Free · Small group'
  },
  {
    id: 'walking-group',
    title: 'Walking group',
    weekday: 4,
    time: '11:00',
    details: 'Free · Outdoors'
  },
  {
    id: 'managing-anxiety',
    title: 'Managing anxiety',
    weekday: 6,
    time: '',
    details: 'For ages 8–12 and a parent'
  }
];

const calendarCaption = document.querySelector('[data-calendar-caption]');
const calendarBody = document.querySelector('[data-calendar-body]');
const selectedDateHeading = document.querySelector('[data-selected-date]');
const dayEventList = document.querySelector('[data-day-event-list]');
const currentWeekList = document.querySelector('[data-week-events="current"]');
const nextWeekList = document.querySelector('[data-week-events="next"]');
const monthShiftButtons = document.querySelectorAll('[data-month-shift]');

if (
  !calendarCaption ||
  !calendarBody ||
  !selectedDateHeading ||
  !dayEventList ||
  !currentWeekList ||
  !nextWeekList ||
  monthShiftButtons.length === 0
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
  return events
    .filter((event) => event.weekday === date.getDay())
    .sort((first, second) => (first.time || '99:99').localeCompare(second.time || '99:99'));
}

function makeEventFacts(event) {
  const facts = document.createElement('p');

  if (event.time) {
    const time = document.createElement('time');
    time.dateTime = event.time;
    time.textContent = event.time;
    facts.append(time, document.createTextNode(` · ${event.details}`));
  } else {
    facts.textContent = event.details;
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
    dateTime.textContent = date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
    dateParagraph.append(dateTime);
    article.append(dateParagraph);
  }

  const details = document.createElement('div');
  if (headingLevel === 4) {
    details.className = 'event-details';
  }

  const heading = document.createElement(`h${headingLevel}`);
  heading.textContent = event.title;
  details.append(heading, makeEventFacts(event));

  const bookingLink = document.createElement('a');
  bookingLink.className = 'button';
  bookingLink.href = `booking.html?event=${encodeURIComponent(event.id)}`;
  bookingLink.textContent = 'Book a place';
  details.append(bookingLink);

  article.append(details);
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
    message.textContent = 'No events scheduled for this day.';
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

function renderWeek(list, weekStart, excludePastDays) {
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
  renderWeek(currentWeekList, thisWeekStart, true);
  renderWeek(nextWeekList, addDays(thisWeekStart, 7), false);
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
}

renderCalendar();
renderSelectedDay();
renderUpcomingEvents();