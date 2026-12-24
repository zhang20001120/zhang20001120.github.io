const root = document.documentElement;
const language = document.querySelector('#language');
const photos = [...document.querySelectorAll('.tile')];
const lightbox = document.querySelector('#lightbox');
const fullPhoto = document.querySelector('#full-photo');
const photoTitle = document.querySelector('#photo-title');
const mascotImage = document.querySelector('#site-mascot img');
const mascotSource = document.querySelector('#mascot-motion-preference');
const mascotToggle = document.querySelector('#mascot-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let mascotPaused = reducedMotion.matches;
let activePhoto = null;
let launchButton = null;

function useLanguage(locale) {
  root.lang = locale;
  root.dataset.language = locale;
  const chinese = locale === 'zh-CN';
  language.textContent = chinese ? 'English' : '中文';
  language.lang = chinese ? 'en' : 'zh-CN';
  language.setAttribute('aria-label', chinese ? 'Switch to English' : '切换至中文');
  document.querySelector('nav').setAttribute('aria-label', chinese ? '主导航' : 'Main navigation');
  document.querySelector('.brand').setAttribute('aria-label', chinese ? '首页' : 'Home');
  document.querySelector('.heart').alt = chinese ? '心脏与主动脉弓的三维解剖插画' : '3D anatomical illustration of the heart and aortic arch';
  document.querySelector('.portrait').alt = chinese ? '张小雪' : 'Xiaoxue Zhang';
  for (const photo of photos) {
    const label = chinese ? photo.dataset.zh : photo.dataset.en;
    photo.setAttribute('aria-label', label);
    photo.querySelector('img').alt = label;
  }
  document.querySelectorAll('.research-image').forEach(image => {
    image.alt = chinese ? image.dataset.altZh : image.dataset.altEn;
  });
  document.querySelectorAll('.social-code').forEach(link => {
    link.setAttribute('aria-label', chinese ? link.dataset.zh : link.dataset.en);
  });
  const labels = chinese ? ['关闭', '上一张', '下一张'] : ['Close', 'Previous photo', 'Next photo'];
  lightbox.querySelectorAll('[data-photo-action]').forEach((button, i) => button.setAttribute('aria-label', labels[i]));
  updateMascotLabel();
  if (activePhoto) displayPhoto(activePhoto);
}

function updateMascotLabel() {
  const chinese = root.lang === 'zh-CN';
  const label = mascotPaused
    ? (chinese ? '播放卡通人物动画' : 'Play character animation')
    : (chinese ? '暂停卡通人物动画' : 'Pause character animation');
  mascotToggle.textContent = mascotPaused ? '▶' : 'Ⅱ';
  mascotToggle.setAttribute('aria-label', label);
  mascotToggle.title = label;
}

function setMascotPaused(paused) {
  mascotPaused = paused;
  mascotSource.media = 'not all';
  mascotImage.src = paused ? 'mascot-still.webp?v=2' : 'mascot-loop.webp?v=2';
  updateMascotLabel();
}

mascotToggle.addEventListener('click', () => setMascotPaused(!mascotPaused));
reducedMotion.addEventListener('change', event => setMascotPaused(event.matches));
updateMascotLabel();
mascotToggle.hidden = false;

function applyFilter(button) {
  const {group, filter} = button.dataset;
  document.querySelectorAll(`[data-group="${group}"]`).forEach(control => {
    control.setAttribute('aria-pressed', String(control === button));
  });
  document.querySelectorAll(`[data-set="${group}"]`).forEach(item => {
    item.hidden = filter !== 'all' && item.dataset.kind !== filter;
  });
}

function displayPhoto(photo) {
  activePhoto = photo;
  const visible = photos.filter(item => !item.hidden);
  const index = visible.indexOf(photo);
  const label = root.lang === 'zh-CN' ? photo.dataset.zh : photo.dataset.en;
  fullPhoto.src = photo.dataset.image;
  fullPhoto.alt = label;
  photoTitle.textContent = `${label} · ${index + 1} / ${visible.length}`;
}

function stepPhoto(direction) {
  const visible = photos.filter(item => !item.hidden);
  const index = visible.indexOf(activePhoto);
  displayPhoto(visible[(index + direction + visible.length) % visible.length]);
}

language.addEventListener('click', () => useLanguage(root.lang === 'en' ? 'zh-CN' : 'en'));
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => applyFilter(button)));
photos.forEach(photo => photo.addEventListener('click', () => {
  launchButton = photo;
  displayPhoto(photo);
  lightbox.showModal();
  lightbox.querySelector('.close').focus();
}));
lightbox.addEventListener('click', event => {
  const action = event.target.closest('[data-photo-action]')?.dataset.photoAction;
  if (action === 'close' || event.target === lightbox) lightbox.close();
  if (action === 'previous') stepPhoto(-1);
  if (action === 'next') stepPhoto(1);
});
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
lightbox.addEventListener('close', () => {
  activePhoto = null;
  fullPhoto.removeAttribute('src');
  launchButton?.focus({preventScroll: true});
});
document.querySelector('#print-cv').addEventListener('click', () => window.print());
