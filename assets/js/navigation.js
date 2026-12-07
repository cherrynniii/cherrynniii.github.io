const compact = matchMedia('(max-width: 720px)'); const categories = document.querySelector('.categories'); function sizeMenu(){ categories.open = !compact.matches; } sizeMenu(); compact.addEventListener('change', sizeMenu);
const entry = document.querySelector('.entry-body');
if (entry) {
  const sidebar = document.querySelector('.layout > aside');
  const sidebarDrawer = document.getElementById('sidebar-drawer');
  const sidebarToggle = document.querySelector('.open-sidebar');
  sidebarDrawer.append(sidebar);
  document.body.classList.add('article-view');
  sidebarToggle.hidden = false;
  sidebarToggle.addEventListener('click', () => {
    categories.open = true;
    sidebarDrawer.showModal();
    sidebarToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('sidebar-open');
  });
  sidebarDrawer.addEventListener('close', () => {
    sidebarToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('sidebar-open');
  });
  sidebarDrawer.addEventListener('click', event => {
    if (event.target !== sidebarDrawer) return;
    const bounds = sidebarDrawer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) sidebarDrawer.close();
  });
  const toc = document.querySelector('.toc');
  const list = toc.querySelector('ol');
  const headings = Array.from(entry.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter(heading =>
    heading.textContent.trim() && !heading.closest('pre,figure,.container_postbtn,.another_category'));
  const base = Math.min(...headings.map(heading => Number(heading.tagName.slice(1))));
  let serial = 0;
  for (const heading of headings) {
    if (!heading.id || document.getElementById(heading.id) !== heading) {
      let id;
      do { id = 'butter-section-' + (++serial); } while (document.getElementById(id));
      heading.id = id;
    }
    const item = document.createElement('li');
    item.style.setProperty('--depth', Math.min(3, Number(heading.tagName.slice(1)) - base));
    const link = document.createElement('a');
    link.textContent = heading.textContent.trim();
    link.href = '#' + encodeURIComponent(heading.id);
    item.append(link);
    list.append(item);
  }
  toc.hidden = headings.length === 0;
  const sideToc = document.querySelector('.side-toc');
  sideToc.querySelector('ol').replaceChildren(...Array.from(list.children, item => item.cloneNode(true)));
  sideToc.hidden = headings.length === 0;
  const sideLinks = Array.from(sideToc.querySelectorAll('a'));
  let pending = false;
  function updateCurrentSection() {
    let current = 0;
    headings.forEach((heading, index) => {
      if (heading.getBoundingClientRect().top <= 120) current = index;
    });
    sideLinks.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    pending = false;
  }
  window.addEventListener('scroll', () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(updateCurrentSection);
    }
  }, { passive: true });
  updateCurrentSection();
}
