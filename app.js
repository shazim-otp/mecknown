const menuButton = document.getElementById('menu-toggle');
const menuLinks = document.getElementById('nav-links');

if (menuButton && menuLinks) {
  const navigation = menuButton.closest('nav');
  navigation.classList.add('nav-enhanced');

  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.classList.toggle('active', open);
    menuLinks.classList.toggle('active', open);
  }

  menuButton.addEventListener('click', () => {
    setMenu(menuButton.getAttribute('aria-expanded') === 'false');
  });

  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) || event.target.closest('#nav-links a')) setMenu(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuButton.focus();
    }
  });

  matchMedia('(max-width: 768px)').addEventListener('change', () => setMenu(false));
}
