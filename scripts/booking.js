const bookingForm = document.querySelector('[data-booking-form]');
const bookingPanels = [...document.querySelectorAll('[data-booking-panel]')];
const bookingMarkers = [...document.querySelectorAll('[data-booking-marker]')];
const eventChoice = document.querySelector('#event-choice');
const nextEventDate = document.querySelector('[data-next-event-date]');
const serviceDateNote = document.querySelector('[data-service-date-note]');
const bookingSelectionName = document.querySelector('[data-booking-selection-name]');
const bookingSelectionDetails = document.querySelector('[data-booking-selection-details]');
const bookingChange = document.querySelector('[data-booking-change]');
const bookingName = document.querySelector('#booking-name');
const bookingEmail = document.querySelector('#booking-email');
const bookingPhone = document.querySelector('#booking-phone');
const bookingStatus = document.querySelector('[data-booking-status]');
const bookingSubmit = document.querySelector('[data-booking-submit]');
const summaryPhoneRow = document.querySelector('[data-summary-phone-row]');
const summaryPhone = document.querySelector('[data-summary-phone]');
const bookingReview = document.querySelector('[data-booking-review]');
const bookingConfirmation = document.querySelector('[data-booking-confirmation]');
const bookingReference = document.querySelector('[data-booking-reference]');
const bookingRestart = document.querySelector('[data-booking-restart]');
const bookingConfirmationHeading = document.querySelector('#booking-confirmation-title');
const bookingConfirmationNote = document.querySelector('[data-booking-confirmation-note]');
const confirmationName = document.querySelector('[data-confirmation-name]');
const confirmationEvent = document.querySelector('[data-confirmation-event]');
const confirmationDate = document.querySelector('[data-confirmation-date]');
const confirmationLocation = document.querySelector('[data-confirmation-location]');
const fieldErrors = new Map([
  [eventChoice, document.querySelector('[data-field-error="event-choice"]')],
  [bookingName, document.querySelector('[data-field-error="booking-name"]')],
  [bookingEmail, document.querySelector('[data-field-error="booking-email"]')]
]);

if (
  !bookingForm ||
  bookingPanels.length !== 3 ||
  bookingMarkers.length !== 3 ||
  !eventChoice ||
  !nextEventDate ||
  !serviceDateNote ||
  !bookingSelectionName ||
  !bookingSelectionDetails ||
  !bookingChange ||
  !bookingName ||
  !bookingEmail ||
  !bookingPhone ||
  !bookingStatus ||
  !bookingSubmit ||
  !summaryPhoneRow ||
  !summaryPhone ||
  !bookingReview ||
  !bookingConfirmation ||
  !bookingReference ||
  !bookingRestart ||
  !bookingConfirmationHeading ||
  !bookingConfirmationNote ||
  !confirmationName ||
  !confirmationEvent ||
  !confirmationDate ||
  !confirmationLocation ||
  [...fieldErrors.values()].some((errorElement) => !errorElement)
) {
  throw new Error('The booking flow is missing required page elements.');
}

let currentStep = 1;
let selectedEventDate = null;
bookingForm.noValidate = true;
bookingSubmit.disabled = false;

function getSelectedEvent() {
  return eventChoice.options[eventChoice.selectedIndex];
}

function parseLocalDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function formatSessionDate(option, date) {
  const dateLabel = date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const timeLabel = option.dataset.time ? ` at ${option.dataset.time}` : '';
  return `${dateLabel}${timeLabel}`;
}

function getNextEventDate(option) {
  if (option.dataset.bookingType === 'service') {
    return 'Date and time to be arranged with the hub';
  }

  if (selectedEventDate) {
    return formatSessionDate(option, selectedEventDate);
  }

  const weekday = Number(option.dataset.weekday);
  const today = new Date();
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const daysUntilEvent = (weekday - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + daysUntilEvent);

  if (daysUntilEvent === 0 && option.dataset.time) {
    const [hour, minute] = option.dataset.time.split(':').map(Number);
    if (hour * 60 + minute <= today.getHours() * 60 + today.getMinutes()) {
      date.setDate(date.getDate() + 7);
    }
  }

  return formatSessionDate(option, date);
}

function updateEventPreview() {
  const option = getSelectedEvent();
  const hasSelection = Boolean(option && option.value);
  serviceDateNote.hidden = !hasSelection || option.dataset.bookingType !== 'service';

  if (!hasSelection) {
    nextEventDate.textContent = 'Choose an activity or service to see booking details.';
    return;
  }

  if (option.dataset.bookingType === 'service') {
    nextEventDate.textContent = `Service selected: ${option.textContent.trim()} · ${option.dataset.location}`;
    return;
  }

  const sessionLabel = selectedEventDate ? 'Selected session' : 'Next session';
  nextEventDate.textContent = `${sessionLabel}: ${getNextEventDate(option)} · ${option.dataset.location}`;
}

function updateSummary() {
  const option = getSelectedEvent();
  const summaryEvent = document.querySelector('[data-summary-event]');
  const summaryDate = document.querySelector('[data-summary-date]');
  const summaryLocation = document.querySelector('[data-summary-location]');
  const summaryName = document.querySelector('[data-summary-name]');
  const summaryEmail = document.querySelector('[data-summary-email]');

  if (!option || !option.value || !summaryEvent || !summaryDate || !summaryLocation || !summaryName || !summaryEmail) {
    throw new Error('The booking summary is missing a required value or page element.');
  }

  summaryEvent.textContent = option.textContent.split(' · ')[0];
  summaryDate.textContent = getNextEventDate(option);
  summaryLocation.textContent = option.dataset.location;
  summaryName.textContent = bookingName.value.trim();
  summaryEmail.textContent = bookingEmail.value.trim();
  summaryPhone.textContent = bookingPhone.value.trim();
  summaryPhoneRow.hidden = !summaryPhone.textContent;
}

function updateBookingSelection() {
  const option = getSelectedEvent();
  if (!option || !option.value) {
    throw new Error('A booking selection is required before showing the details step.');
  }

  bookingSelectionName.textContent = option.textContent.split(' · ')[0];
  bookingSelectionDetails.textContent = option.dataset.bookingType === 'service'
    ? 'Date and location to be arranged with the hub'
    : `${getNextEventDate(option)} · ${option.dataset.location}`;
}

function setStep(step) {
  currentStep = step;
  if (step === 2) {
    updateBookingSelection();
  }

  for (const panel of bookingPanels) {
    panel.hidden = Number(panel.dataset.bookingPanel) !== step;
  }
  for (const marker of bookingMarkers) {
    if (Number(marker.dataset.bookingMarker) === step) {
      marker.setAttribute('aria-current', 'step');
    } else {
      marker.removeAttribute('aria-current');
    }
  }

  bookingStatus.textContent = '';
  bookingPanels[step - 1].querySelector('legend').focus();
}

function getValidationMessage(control) {
  if (control === eventChoice && !control.value) {
    return 'Choose an activity or service to continue.';
  }
  if (control === bookingName && !bookingName.value.trim()) {
    return 'Enter your full name.';
  }
  if (control === bookingEmail) {
    const email = bookingEmail.value.trim();
    if (!email) {
      return 'Enter your email address.';
    }
    if (!bookingEmail.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return 'Enter a valid email address, such as name@example.com.';
    }
  }
  return control.checkValidity() ? '' : control.validationMessage;
}

function setFieldError(control, message) {
  const errorElement = fieldErrors.get(control);
  if (!errorElement) {
    return;
  }

  errorElement.textContent = message;
  errorElement.hidden = !message;
  control.setAttribute('aria-invalid', String(Boolean(message)));
}

function validateCurrentPanel() {
  const activePanel = bookingPanels[currentStep - 1];
  const controls = activePanel.querySelectorAll('input, select, textarea');
  let firstInvalidControl = null;

  for (const control of controls) {
    const message = getValidationMessage(control);
    setFieldError(control, message);

    if (message && !firstInvalidControl) {
      firstInvalidControl = control;
    }
  }

  if (firstInvalidControl) {
    firstInvalidControl.focus();
    return false;
  }
  return true;
}

function refreshFieldError(control) {
  const errorElement = fieldErrors.get(control);
  if (!errorElement || errorElement.hidden) {
    return;
  }
  setFieldError(control, getValidationMessage(control));
}

function makeReferenceCode() {
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
  return `CWH-${suffix}`;
}

function advanceStep() {
  if (!validateCurrentPanel()) {
    return;
  }
  if (currentStep === 2) {
    updateSummary();
  }
  setStep(Math.min(currentStep + 1, bookingPanels.length));
}

for (const button of document.querySelectorAll('[data-booking-next]')) {
  button.addEventListener('click', advanceStep);
  button.disabled = false;
}

for (const button of document.querySelectorAll('[data-booking-back]')) {
  button.addEventListener('click', () => setStep(Math.max(currentStep - 1, 1)));
  button.disabled = false;
}

bookingChange.addEventListener('click', () => setStep(1));
bookingChange.disabled = false;

eventChoice.addEventListener('change', () => {
  selectedEventDate = null;
  bookingStatus.textContent = '';
  updateEventPreview();
  refreshFieldError(eventChoice);
});
bookingName.addEventListener('input', () => refreshFieldError(bookingName));
bookingEmail.addEventListener('input', () => refreshFieldError(bookingEmail));
bookingRestart.addEventListener('click', () => {
  bookingForm.reset();
  eventChoice.value = '';
  selectedEventDate = null;
  bookingConfirmation.hidden = true;
  bookingReview.hidden = false;
  bookingStatus.textContent = '';
  for (const control of fieldErrors.keys()) {
    setFieldError(control, '');
  }
  updateEventPreview();
  setStep(1);
});
bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (currentStep < bookingPanels.length) {
    advanceStep();
    return;
  }
  if (!validateCurrentPanel()) {
    return;
  }

  const option = getSelectedEvent();
  confirmationName.textContent = bookingName.value.trim();
  confirmationEvent.textContent = option.textContent.split(' · ')[0];
  confirmationDate.textContent = getNextEventDate(option);
  confirmationLocation.textContent = option.dataset.location;
  bookingReference.textContent = makeReferenceCode();
  bookingReview.hidden = true;
  bookingConfirmation.hidden = false;
  bookingConfirmationNote.textContent = getSelectedEvent().dataset.bookingType === 'service'
    ? 'A member of the hub will confirm the final date, time and location with you.'
    : '';
  bookingConfirmationHeading.focus();
});

const searchParams = new URLSearchParams(window.location.search);
const requestedEvent = searchParams.get('event');
const requestedEventOption = [...eventChoice.options].find((option) => option.value === requestedEvent);
if (requestedEvent && requestedEventOption) {
  eventChoice.value = requestedEvent;
  const requestedDateValue = searchParams.get('date');
  if (requestedDateValue) {
    const requestedDate = parseLocalDate(requestedDateValue);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!requestedDate) {
      bookingStatus.textContent = 'The selected event date is invalid. Showing the next session instead.';
    } else if (
      requestedDate < today ||
      requestedDate.getDay() !== Number(requestedEventOption.dataset.weekday)
    ) {
      bookingStatus.textContent = 'The selected date is no longer available for this event. Showing the next session instead.';
    } else {
      selectedEventDate = requestedDate;
    }
  }
}
const requestedService = searchParams.get('service');
if (!requestedEvent && requestedService) {
  const serviceOption = [...eventChoice.options].find((option) => option.dataset.serviceId === requestedService);
  if (serviceOption) {
    eventChoice.value = serviceOption.value;
  } else {
    bookingStatus.textContent = 'That service could not be found. Please choose an option from the list.';
  }
}
updateEventPreview();
