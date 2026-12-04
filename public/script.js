const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-navigation');
function setMenuOpen(open) {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  navigation.classList.toggle('is-open', open);
}
menuButton?.addEventListener('click', () => setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenuOpen(false); });
document.addEventListener('click', (event) => {
  if (navigation?.classList.contains('is-open') && !navigation.contains(event.target) && !menuButton?.contains(event.target)) setMenuOpen(false);
});

const filterButtons = document.querySelectorAll('.filter-button');
const skillCards = document.querySelectorAll('.skill-card');
filterButtons.forEach((button) => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filterButtons.forEach((candidate) => {
    const selected = candidate === button;
    candidate.classList.toggle('is-selected', selected);
    candidate.setAttribute('aria-pressed', String(selected));
  });
  skillCards.forEach((card) => { card.hidden = category !== 'all' && card.dataset.category !== category; });
}));

const progressBar = document.querySelector('#scroll-progress-bar');
let scrollQueued = false;
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const value = range > 0 ? window.scrollY / range * 100 : 0;
  if (progressBar) progressBar.style.width = `${Math.max(0, Math.min(100, value))}%`;
  scrollQueued = false;
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) { window.requestAnimationFrame(updateProgress); scrollQueued = true; }
}, { passive: true });
updateProgress();
const year = document.querySelector('#current-year');
if (year) year.textContent = String(new Date().getFullYear());

const GITHUB_USER = 'cyber-gentle';
const githubStats = document.querySelector('#github-stats');
if (githubStats) {
  fetch(`https://api.github.com/users/${GITHUB_USER}`)
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .then((user) => {
      const bio = document.querySelector('#github-bio');
      if (bio && user.bio) bio.textContent = user.bio;
      [['repos', user.public_repos], ['followers', user.followers], ['following', user.following]].forEach(([key, value]) => {
        const cell = githubStats.querySelector(`[data-gh="${key}"]`);
        if (cell && Number.isFinite(value)) cell.textContent = String(value);
      });
    })
    .catch(() => { /* keep static fallback values */ });
}
