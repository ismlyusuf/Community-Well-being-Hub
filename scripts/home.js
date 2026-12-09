const eventCards = Array.from(document.querySelectorAll('[data-home-event]'));
const eventFilters = Array.from(document.querySelectorAll('[data-home-event-filter]'));
const eventStatus = document.querySelector('[data-home-event-status]');
const emptyEventsMessage = document.querySelector('[data-home-event-empty]');

if (eventCards.length === 0 || eventFilters.length !== 3 || !eventStatus || !emptyEventsMessage) {
  throw new Error('The homepage event filters are missing required page elements.');
}

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const weekStart = new Date(today);
weekStart.setDate(weekStart.getDate() - ((today.getDay() + 6) % 7));
const weekEnd = new Date(weekStart);
weekEnd.setDate(weekEnd.getDate() + 6);

function toLocalISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getNextOccurrence(weekday, time) {
  const date = new Date(today);
  const daysUntil = (weekday - today.getDay() + 7) % 7;
  date.setDate(date.getDate() + daysUntil);

  if (daysUntil === 0 && time) {
    const [hours, minutes] = time.split(':').map(Number);
    const eventMinutes = hours * 60 + minutes;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    if (currentMinutes >= eventMinutes) {
      date.setDate(date.getDate() + 7);
    }
  }

  return date;
}

const upcomingEvents = eventCards.map((card) => {
  const weekday = Number(card.dataset.weekday);
  const time = card.dataset.eventTime;
  const dateElement = card.querySelector('[data-home-event-date]');
  const weekdayElement = card.querySelector('[data-event-weekday]');
  const dayElement = card.querySelector('[data-event-day]');
  const monthElement = card.querySelector('[data-event-month]');

  if (
    !Number.isInteger(weekday) ||
    weekday < 0 ||
    weekday > 6 ||
    (time !== '' && !/^\d{2}:\d{2}$/.test(time)) ||
    !dateElement ||
    !weekdayElement ||
    !dayElement ||
    !monthElement
  ) {
    throw new Error('A homepage event is missing valid scheduling data.');
  }

  const date = getNextOccurrence(weekday, time);
  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });

  dateElement.dateTime = toLocalISODate(date);
  dateElement.setAttribute('aria-label', dateLabel.format(date));
  weekdayElement.textContent = new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(date);
  dayElement.textContent = String(date.getDate());
  monthElement.textContent = new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date);

  return {
    card,
    date,
    tags: (card.dataset.eventTags || '').split(/\s+/).filter(Boolean)
  };
});

function applyEventFilter(filter) {
  const matchingEvents = upcomingEvents.filter(({ date, tags }) => {
    if (filter === 'week') {
      return date >= today && date <= weekEnd;
    }

    return tags.includes(filter);
  });

  upcomingEvents.forEach(({ card }) => {
    card.hidden = !matchingEvents.some((event) => event.card === card);
  });

  eventFilters.forEach((button) => {
    const isSelected = button.dataset.homeEventFilter === filter;
    button.setAttribute('aria-pressed', String(isSelected));
  });

  emptyEventsMessage.hidden = matchingEvents.length > 0;
  if (matchingEvents.length === 0) {
    eventStatus.textContent = 'No activities match this filter.';
    return;
  }

  const filterLabels = {
    week: 'scheduled for the rest of this week',
    'step-free': 'with step-free access',
    online: 'with an online option'
  };
  eventStatus.textContent = `Showing ${matchingEvents.length} ${matchingEvents.length === 1 ? 'activity' : 'activities'} ${filterLabels[filter]}.`;
}

eventFilters.forEach((button) => {
  button.disabled = false;
  button.addEventListener('click', () => applyEventFilter(button.dataset.homeEventFilter));
});

applyEventFilter('week');
