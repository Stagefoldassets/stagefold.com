// Loaded after the catalog, product viewer and analytics. shareLinks contains
// only active IDs, canonical public URLs and public preview paths.
const dialog = $('shareDialog');
const field = $('shareUrl');
const copy = $('shareCopy');
const native = $('shareNative');
const openApp = $('shareOpen');
const save = $('shareSave');
const photo = $('sharePhoto');
const pasteButtons = dialog.querySelectorAll('[data-paste]');
const destinations = {
  messenger: ['Messenger', 'https://www.facebook.com/messages/', 'Choose a conversation in Messenger and paste the link.'],
  direct: ['Instagram chat', 'https://www.instagram.com/direct/inbox/', 'Choose an Instagram chat and paste the link.'],
  instagram: ['Instagram', 'https://www.instagram.com/', 'Add the preview image to your Story, then paste the link into a Link sticker.']
};
let current, action = 0;
function resetFeedback() {
  action++;
  $('shareFeedback').hidden = openApp.hidden = save.hidden = photo.hidden = true;
  $('shareStatus').textContent = '';
  pasteButtons.forEach(b => b.setAttribute('aria-pressed','false'));
}
function announce(message) {
  $('shareFeedback').hidden = false;
  $('shareStatus').textContent = message;
}
function selectLink() {
  field.focus();
  field.select();
  field.setSelectionRange(0, field.value.length);
}
field.addEventListener('click', selectLink);

async function copyLink(target) {
  resetFeedback();
  const number = action;
  const destination = target && destinations[target.dataset.paste];
  let copied = false;
  try {
    await navigator.clipboard.writeText(current.url);
    copied = true;
  } catch {
    if (!dialog.open || action !== number) return;
    selectLink();
    try { copied = document.execCommand('copy'); } catch { /* Keep the URL selected. */ }
    if (copied) (target || copy).focus();
  }
  if (!dialog.open || number !== action) return;
  const result = copied ? 'Link copied.' : 'Copy the selected link manually.';
  if (!destination) return announce(result);
  const [name, href, instructions] = destination;
  const ig = target.dataset.paste === 'instagram';
  target.setAttribute('aria-pressed','true');
  openApp.href = href;
  openApp.textContent = 'Open ' + name + ' ↗';
  openApp.hidden = false;
  save.hidden = !(ig && current.image);
  announce(result + ' ' + (ig && !current.image ? 'Paste the link into a Link sticker in your Story.' : instructions));
  if (copied) openApp.focus();
  if (ig && current.image && navigator.share && navigator.canShare) {
    // Prepare a file before the next tap, so the share call retains user activation.
    try {
      const r = await fetch(current.image);
      if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) return;
      const data = await r.blob();
      const file = new File([data], save.download, {type:data.type});
      if (number === action && navigator.canShare({files:[file]})) {
        photo.onclick = () => shareWithDevice({files:[file]});
        photo.hidden = false;
      }
    } catch { /* The same image can still be saved with the download link. */ }
  }
}
async function shareWithDevice(payload) {
  const number = action;
  try { await navigator.share(payload); }
  catch (e) {
    if (e.name !== 'AbortError' && action === number) {
      announce(payload.files ? 'Save the image, then add it in Instagram.' : 'Choose an app below or copy the product link.');
    }
  }
}
copy.addEventListener('click', () => copyLink());
pasteButtons.forEach(b => b.addEventListener('click', () => copyLink(b)));
native.addEventListener('click', () => {
  resetFeedback();
  shareWithDevice({title:current.title, url:current.url});
});

function showSharing(trigger) {
  const id = trigger.dataset.share;
  const listing = get(id);
  if (!listing?.active || !shareLinks.has(id)) return;
  resetFeedback();
  const {url, image} = shareLinks.get(id);
  const title = listing.name + ' | Digital Design Supply';
  current = {url, image, title, trigger};
  $('shareName').textContent = listing.name;
  field.value = url;
  const encoded = encodeURIComponent(url);
  const message = encodeURIComponent(title + '\n' + url);
  $('shareFacebook').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encoded;
  $('shareWhatsApp').href = 'https://wa.me/?text=' + message;
  $('shareEmail').href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + message;
  $('sharePinterest').href = 'https://www.pinterest.com/pin/create/button/?url=' + encoded +
    '&description=' + encodeURIComponent(title) + (image ? '&media=' + encodeURIComponent(new URL(image, url).href) : '');
  save.href = image;
  save.download = 'Digital-Design-Supply-' + image.split('/').pop();
  native.hidden = typeof navigator.share !== 'function' ||
    (typeof navigator.canShare === 'function' && !navigator.canShare({title,url}));
  dialog.showModal();
  dialog.scrollTop = 0;
  copy.focus({preventScroll:true});
}
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-share]');
  if (trigger) showSharing(trigger);
});
$('shareClose').onclick = () => dialog.close();
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', e => {
  // The underlying details overlay also listens for Escape on document.
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dialog.close(); }
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  resetFeedback();
  photo.onclick = null;
  if (current?.trigger.isConnected) current.trigger.focus({preventScroll:true});
  current = null;
});

// Preserve campaign parameters on the visitor's page, while the actual Share
// buttons always send a clean link. Reopen old /?product=... links as well.
const incoming = new URLSearchParams(location.search).get('product');
const pageTitle = collectionPage ? (collectionPage[0].toUpperCase() + collectionPage.slice(1)) + ' | Digital Design Supply' :
  'Digital Design Supply | Digital design assets created by designers, for designers.';
const displayDetail = detail;
function reflectDetail(id) {
  const page = new URL(location.href);
  if (id) page.searchParams.set('product', id);
  else page.searchParams.delete('product');
  if (location.href !== page.href) history.replaceState(history.state, '', page);
  document.title = id ? get(id).name + ' | Digital Design Supply' : pageTitle;
}
detail = function(id) {
  if (!get(id)?.active || !shareLinks.has(id)) return;
  displayDetail(id);
  reflectDetail(id);
};
// Both closing details and replacing them with the shopping bag clear the URL.
new MutationObserver(() => {
  if (!document.querySelector('#modalContent .detail') && new URL(location.href).searchParams.has('product')) reflectDetail(null);
}).observe($('modalContent'), {childList:true});
if (shareLinks.has(incoming)) detail(incoming);
