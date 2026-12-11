(() => {
  const serviceCards = Array.from(document.querySelectorAll('[data-service-card]'));
  const serviceGroupCards = Array.from(document.querySelectorAll('[data-service-group]'));
  if (serviceCards.length === 0 && serviceGroupCards.length === 0) {
    return;
  }

  const serviceGroups = {
    mental: [
      { label: 'Mental wellbeing groups', serviceId: 'mental-health' },
      { label: 'Sleep and stress', serviceId: 'sleep-and-stress' },
      { label: "Older people's support", serviceId: 'older-people' },
      { label: 'One-to-one counselling', serviceId: 'one-to-one-counselling' }
    ],
    activity: [
      { label: 'Gentle movement', serviceId: 'physical-activity' },
      { label: 'Chair yoga · Tuesday, 10:00', eventId: 'chair-yoga' },
      { label: 'Neighbourhood walk · Thursday, 11:00', eventId: 'walking-group' }
    ],
    family: [
      { label: 'Family support', serviceId: 'family-support' },
      { label: 'Young people', serviceId: 'young-people' }
    ],
    nutrition: [
      { label: 'Food and nutrition', serviceId: 'nutrition' },
      { label: 'Sleep and stress', serviceId: 'sleep-and-stress' },
      { label: 'Smoking and habit support', serviceId: 'smoking-support' },
      { label: 'Healthy eating with diabetes · Tuesday, 11:00', eventId: 'healthy-eating-with-diabetes' }
    ]
  };

  const dialog = document.createElement('dialog');
  dialog.className = 'service-dialog';
  dialog.setAttribute('aria-labelledby', 'service-dialog-title');
  dialog.setAttribute('aria-describedby', 'service-dialog-description');

  const content = document.createElement('div');
  content.className = 'service-dialog__content';

  const closeButton = document.createElement('button');
  closeButton.className = 'service-dialog__close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close service details');
  closeButton.textContent = '×';
  closeButton.addEventListener('click', () => dialog.close());

  const category = document.createElement('p');
  category.className = 'service-dialog__category';

  const title = document.createElement('h2');
  title.id = 'service-dialog-title';
  title.textContent = 'Service details';

  const description = document.createElement('p');
  description.className = 'service-dialog__description';
  description.id = 'service-dialog-description';

  const moreDetails = document.createElement('div');
  moreDetails.className = 'service-dialog__more';
  const moreDetailsHeading = document.createElement('h3');
  moreDetailsHeading.textContent = 'What to expect';
  const moreDetailsText = document.createElement('p');
  moreDetails.append(moreDetailsHeading, moreDetailsText);
  moreDetails.hidden = true;

  const facts = document.createElement('ul');
  facts.className = 'service-dialog__facts';

  const serviceList = document.createElement('ul');
  serviceList.className = 'service-dialog__service-list';
  serviceList.setAttribute('aria-label', 'Services and activities in this group');

  const actions = document.createElement('div');
  actions.className = 'service-dialog__actions';

  const bookLink = document.createElement('a');
  bookLink.className = 'button';
  bookLink.textContent = 'Book this service';

  const browseLink = document.createElement('a');
  browseLink.className = 'button button--secondary';
  browseLink.textContent = 'Browse all services';

  actions.append(bookLink, browseLink);
  content.append(closeButton, category, title, description, moreDetails, facts, serviceList, actions);
  dialog.append(content);
  document.body.append(dialog);

  let lastTrigger = null;
  const isServicesPage = serviceCards.length > 0;

  function getText(parent, selector) {
    const element = parent.querySelector(selector);
    if (!element || !element.textContent.trim()) {
      throw new Error(`A service card is missing required content: ${selector}`);
    }

    return element.textContent.trim();
  }

  function openDialog(trigger) {
    lastTrigger = trigger;
    if (!dialog.open) {
      dialog.showModal();
    }
    closeButton.focus();
  }

  function showServiceDetails(card) {
    category.textContent = getText(card, '.service-category');
    title.textContent = getText(card, 'h3');
    description.textContent = getText(card, '.service-description');
    moreDetailsText.textContent = getText(card, '[data-service-details]');
    moreDetails.hidden = false;
    facts.replaceChildren();

    const cardFacts = card.querySelector('.service-facts');
    if (cardFacts) {
      for (const fact of cardFacts.querySelectorAll('li')) {
        const item = document.createElement('li');
        item.textContent = fact.textContent.trim();
        facts.append(item);
      }
    }
    facts.hidden = facts.childElementCount === 0;
    serviceList.hidden = true;
    bookLink.hidden = false;
    browseLink.hidden = true;
    bookLink.href = `${isServicesPage ? '' : 'pages/'}booking.html?service=${encodeURIComponent(card.id)}`;
    openDialog(card);
  }

  function makeGroupOption(option) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const label = document.createElement('span');
    const arrow = document.createElement('span');

    label.textContent = option.label;
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';

    if (option.serviceId) {
      link.href = `pages/services.html?service=${encodeURIComponent(option.serviceId)}#${encodeURIComponent(option.serviceId)}`;
    } else {
      link.href = `pages/booking.html?event=${encodeURIComponent(option.eventId)}`;
    }

    link.append(label, arrow);
    item.append(link);
    return item;
  }

  function showServiceGroup(card) {
    const groupOptions = serviceGroups[card.dataset.serviceGroup];
    if (!groupOptions) {
      throw new Error(`Unknown homepage service group: ${card.dataset.serviceGroup}`);
    }

    category.textContent = getText(card, '.service-card__tag');
    title.textContent = getText(card, 'h3');
    description.textContent = getText(card, '.service-description');
    moreDetails.hidden = true;
    facts.replaceChildren();
    facts.hidden = true;
    serviceList.replaceChildren(...groupOptions.map(makeGroupOption));
    serviceList.hidden = false;
    bookLink.hidden = true;
    browseLink.hidden = false;
    browseLink.href = 'pages/services.html';
    openDialog(card);
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    }
  });

  dialog.addEventListener('close', () => {
    if (lastTrigger && lastTrigger.isConnected) {
      lastTrigger.focus();
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const groupCard = target.closest('[data-service-group]');
    if (groupCard) {
      event.preventDefault();
      showServiceGroup(groupCard);
      return;
    }

    const serviceCard = target.closest('[data-service-card]');
    if (serviceCard) {
      event.preventDefault();
      showServiceDetails(serviceCard);
    }
  });

  if (isServicesPage) {
    const requestedService = new URLSearchParams(window.location.search).get('service');
    const requestedCard = serviceCards.find((card) => card.id === requestedService);
    if (requestedCard) {
      showServiceDetails(requestedCard);
    } else if (requestedService) {
      const resultCount = document.querySelector('[data-service-result-count]');
      if (!resultCount) {
        throw new Error('The services page is missing its result message.');
      }
      resultCount.textContent = 'Service not found. Showing all services.';
    }
  }
})();
