// Local files remain usable without JavaScript and if a Storage image fails to load.
// Delegation also handles project previews cloned by the CMS renderer.
document.addEventListener('error', (event) => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.dataset.localFallback) return;
  const fallback = image.dataset.localFallback;
  if (image.getAttribute('src') !== fallback) image.setAttribute('src', fallback);
}, true);
if (window.PORTFOLIO_PROVIDER !== 'turso') document.querySelectorAll('img[data-supabase-src]').forEach((image) => {
  image.dataset.localFallback = image.getAttribute('src');
  image.setAttribute('src', image.dataset.supabaseSrc);
});

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-navigation');
const testimonialsVisible = window.PORTFOLIO_FEATURES?.SHOW_TESTIMONIAL === true;
document.querySelectorAll('#primary-navigation a[href="/testimonials/"]').forEach((a) => { a.hidden = !testimonialsVisible; });
const testimonialContent = document.querySelector('#testimonials-public');
const testimonialUnavailable = document.querySelector('#testimonials-unavailable');
const testimonialLoading = document.querySelector('#testimonials-loading');
if (testimonialContent) testimonialContent.hidden = !testimonialsVisible;
if (testimonialUnavailable) testimonialUnavailable.hidden = testimonialsVisible;
if (testimonialLoading) testimonialLoading.hidden = true;
const current = new Date();
const monthsLearning = (current.getFullYear() - 2025) * 12 + current.getMonth() - 9;
document.querySelectorAll('.years-learning').forEach((item) => { const years=Math.max(0,Math.floor(monthsLearning/12)); item.textContent = years ? `${years}+` : '<1'; });

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => document.body.classList.add('is-fonts-ready'));
} else {
  document.body.classList.add('is-fonts-ready');
}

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
filterButtons.forEach((button) => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filterButtons.forEach((candidate) => {
    const selected = candidate === button;
    candidate.classList.toggle('is-selected', selected);
    candidate.setAttribute('aria-pressed', String(selected));
  });
  document.querySelectorAll('.skill-card').forEach((card) => { card.hidden = category !== 'all' && card.dataset.category !== category; });
  document.querySelectorAll('.skill-group-heading').forEach((heading) => { heading.hidden = ![...document.querySelectorAll('.skill-card')].some((card) => !card.hidden && card.dataset.skillGroup === heading.dataset.skillGroup); });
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

const githubGraph = document.querySelector('#github-graph');
if (githubGraph) {
  fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`)
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .then((data) => {
      const days = data && Array.isArray(data.contributions) ? data.contributions : [];
      if (!days.length) throw new Error('No contribution data');
      const total = data.total && Number.isFinite(data.total.lastYear)
        ? data.total.lastYear
        : days.reduce((sum, day) => sum + day.count, 0);

      const note = document.querySelector('#github-graph-note');
      if (note) note.textContent = `${total.toLocaleString('en-US')} CONTRIBUTIONS IN THE LAST YEAR`;
      const statTotal = document.querySelector('#gh-stat-total');
      if (statTotal) statTotal.textContent = total.toLocaleString('en-US');

      const pad = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
      const cells = Array.from({ length: pad }, () => null).concat(days);
      while (cells.length % 7 !== 0) cells.push(null);
      const weeks = [];
      for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));

      const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const labels = document.createElement('div');
      labels.className = 'gh-graph-months';
      labels.style.setProperty('--gh-weeks', String(weeks.length));
      weeks.forEach((weekDays, weekIndex) => {
        const span = document.createElement('span');
        const firstDay = weekDays.find((day) => day);
        if (weekIndex > 0 && firstDay) {
          const date = new Date(`${firstDay.date}T00:00:00Z`);
          if (date.getUTCDate() <= 7) span.textContent = monthNames[date.getUTCMonth()];
        }
        labels.appendChild(span);
      });

      const grid = document.createElement('div');
      grid.className = 'gh-graph-grid';
      grid.setAttribute('role', 'img');
      grid.setAttribute('aria-label', `Heatmap of ${total.toLocaleString('en-US')} GitHub contributions over the last year`);
      weeks.forEach((weekDays) => {
        weekDays.forEach((day) => {
          const cell = document.createElement('span');
          if (day) {
            cell.className = `gh-cell l${day.level}`;
            cell.dataset.date = day.date;
            cell.dataset.count = String(day.count);
          } else {
            cell.className = 'gh-cell gh-cell--empty';
            cell.setAttribute('aria-hidden', 'true');
          }
          grid.appendChild(cell);
        });
      });

      const tooltip = document.createElement('div');
      tooltip.className = 'gh-tooltip';
      tooltip.setAttribute('aria-hidden', 'true');

      const wrap = document.createElement('div');
      wrap.className = 'gh-graph-wrap';
      wrap.appendChild(labels);
      wrap.appendChild(grid);
      wrap.appendChild(tooltip);
      githubGraph.replaceChildren(wrap);

      const formatDate = (iso) => {
        const date = new Date(`${iso}T00:00:00Z`);
        const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        return `${weekdays[date.getUTCDay()]} · ${monthNames[date.getUTCMonth()]} ${date.getUTCDate()} ${date.getUTCFullYear()}`;
      };
      grid.addEventListener('mouseover', (event) => {
        const cell = event.target.closest('.gh-cell');
        if (!cell || cell.classList.contains('gh-cell--empty')) {
          tooltip.classList.remove('is-visible');
          return;
        }
        const count = Number(cell.dataset.count);
        const countLabel = count === 0 ? 'NO CONTRIBUTIONS' : count === 1 ? '1 CONTRIBUTION' : `${count} CONTRIBUTIONS`;
        tooltip.innerHTML = `<span>${countLabel}</span>${formatDate(cell.dataset.date)}`;
        tooltip.classList.add('is-visible');
        const x = cell.offsetLeft + cell.offsetWidth / 2;
        const half = tooltip.offsetWidth / 2;
        const maxLeft = grid.scrollWidth - half - 2;
        tooltip.style.left = `${Math.max(half, Math.min(x, maxLeft))}px`;
        tooltip.style.top = `${cell.offsetTop}px`;
        tooltip.classList.toggle('gh-tooltip--below', cell.offsetTop < 30);
      });
      grid.addEventListener('mouseleave', () => tooltip.classList.remove('is-visible'));
    })
    .catch(() => { githubGraph.textContent = 'Unable to fetch graph'; const note=document.querySelector('#github-graph-note'); if(note) note.textContent=''; const total=document.querySelector('#gh-stat-total'); if(total) total.textContent='Unavailable'; });
}

const homeContribStat = document.querySelector('#home-contrib-stat');
if (homeContribStat) {
  fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`)
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .then((data) => {
      const total = data && data.total ? data.total.lastYear : undefined;
      if (!Number.isFinite(total)) throw new Error('No contribution total');
      homeContribStat.textContent = total.toLocaleString('en-US');
    })
    .catch(() => { homeContribStat.textContent = 'Unavailable'; });
}
