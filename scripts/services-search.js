const searchInput = document.querySelector('#service-search');
const filterButtons = document.querySelectorAll('[data-service-filter]');
const serviceCards = document.querySelectorAll('[data-service-card]');
const resultCount = document.querySelector('[data-service-result-count]');
const noServicesMessage = document.querySelector('[data-no-services]');

if (
  !searchInput ||
  filterButtons.length === 0 ||
  serviceCards.length === 0 ||
  !resultCount ||
  !noServicesMessage
) {
  throw new Error('The services search is missing required page elements.');
}

let activeFilter = 'all';

function updateServices() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  let visibleCount = 0;

  for (const card of serviceCards) {
    const tags = card.dataset.serviceTags.split(/\s+/);
    const matchesFilter = activeFilter === 'all' || tags.includes(activeFilter);
    const matchesQuery = card.textContent.toLocaleLowerCase().includes(query);
    const isVisible = matchesFilter && matchesQuery;

    card.hidden = !isVisible;
    if (isVisible) {
      visibleCount += 1;
    }
  }

  resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'service' : 'services'} shown`;
  noServicesMessage.hidden = visibleCount > 0;
}

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.serviceFilter;
    for (const filterButton of filterButtons) {
      filterButton.setAttribute('aria-pressed', String(filterButton === button));
    }
    updateServices();
  });
  button.disabled = false;
}

searchInput.addEventListener('input', updateServices);
searchInput.disabled = false;
updateServices();
