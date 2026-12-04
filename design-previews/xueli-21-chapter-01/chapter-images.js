// Uploaded originals. Their aspect ratios are independent of the old placeholder tiles.
export const storyImages = Object.freeze({
  'photo-chrysanthemum-sequel':{file:'art/chrysanthemum-hero-sequel.png',width:1000,height:1431},
  'photo-black-pine-office':{file:'art/black-pine-office-2003.png',width:667,height:500},
  'photo-intercepted-bus':{file:'art/intercepted-bus.png',width:3000,height:1987},
  'photo-gas-station-missing':{file:'art/gas-station-missing.png',width:3000,height:2000},
  'photo-recorder-help':{file:'art/recorder-help.png',width:1692,height:1142},
  'photo-paul-highway': {file:'art/paul-highway.png',width:749,height:500},
  'photo-undercover-dormitory': {file:'art/undercover-dormitory.png',width:1100,height:733},
  'photo-paul-interviewer': {file:'art/paul-interviewer.png',width:3000,height:2048},
  'photo-hotel-cleared-room': { file: 'art/hotel-cleared-room.png', width: 1198, height: 1313 },
  'photo-hotel-fifth-floor': { file: 'art/hotel-fifth-floor.png', width: 2048, height: 1536 },
  'photo-hotel-open-day': { file: 'art/hotel-open-day.png', width: 800, height: 533 },
  'photo-burger-date': { file: 'art/burger-date.png', width: 1440, height: 960 },
  'photo-ice-fishing': { file: 'art/ice-fishing.png', width: 750, height: 500 },
  'photo-pupils-after-school': { file: 'art/pupils-after-school.png', width: 2048, height: 1365 },
  'photo-recruitment-bus': { file: 'art/recruitment-bus.png', width: 800, height: 533 },
  'portrait-lucy': { file: 'art/lucy-portrait.png', width: 500, height: 500 },
  'photo-lucy-red-sweater': { file: 'art/lucy-red-sweater.png', width: 2048, height: 1366 },
  'photo-closed-bakery': { file: 'art/closed-bakery.png', width: 853, height: 640 },
  'photo-anniversary': { file: 'art/hotel-staff.png', width: 1824, height: 1368 },
  'portrait-june': { file: 'art/june-at-work.png', width: 1400, height: 933 },
  'photo-diary-rain': { file: 'art/diary-october-03.png', width: 2400, height: 1872 },
});

export function createPhotoViewer({ root, getPhoto, t, escape }) {
  let dialog = null;
  function open(id, trigger) {
    const photo = getPhoto(id);
    if (!photo) return;
    dialog?.close();
    const view = document.createElement('dialog');
    dialog = view;
    view.className = 'photo-dialog';
    view.setAttribute('aria-label', t('图片查看器', 'Image viewer'));
    view.innerHTML = `<header class="photo-title"><strong>${escape(photo.title)}</strong><button type="button" data-photo-close aria-label="${t('关闭图片', 'Close image')}">×</button></header><nav class="photo-controls" aria-label="${t('图片缩放', 'Image zoom')}"><button type="button" data-photo-zoom="out" aria-label="${t('缩小图片', 'Zoom out')}">−</button><output class="photo-scale" aria-live="polite">100%</output><button type="button" data-photo-zoom="in" aria-label="${t('放大图片', 'Zoom in')}">+</button><button type="button" data-photo-zoom="fit">${t('适合窗口', 'Fit to window')}</button><button type="button" data-photo-zoom="native">${t('原始大小', 'Original size')}</button></nav><div class="photo-stage" tabindex="0" aria-label="${t('图片，可拖动查看', 'Image, drag to pan')}"><div class="photo-plane"><div class="photo-surface">${photo.markup}</div></div></div>`;
    root.append(view);
    const stage = view.querySelector('.photo-stage');
    const plane = view.querySelector('.photo-plane');
    const surface = view.querySelector('.photo-surface');
    const output = view.querySelector('.photo-scale');
    const ratio = photo.width / photo.height;
    let zoom = 1, fitWidth = 0, width = 0, height = 0, drag = null;
    function changeZoom(next, point) {
      const area = stage.getBoundingClientRect();
      const x = point ? point.clientX - area.left : stage.clientWidth / 2;
      const y = point ? point.clientY - area.top : stage.clientHeight / 2;
      const rx = width ? (stage.scrollLeft + x - Math.max(0, (stage.clientWidth - width) / 2)) / width : .5;
      const ry = height ? (stage.scrollTop + y - Math.max(0, (stage.clientHeight - height) / 2)) / height : .5;
      zoom = Math.max(.5, Math.min(8, next));
      width = fitWidth * zoom; height = width / ratio;
      surface.style.width = `${width}px`; surface.style.height = `${height}px`;
      plane.style.width = `${Math.max(stage.clientWidth, width)}px`;
      plane.style.height = `${Math.max(stage.clientHeight, height)}px`;
      stage.scrollLeft = rx * width + Math.max(0, (stage.clientWidth - width) / 2) - x;
      stage.scrollTop = ry * height + Math.max(0, (stage.clientHeight - height) / 2) - y;
      output.value = `${Math.round(zoom * 100)}%`;
      view.querySelector('[data-photo-zoom=in]').disabled = zoom === 8;
      view.querySelector('[data-photo-zoom=out]').disabled = zoom === .5;
      stage.classList.toggle('can-pan', width > stage.clientWidth || height > stage.clientHeight);
    }
    function resize() {
      fitWidth = Math.max(64, Math.min(photo.width, stage.clientWidth - 32, (stage.clientHeight - 32) * ratio));
      changeZoom(zoom);
    }
    view.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button?.hasAttribute('data-photo-close')) return view.close();
      const action = button?.dataset.photoZoom;
      if (action === 'in') changeZoom(zoom * 1.5);
      if (action === 'out') changeZoom(zoom / 1.5);
      if (action === 'fit') changeZoom(1);
      if (action === 'native') changeZoom(photo.width / fitWidth);
    });
    stage.addEventListener('wheel', event => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      changeZoom(zoom * Math.exp(-event.deltaY / 400), event);
    }, { passive: false });
    stage.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !stage.classList.contains('can-pan')) return;
      drag = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
      stage.setPointerCapture(event.pointerId);
      stage.classList.add('is-dragging');
      event.preventDefault();
    });
    stage.addEventListener('pointermove', event => {
      if (!drag) return;
      stage.scrollLeft = drag.left + drag.x - event.clientX;
      stage.scrollTop = drag.top + drag.y - event.clientY;
    });
    const stopDrag = () => { drag = null; stage.classList.remove('is-dragging'); };
    stage.addEventListener('pointerup', stopDrag);
    stage.addEventListener('pointercancel', stopDrag);
    view.addEventListener('keydown', event => {
      if (['+', '=', '-', '0'].includes(event.key)) {
        event.preventDefault();
        changeZoom(event.key === '0' ? 1 : event.key === '-' ? zoom / 1.5 : zoom * 1.5);
      }
    });
    view.addEventListener('close', () => {
      window.removeEventListener('resize', resize);
      view.remove();
      if (dialog === view) dialog = null;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });
    view.showModal();
    resize();
    window.addEventListener('resize', resize);
    stage.focus({ preventScroll: true });
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-photo]');
    if (button) open(button.dataset.photo, button);
  });
  return { close() { dialog?.close(); } };
}
