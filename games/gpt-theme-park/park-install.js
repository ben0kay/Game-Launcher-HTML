'use strict';

(() => {
  const button = document.getElementById('install-park');
  let promptEvent;

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    button.hidden = false;
  });

  button.addEventListener('click', async () => {
    const event = promptEvent;
    if (!event) return;
    promptEvent = null;
    button.hidden = true;
    await event.prompt();
  });

  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    button.hidden = true;
  });

  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./park-sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    document.getElementById('park-offline-ready').hidden = false;
  }).catch(error => {
    console.warn('Could not prepare GPT Theme Park for offline play.', error);
  });
})();
