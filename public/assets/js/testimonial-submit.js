/* Submissions use the existing anonymous policy and are pending until reviewed. No CAPTCHA or rate limit is enforced here. */
(() => {
  if (!window.PORTFOLIO_FEATURES || window.PORTFOLIO_FEATURES.SHOW_TESTIMONIAL !== true) return;
  const form = document.querySelector('#testimonial-form');
  if (!form) return;
  const status = form.querySelector('.testimonial-form-status');
  const button = form.querySelector('button[type="submit"]');
  const config = window.PORTFOLIO_SUPABASE || {};
  const tursoEnabled = window.PORTFOLIO_PROVIDER === 'turso';
  if (!tursoEnabled && (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.url || '') || typeof config.anonKey !== 'string' || config.anonKey.length < 10)) {
    status.textContent = 'The submission form is unavailable. Please use the contact page instead.';
    return;
  }
  button.disabled = false;
  status.textContent = '';
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const name = String(values.get('name') || '').trim();
    const role = String(values.get('role') || '').trim();
    const quote = String(values.get('quote') || '').trim();
    const relationship = String(values.get('relationship') || '');
    if (!name || !role || !quote || !['client','colleague','collaborator','other'].includes(relationship)) { status.textContent = 'Please complete your name, role, relationship and testimonial.'; return; }
    if (values.get('website')) { form.reset(); status.textContent = 'Thank you for sharing your experience! I really appreciate your feedback.'; return; }
    button.disabled = true;
    status.textContent = 'Sending your testimonial…';
    try {
      const headers = {'Content-Type':'application/json'};
      if (!tursoEnabled) { headers.apikey=config.anonKey; headers.Prefer='return=minimal'; if (!config.anonKey.startsWith('sb_publishable_')) headers.Authorization = `Bearer ${config.anonKey}`; }
      const endpoint=tursoEnabled ? '/api/turso-testimonials' : `${config.url.replace(/\/$/,'')}/rest/v1/testimonials`;
      const response = await fetch(endpoint, {
        method:'POST', headers, body:JSON.stringify({name, role, quote, relationship, approved:false})
      });
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      status.textContent = 'Thank you for sharing your experience! I really appreciate your feedback.';
    } catch (_) {
      status.textContent = 'Sorry, your testimonial could not be sent. Please try again or use the contact page.';
    } finally { button.disabled = false; }
  });
})();
