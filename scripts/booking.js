const bookingForm = document.querySelector('[data-booking-form]');
const bookingPanels = [...document.querySelectorAll('[data-booking-panel]')];
const bookingMarkers = [...document.querySelectorAll('[data-booking-marker]')];
const eventChoice = document.querySelector('#event-choice');
const nextEventDate = document.querySelector('[data-next-event-date]');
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
bookingForm.noValidate = true;
bookingSubmit.disabled = false;

function getSelectedEvent() {
  return eventChoice.options[eventChoice.selectedIndex];
}

function getNextEventDate(option) {
  if (option.dataset.bookingType === 'service') {
    return 'Date and time to be arranged with the hub';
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

  const dateLabel = date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const timeLabel = option.dataset.time ? ` at ${option.dataset.time}` : '';
  return `${dateLabel}${timeLabel}`;
}

function updateEventPreview() {
  const option = getSelectedEvent();
  const hasSelection = Boolean(option && option.value);

  if (!hasSelection) {
    nextEventDate.textContent = 'Choose an activity or service to see booking details.';
    return;
  }

  if (option.dataset.bookingType === 'service') {
    nextEventDate.textContent = `Service selected: ${option.textContent.trim()} · ${option.dataset.location}`;
    return;
  }

  nextEventDate.textContent = `Next session: ${getNextEventDate(option)} · ${option.dataset.location}`;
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

function setStep(step) {
  currentStep = step;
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

eventChoice.addEventListener('change', () => {
  updateEventPreview();
  refreshFieldError(eventChoice);
});
bookingName.addEventListener('input', () => refreshFieldError(bookingName));
bookingEmail.addEventListener('input', () => refreshFieldError(bookingEmail));
bookingRestart.addEventListener('click', () => {
  bookingForm.reset();
  eventChoice.value = '';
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

const requestedEvent = new URLSearchParams(window.location.search).get('event');
if (requestedEvent && [...eventChoice.options].some((option) => option.value === requestedEvent)) {
  eventChoice.value = requestedEvent;
}
const requestedService = new URLSearchParams(window.location.search).get('service');
if (!requestedEvent && requestedService) {
  const serviceOption = [...eventChoice.options].find((option) => option.dataset.serviceId === requestedService);
  if (serviceOption) {
    eventChoice.value = serviceOption.value;
  } else {
    bookingStatus.textContent = 'That service could not be found. Please choose an option from the list.';
  }
}
updateEventPreview();
