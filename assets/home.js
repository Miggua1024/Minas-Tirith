'use strict';
const el = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const hours = all('[data-hour]');
const frames = all('[data-f]');
const pictures = all('[data-name]');
const pure = el('#view'), leave = el('#leave'), dialog = el('#screening');
const player = el('video');
const FPS = 24;

function selectHour(button) {
  hours.forEach(other => other.setAttribute('aria-pressed', other === button));
  pictures.forEach(photo => {
    const show = photo.dataset.name === button.dataset.hour;
    photo.classList.toggle('selected', show);
    photo.setAttribute('aria-hidden', !show);
  });
}
hours.forEach(button => button.onclick = () => selectHour(button));

function toggleView(active) {
  document.body.classList.toggle('viewing',active);
  el('.journey').inert = el('.folio').inert = el('footer').inert = active;
  leave.hidden = !active;
  (active ? leave : pure).focus({preventScroll:true});
  if (!active) window.scrollTo({top:0,behavior:'instant'});
}
pure.onclick = () => toggleView(true);
leave.onclick = () => toggleView(false);

function chooseKey(event, items) {
  const step = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];
  if (!step) return;
  event.preventDefault();
  const i = items.findIndex(button => button.getAttribute('aria-pressed') === 'true');
  const next = items[(i + step + items.length) % items.length];
  next.focus({preventScroll:true});
  next.click();
}
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
  if (document.body.classList.contains('viewing') && event.key === 'Escape') toggleView(false);
  else if (hours.includes(event.target) || document.body.classList.contains('viewing')) chooseKey(event,hours);
  else if (frames.includes(event.target)) chooseKey(event,frames);
});

const still = el('.still');
frames.forEach(button => button.onclick = () => {
  frames.forEach(other => other.setAttribute('aria-pressed',other === button));
  const frame = Number(button.dataset.f);
  const title = button.querySelector('small').nextSibling.textContent.trim();
  const sec = (frame-1) / FPS;
  const time = String(Math.floor(sec/60)).padStart(2,'0')+':'+(sec%60).toFixed(1).padStart(4,'0');
  still.href = 'cinema.html#F' + frame;
  still.setAttribute('aria-label','在放映厅查看'+title);
  el('.stamp').textContent = 'C'+button.querySelector('small').textContent+'　 /　'+time;
  el('.still img').src = 'assets/'+button.dataset.image+'.jpg';
  el('.still img').alt = title;
  el('#position').href = 'map.html#F'+frame;
  el('#position').setAttribute('aria-label','查看'+title+'的机位');
});

el('#watch').onclick = event => {
  if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  dialog.showModal();
  if (player.ended) player.currentTime = 0;
  player.play().catch(() => { if (player.error) el('#fallback').hidden = false; });
};
player.addEventListener('error',() => el('#fallback').hidden = false);
el('#resume').addEventListener('click',event => {
  const frame = Math.min(2112, 1 + Math.floor(player.currentTime * FPS));
  event.currentTarget.href = 'cinema.html#F'+frame;
  player.pause();
});
el('dialog button').onclick = () => dialog.close();
dialog.addEventListener('close',() => player.pause());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
