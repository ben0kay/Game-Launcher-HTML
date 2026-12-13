'use strict';

// Owns browser installation and the explicit main-menu update lifecycle.
// No game state, save storage, frame-loop work or background polling.
(() => {
  const install = document.getElementById('install-park');
  const update = document.getElementById('park-update');
  const status = document.getElementById('park-update-status');
  const title = document.getElementById('title-screen');
  const ready = document.getElementById('park-offline-ready');
  let promptEvent;

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    install.hidden = false;
  });
  install.addEventListener('click', async () => {
    const event = promptEvent;
    if (!event) return;
    promptEvent = null;
    install.hidden = true;
    await event.prompt();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    install.hidden = true;
  });

  if (!('serviceWorker' in navigator) || !update || !status || !title) return;
  const service = navigator.serviceWorker;
  let registration, registrationTask, busy = false, activating = null;
  let releaseChanged = false, reloadRequested = false;
  let observed = new WeakSet();
  const atMenu = () => !title.hidden && !document.body.classList.contains('park-active');
  function say(message) {
    status.textContent = message;
    status.hidden = !message;
  }
  function refresh() {
    if (busy) return;
    if (releaseChanged) say('A new release is active. Update & Reload when you are ready.');
    else if (registration?.waiting) say('Update available — ready to install.');
    else if (registration?.installing && registration.active) say('Downloading update…');
  }
  function observe(worker) {
    if (!worker || observed.has(worker)) return;
    observed.add(worker);
    worker.addEventListener('statechange', refresh);
  }
  function register() {
    if (!registrationTask) {
      registrationTask = service.register('./park-sw.js', {updateViaCache: 'none'}).then(reg => {
        registration = reg;
        reg.addEventListener('updatefound', () => { observe(reg.installing); refresh(); });
        observe(reg.installing);
        observe(reg.waiting);
        refresh();
        return reg;
      }).catch(error => {
        registrationTask = null;
        throw error;
      });
    }
    return registrationTask;
  }
  function reload() {
    if (reloadRequested || !atMenu()) return;
    reloadRequested = true;
    window.location.reload();
  }
  service.addEventListener('controllerchange', () => {
    // First installation is not an upgrade; an unrelated tab never reloads us.
    if (activating && service.controller === activating) {
      releaseChanged = true;
      reload();
    } else if (hadController) {
      releaseChanged = true;
      refresh();
    }
    hadController = !!service.controller;
  });
  let hadController = !!service.controller;

  function download(worker) {
    if (!worker || worker.state === 'installed' || worker.state === 'activated') return Promise.resolve();
    if (worker.state === 'redundant') return Promise.reject(Error('Download failed'));
    return new Promise((resolve, reject) => {
      const finish = error => {
        clearTimeout(timer);
        worker.removeEventListener('statechange', changed);
        error ? reject(error) : resolve();
      };
      const changed = () => {
        if (worker.state === 'installed' || worker.state === 'activated') finish();
        else if (worker.state === 'redundant') finish(Error('Download failed'));
      };
      const timer = setTimeout(() => finish(Error('Download is taking longer than expected')), 90000);
      worker.addEventListener('statechange', changed);
      changed();
    });
  }
  function requestActivation(worker) {
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      const finish = (error, result) => {
        clearTimeout(timer);
        channel.port1.close();
        error ? reject(error) : resolve(result);
      };
      const timer = setTimeout(() => finish(Error('Update did not respond. Close all park windows and reopen.')), 10000);
      channel.port1.onmessage = event => finish(null, event.data);
      try { worker.postMessage({type: 'park-activate-update'}, [channel.port2]); }
      catch (error) { finish(error); }
    });
  }
  function waitForController(worker) {
    if (service.controller === worker) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const finish = error => {
        clearTimeout(timer);
        service.removeEventListener('controllerchange', changed);
        error ? reject(error) : resolve();
      };
      const changed = () => { if (service.controller === worker) finish(); };
      const timer = setTimeout(() => finish(Error('Activation is taking longer than expected')), 20000);
      service.addEventListener('controllerchange', changed);
      changed();
    });
  }
  update.hidden = false;
  update.addEventListener('click', async () => {
    if (busy || !atMenu()) return;
    if (releaseChanged) { reload(); return; }
    busy = true;
    update.disabled = true;
    let unlock = () => {};
    try {
      say('Checking for updates…');
      const reg = await register();
      // An installed waiting release is already fully downloaded.
      if (!reg.waiting) {
        if (navigator.onLine === false && !reg.installing) {
          say('Offline — reconnect to check for updates.');
          return;
        }
        if (!reg.installing) await reg.update();
        if (reg.installing) {
          say('Downloading update…');
          await download(reg.installing);
        }
      }
      const worker = reg.waiting;
      if (!worker) {
        say(releaseChanged ? 'Update active — press Update & Reload.' : 'No new update found.');
        return;
      }
      if (!atMenu()) return; // The player entered a park during download.
      // Freeze only the two launch actions while this menu requests activation.
      // Restore their original disabled states on refusal or timeout.
      const launch = ['new-park', 'continue'].map(id => document.getElementById(id));
      const previous = launch.map(button => button.disabled);
      launch.forEach(button => { button.disabled = true; });
      unlock = () => launch.forEach((button, i) => { button.disabled = previous[i]; });
      activating = worker;
      say('Activating update…');
      const reply = await requestActivation(worker);
      if (!reply?.ok) {
        say(reply?.reason === 'other-windows'
          ? 'Save and close other Theme Park windows, then try again.'
          : 'Could not activate the update. Try again.');
        return;
      }
      await waitForController(worker);
      releaseChanged = true;
      reload();
    } catch (error) {
      say(navigator.onLine === false ? 'Offline — your current game is still available.'
        : (error?.message || 'Update check failed.') + ' Please try again.');
    } finally {
      if (!reloadRequested) {
        activating = null;
        unlock();
        busy = false;
        update.disabled = false;
      }
    }
  });
  register().then(() => service.ready).then(() => {
    if (ready) ready.hidden = false;
  }).catch(error => {
    say('Update check unavailable. Try Update & Reload again.');
    console.warn('Could not prepare GPT Theme Park for offline play.', error);
  });
})();
