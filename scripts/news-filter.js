const storyCards = document.querySelectorAll('[data-story-card]');
const storyFilterButtons = document.querySelectorAll('[data-story-filter]');
const storyResultCount = document.querySelector('[data-story-result-count]');
const noStoriesMessage = document.querySelector('[data-no-stories]');

if (storyCards.length === 0 || storyFilterButtons.length === 0 || !storyResultCount || !noStoriesMessage) {
  throw new Error('The news filters are missing required page elements.');
}

function updateStories(category) {
  let visibleCount = 0;
  for (const card of storyCards) {
    const isVisible = category === 'all' || card.dataset.storyCategory === category;
    card.hidden = !isVisible;
    if (isVisible) {
      visibleCount += 1;
    }
  }

  storyResultCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'item' : 'items'} shown`;
  noStoriesMessage.hidden = visibleCount > 0;
}

for (const button of storyFilterButtons) {
  button.addEventListener('click', () => {
    for (const filterButton of storyFilterButtons) {
      filterButton.setAttribute('aria-pressed', String(filterButton === button));
    }
    updateStories(button.dataset.storyFilter);
  });
  button.disabled = false;
}

updateStories('all');
