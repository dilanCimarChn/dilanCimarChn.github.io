const MOBILE_QUERY = '(max-width: 860px)';

/**
 * Barra de navegación: fondo al hacer scroll, barra de progreso de lectura,
 * sección activa y menú móvil accesible.
 */
export function initNav({ nav, toggle, menu, progress, links, sections }) {
  const mobile = window.matchMedia(MOBILE_QUERY);
  let ticking = false;

  const closeMenu = () => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
  };

  const openMenu = () => {
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Cerrar menú');
  };

  const onToggle = () => {
    if (toggle.getAttribute('aria-expanded') === 'true') closeMenu();
    else openMenu();
  };

  // Sección activa: la última cuyo inicio ya ha pasado bajo la barra.
  const syncCurrent = () => {
    let currentId = null;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= 140) currentId = section.id;
    });
    links.forEach((link) => {
      link.classList.toggle('is-current', link.getAttribute('href') === `#${currentId}`);
    });
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrolled = window.scrollY;
      nav.classList.toggle('is-stuck', scrolled > 40);

      const total = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = total > 0 ? Math.min(1, scrolled / total) : 0;
      progress.style.transform = `scaleX(${ratio})`;

      syncCurrent();
      ticking = false;
    });
  };

  const onKeydown = (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  };

  const onMediaChange = () => {
    if (!mobile.matches) closeMenu();
  };

  toggle.addEventListener('click', onToggle);
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a') && mobile.matches) closeMenu();
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('keydown', onKeydown);
  mobile.addEventListener('change', onMediaChange);
  onScroll();

  return () => {
    toggle.removeEventListener('click', onToggle);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('keydown', onKeydown);
    mobile.removeEventListener('change', onMediaChange);
  };
}
