const guideList = document.getElementById('homeProjects');
const guideStatus = document.getElementById('guides-status');
const guideDialog = document.getElementById('projectModal');

function element(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}

function renderGuide(source, target) {
  const chunks = source.replace(/\r\n/g, '\n').split('\n```');
  chunks.forEach((chunk, index) => {
    if (index % 2) {
      const pre = document.createElement('pre');
      pre.append(element('code', chunk.slice(chunk.indexOf('\n') + 1).trimEnd()));
      target.append(pre);
      return;
    }
    for (const block of chunk.trim().split(/\n\s*\n/)) {
      if (!block || block === '---') continue;
      const heading = block.match(/^#{1,6}\s+(.+)$/);
      if (heading) target.append(element('h3', heading[1]));
      else target.append(element('p', block.replace(/\*\*([^*]+)\*\*/g, '$1')));
    }
  });
}

async function loadGuides() {
  try {
    const response = await fetch('data/projects.json');
    if (!response.ok) throw new Error('Guide request failed');
    const guides = await response.json();
    for (const guide of guides) {
      const card = document.createElement('article');
      card.className = 'path-card';
      card.append(element('h3', guide.name), element('p', guide.desc));
      const button = element('button', 'Read guide ↗');
      button.type = 'button';
      button.className = 'text-button';
      button.addEventListener('click', () => {
        document.getElementById('guide-title').textContent = guide.name;
        const content = document.getElementById('modalBody');
        content.replaceChildren();
        renderGuide(guide.markdown, content);
        guideDialog.showModal();
        guideDialog.scrollTop = 0;
      });
      card.append(button);
      if (guide.link) {
        const url = new URL(guide.link);
        if (url.protocol === 'https:') {
          const link = element('a', 'Official site ↗');
          link.href = url.href;
          link.className = 'text-button';
          card.append(link);
        }
      }
      guideList.append(card);
    }
    guideStatus.textContent = guides.length ? '' : 'No guides available.';
  } catch {
    guideStatus.textContent = 'Guides could not load. Please refresh to try again.';
  }
}

loadGuides();
