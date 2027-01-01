'use strict';

const Notebook = (() => {
  const FORMAT = 'doodle-universe-field-save';
  const SAVE_VERSION = 1;
  const LIMIT = 6*1024*1024;
  const object = value => value!==null && typeof value==='object' && !Array.isArray(value);
  const name = value => typeof value==='string' ? value.trim().replace(/\s+/g,' ').slice(0,36) : '';

  function wrap(progress) {
    return {format:FORMAT,version:SAVE_VERSION,savedAt:new Date().toISOString(),data:progress};
  }

  function parse(text) {
    const file = JSON.parse(text);
    if (!object(file) || file.format!==FORMAT) throw new Error('Choose a Doodle Universe save file.');
    if (file.version!==SAVE_VERSION) throw new Error('This save uses a different format version.');
    const data = file.data;
    if (!object(data) || !Array.isArray(data.creatures) || !Array.isArray(data.planets) ||
      !Array.isArray(data.activeCreature?.strokes) || !object(data.activeCreature.parts)) {
      throw new Error('This save is missing part of the notebook.');
    }
    return data;
  }

  function create({dialog,openDialog,progress,normalise,persist,key,onName,onReplace}) {
    const previousKey = key+'.before-import';
    let installEvent = null;
    const q = selector=>dialog.querySelector(selector);
    const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;

    window.addEventListener('beforeinstallprompt',event=>{
      event.preventDefault();
      installEvent = event;
      const button = q('#notebook-install');
      if (button) button.textContent = 'Install Doodle Universe';
    });

    function saveFile() {
      const file = new Blob([JSON.stringify(wrap(progress),null,2)],{type:'application/json'});
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'doodle-universe-notebook-'+new Date().toISOString().slice(0,10)+'.json';
      link.click();
      window.setTimeout(()=>URL.revokeObjectURL(url),2000);
    }
    function restore(raw) {
      const candidate = normalise(raw);
      openDialog('Review this notebook',
        '<p class="muted" id="notebook-preview"></p><p class="muted">Replace this device’s notebook with this copy. The current notebook will be saved as the previous copy first.</p>'+
        '<div class="assignment-actions"><button type="button" id="notebook-confirm" class="button solid">Use this notebook</button>'+
        '<button type="button" id="notebook-cancel" class="button outline">Back</button></div>'+
        '<p class="muted" id="notebook-error" role="status"></p>');
      q('#notebook-preview').textContent = (candidate.name || 'Unnamed notebook')+' · '+candidate.creatures.length+
        ' saved creatures · '+candidate.planets.length+' saved planets · '+ReelLibrary.solvedCount(candidate.reels,candidate.show)+' / '+ReelLibrary.size+' reels tested';
      q('#notebook-cancel').onclick = open;
      q('#notebook-confirm').onclick = () => {
        try {
          const replacement = JSON.stringify(candidate);
          let current = progress;
          const latest = localStorage.getItem(key);
          try { if (latest) current = normalise(JSON.parse(latest)); } catch { /* Preserve the open copy if the stored one is broken. */ }
          localStorage.setItem(previousKey,JSON.stringify(wrap(current)));
          localStorage.setItem(key,replacement);
          onReplace();
          location.reload();
        } catch {
          q('#notebook-error').textContent = 'This browser could not write the replacement. The current notebook is still open.';
        }
      };
    }
    async function loadFile(file) {
      const status = q('#notebook-state');
      if (!file) return;
      if (file.size>LIMIT) {
        status.textContent = 'This file is too large for a notebook export.';
        return;
      }
      try {
        const raw = parse(await file.text());
        if (dialog.open && status.isConnected) restore(raw);
      }
      catch (error) { status.textContent = error instanceof SyntaxError ? 'This file is not valid JSON.' : error.message; }
    }
    async function install() {
      const status = q('#notebook-state');
      if (isInstalled()) { status.textContent = 'This copy is already open as an installed app.'; return; }
      if (installEvent) {
        const choice = installEvent;
        installEvent = null;
        try {
          await choice.prompt();
          const result = await choice.userChoice;
          status.textContent = result.outcome==='accepted' ? 'The browser accepted the install.' : 'You can install from the browser menu later.';
        } catch { status.textContent = 'Open the hosted game and use the browser menu to install it.'; }
        return;
      }
      status.textContent = location.protocol==='file:' ?
        'Open the hosted game to install it.' :
        'Use Install app in your browser menu. On iPhone or iPad, open Share in Safari and choose Add to Home Screen.';
    }
    async function keep() {
      const status = q('#notebook-state');
      try {
        const kept = await navigator.storage?.persist?.();
        status.textContent = kept ? 'The browser granted persistent storage. Export a copy before switching devices.' :
          'This browser did not grant persistent storage. Export a save file for a separate copy.';
      } catch { status.textContent = 'Persistent storage is unavailable here. The export gives you a separate copy.'; }
    }

    function open() {
      let previous = null;
      try { previous = localStorage.getItem(previousKey); } catch { /* Storage can be disabled. */ }
      openDialog('Your notebook',
        '<form class="dialog-form notebook-name-form"><label>What should we call you?<input type="text" name="nickname" maxlength="36" autocomplete="off" placeholder="A first name or nickname"></label>'+
        '<p class="muted">Your name appears on this device’s notebook and in the save file.</p>'+
        '<button type="submit" class="button solid">Save name</button></form>'+
        '<section class="notebook-actions" aria-label="Notebook files and install">'+
        '<button type="button" class="button outline" id="notebook-export">Export notebook</button>'+
        '<button type="button" class="button outline" id="notebook-pick">Import notebook</button>'+
        '<input type="file" id="notebook-import" accept=".json,application/json" hidden>'+
        '<button type="button" class="button outline" id="notebook-previous"'+(previous?'':' hidden')+'>Review previous copy</button>'+
        '<button type="button" class="button outline" id="notebook-install">'+(installEvent?'Install Doodle Universe':'Install help')+'</button>'+
        '<button type="button" class="text-button" id="notebook-keep">Request persistent storage</button></section>'+
        '<p class="muted" id="notebook-state" role="status"></p>');
      const form = q('.notebook-name-form');
      form.elements.nickname.value = progress.name;
      form.onsubmit = event => {
        event.preventDefault();
        const previousName = progress.name;
        progress.name = name(form.elements.nickname.value);
        if (persist()) {
          q('#notebook-state').textContent = 'Name saved on this device.';
          onName();
        } else progress.name = previousName;
      };
      q('#notebook-export').onclick = saveFile;
      q('#notebook-pick').onclick = () => q('#notebook-import').click();
      q('#notebook-import').onchange = event=>loadFile(event.currentTarget.files[0]);
      q('#notebook-previous').onclick = () => {
        try { restore(parse(previous)); }
        catch { q('#notebook-state').textContent = 'The previous copy could not be read.'; }
      };
      q('#notebook-install').onclick = install;
      q('#notebook-keep').onclick = keep;
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) q('#notebook-state').textContent = 'This site is ready to reopen offline.';
    }
    return {open};
  }

  return {create,name,parse,wrap};
})();
