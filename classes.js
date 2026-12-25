const list = document.getElementById('videoList');
const liveBox = document.getElementById('liveBox');
const classStatus = document.getElementById('class-status') || document.getElementById('status');
const videoIdPattern = /^[a-zA-Z0-9_-]{11}$/;

function embedVideo(id, title) {
  const frame = document.createElement('iframe');
  frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
  frame.title = title;
  frame.loading = 'lazy';
  frame.allowFullscreen = true;
  return frame;
}

async function loadClasses() {
  try {
    const response = await fetch('data/class.json');
    if (!response.ok) throw new Error('Class data unavailable');
    const data = await response.json();
    if (list) {
      for (const lesson of data.classes ?? []) {
        if (!videoIdPattern.test(lesson.video)) continue;
        const card = document.createElement('article');
        card.className = 'card';
        const heading = document.createElement('h2');
        heading.textContent = lesson.title;
        card.append(heading, embedVideo(lesson.video, lesson.title));
        list.append(card);
      }
      classStatus.textContent = list.children.length ? '' : 'No recordings are available.';
    }
    if (liveBox) {
      const { id, time } = data.live ?? {};
      const start = new Date(time);
      if (!videoIdPattern.test(id) || Number.isNaN(start.getTime())) {
        classStatus.textContent = 'No live class is scheduled.';
      } else if (start.getTime() <= Date.now()) {
        liveBox.append(embedVideo(id, 'Mecknown live class'));
        classStatus.textContent = 'Watch the scheduled session on YouTube.';
      } else {
        classStatus.textContent = 'Scheduled for ' + new Intl.DateTimeFormat(undefined, {
          dateStyle: 'full', timeStyle: 'short'
        }).format(start) + ' (local time).';
      }
    }
  } catch {
    classStatus.textContent = 'Classes could not load. Refresh to try again.';
  }
}

loadClasses();
