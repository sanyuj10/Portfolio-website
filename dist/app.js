const nav = document.querySelector('nav');
const menu = document.querySelector('.menu');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
const links = Array.from(nav.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash));
function updateNav() {
  const active = sections.reduce((current, section) =>
    section.getBoundingClientRect().top <= 150 ? section : current, null);
  for (const link of links) {
    if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

const contactForm = document.querySelector('#contact-form');
const contactButton = contactForm.querySelector('button[type="submit"]');
const contactFeedback = contactForm.querySelector('.feedback');

contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (contactButton.disabled) return;
  const data = Object.fromEntries(new FormData(contactForm));
  contactButton.disabled = true;
  contactFeedback.textContent = 'Sending…';
  try {
    const response = await fetch(contactForm.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (response.ok && result.success === true) {
      contactForm.reset();
      contactFeedback.textContent = 'Your message was sent.';
    } else {
      contactFeedback.textContent = result.error || 'Your message couldn’t be sent. Please try again.';
    }
  } catch {
    contactFeedback.textContent = 'Your message couldn’t be sent. Please try again or use the email address above.';
  } finally {
    contactButton.disabled = false;
  }
});
