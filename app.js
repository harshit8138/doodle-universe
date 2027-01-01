'use strict';

(() => {
  const {laws, planets, parts, inks, World, clamp, format} = Physics;
  const byId = id => document.getElementById(id);
  const clone = data => structuredClone(data);
  const html = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const icon = name => '<span data-icon="' + name + '"></span>';
  const storageKey = 'doodle-universe.1';
  const canvas = byId('field-canvas');
  const compareCanvas = byId('compare-canvas');
  const nearViewport = new Set([canvas,compareCanvas]);
  const fieldVisibility = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (entry.isIntersecting) nearViewport.add(entry.target);
      else nearViewport.delete(entry.target);
    }
  },{rootMargin:'100px'});
  fieldVisibility.observe(canvas);
  fieldVisibility.observe(compareCanvas);
  const drawing = byId('drawing');
  const dialog = byId('dialog');
  let diskSnapshot = null;
  let replacingNotebook = false;
  const progress = readProgress();
  const bench = DropBench.init(byId('bench-page'),progress.benchLog,persist);
  const quiz = FieldQuiz.init(byId('quiz-page'),progress.quiz,persist);
  const recovery = Recovery.init(byId('recovery-page'),progress.recovery,persist);
  const motion = MotionLab.init(byId('motion-page'),progress.motion,persist);
  const moon = MoonLab.init(byId('moon-page'),progress.moon,persist);
  const ink = InkLab.init(byId('ink-page'),progress.ink,{persist,notify,openDialog,tone});
  const show=ScienceShow.init(byId('show-page'),progress.show,{persist,notify,openDialog,tone,getCreature:()=>creature,cast});
  const reels = ReelLibrary.init(byId('reel-page'),progress.reels,progress.show,persist);
  const notebook = Notebook.create({dialog,openDialog,progress,normalise:cleanProgress,persist,key:storageKey,
    onName:syncName,onReplace:()=>{replacingNotebook=true;}});
  const routes = new Map([['#bench','bench'],['#quiz','quiz'],['#demo','quiz'],['#recovery','recovery'],['#motion','motion'],['#moon','moon']]);
  for (const name of [...InkLab.names,'lab']) routes.set('#'+name,name);
  const routeForHash = () => {
    if (/^#show(?:$|[=/])/.test(location.hash)) return 'show';
    if (/^#reels(?:$|\/)/.test(location.hash)) return 'reels';
    if (location.hash.startsWith('#ink=')) return 'secret';
    return routes.get(location.hash);
  };
  let creature = progress.activeCreature;
  let selectedPart = null;
  let selectedInk = inks[0].color;
  let editorUndo = [];
  let pointer = null;
  let currentPage = 'lab';
  let currentPlanet = 'Mars';
  let comparison = false;
  let paused = false;
  let slow = false;
  let maths = false;
  let assignment = null;
  let audio;
  let toastTimer;
  let fieldResults = {};

  const world = new World(clone(planets.Mars), creature, handleEvent);
  const second = new World(clone(planets.Earth),creature,event =>
    handleEvent({...event,comparisonName:byId('compare-stamp').textContent}));
  const firstCamera = { x: 0, y: 0 };
  const secondCamera = { x: 0, y: 0 };

  function readProgress() {
    try {
      diskSnapshot = localStorage.getItem(storageKey);
      return cleanProgress(JSON.parse(diskSnapshot || '{}'));
    }
    catch { byId('save-status').textContent='Save unavailable · Export your work';return cleanProgress({}); }
  }

  function cleanProgress(input) {
    const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const elements = value => Array.isArray(value) ? value : [];
    const cleanText = (value, max = 32) => typeof value === 'string' ? value.slice(0,max) : '';
    function cleanCreature(value) {
      if (!Array.isArray(value?.strokes)) return Physics.starter();
      const strokes = value.strokes.slice(0,120).flatMap(stroke => {
        if (!inks.some(ink => ink.color === stroke?.color)) return [];
        const points = elements(stroke.points).slice(0,700).filter(point =>
          Array.isArray(point) && point.length === 2 && point.every(Number.isFinite));
        return points.length ? [{color:stroke.color,points:points.map(point=>point.map(n=>clamp(n,0,1)))}] : [];
      });
      const fitted = Object.entries(object(value.parts)).flatMap(([id,part]) => {
        if (!Object.hasOwn(parts,id) || ![part?.x,part?.y,part?.size].every(Number.isFinite)) return [];
        return [[id,{x:clamp(part.x,.02,.98),y:clamp(part.y,.02,.98),size:clamp(part.size,.5,2)}]];
      });
      return {name:cleanText(value.name) || 'Pip',starter:value.starter === true,strokes,parts:Object.fromEntries(fitted)};
    }
    function slots(value, clean) {
      return elements(value).flatMap(item =>
        typeof item?.id === 'string' && item.id && typeof item.name === 'string' && item.name && item.data
          ? [{id:item.id,name:cleanText(item.name),data:clean(item.data)}] : []);
    }
    const stored = object(input);
    return {
      creatures: slots(stored.creatures,cleanCreature).slice(0,5),
      planets: slots(stored.planets,data=>({...Physics.normalizeLaws(data),
        look:Object.hasOwn(planets,data.look) ? data.look : 'Earth'})),
      activeCreature: cleanCreature(stored.activeCreature),
      benchLog: DropBench.readLog(stored.benchLog),
      quiz: FieldQuiz.read(stored.quiz),
      recovery: Recovery.read(stored.recovery),
      motion: MotionLab.read(stored.motion),
      moon: MoonLab.read(stored.moon),
      ink: InkLab.read(stored.ink),
      show: ScienceShow.read(stored.show),
      reels: ReelLibrary.read(stored.reels),
      name: Notebook.name(stored.name),
      investigation: Object.fromEntries(['wonder','change','measure','explain'].map(field=>
        [field,cleanText(stored.investigation?.[field],450)])),
      tourSeen: stored.tourSeen === true,
      muted: stored.muted !== false,
      discoveries: object(stored.discoveries),
      missions: object(stored.missions),
      mysteries: Object.fromEntries(Object.entries(object(stored.mysteries)).map(([id,notes])=>[id,{
        notes:object(notes?.notes),guesses:object(notes?.guesses),solved:notes?.solved === true && Object.keys(object(notes.notes)).length === 6
      }])),
      records: Object.fromEntries(Object.entries(object(stored.records)).filter(([,record])=>Number.isFinite(record?.value)))
    };
  }
  function notify(message) {
    byId('toast').textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { byId('toast').textContent = ''; }, 3600);
  }
  function persist() {
    if (replacingNotebook) return false;
    try {
      if (localStorage.getItem(storageKey)!==diskSnapshot) {
        byId('save-status').textContent='Save unavailable · Export your work';
        notify('Another tab saved this notebook. Export this tab’s changes or reload for the newer copy.');
        return false;
      }
      const next = JSON.stringify(progress);
      localStorage.setItem(storageKey,next);
      diskSnapshot = next;
      byId('save-status').textContent='Progress saved on this device';
      return true;
    }
    catch { byId('save-status').textContent='Save unavailable · Export your work';notify('Device storage is unavailable. Keep this tab open to retain progress.'); return false; }
  }
  function openDialog(title, body) {
    byId('dialog-body').innerHTML = '<div class="dialog-head"><h2>' + html(title) + '</h2>' +
      '<button type="button" class="icon-button" data-close aria-label="Close">' + icon('close') + '</button></div>' + body;
    Art.icons(dialog);
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    if (!dialog.open) dialog.showModal();
  }
  function say(message, keepResults = false) {
    if (!keepResults) fieldResults = {};
    byId('field-note').textContent = message;
  }

  function selectPage(page, scroll = true) {
    const isInk=InkLab.names.includes(page),isShow=page==='show',isReels=page==='reels';
    const isFilm=isShow||isReels;
    if(currentPage==='show')show.leave();
    if(currentPage==='reels')reels.leave();
    if(page!=='lab')byId('back-to-film').hidden=true;
    byId('show-page').hidden=!isShow;
    byId('reel-page').hidden=!isReels;
    document.querySelector('.show-nav').hidden=!isFilm;
    for (const [id,active] of [['show-nav-link',isShow],['reel-nav-link',isReels]]) {
      if (active) byId(id).setAttribute('aria-current','page');
      else byId(id).removeAttribute('aria-current');
    }
    document.body.classList.toggle('show-mode',isFilm);
    if(InkLab.names.includes(currentPage))ink.leave();
    currentPage = page;
    document.body.classList.toggle('ink-mode',isInk||isFilm);
    byId('ink-page').hidden=!isInk;
    document.querySelector('.ink-nav').hidden=!isInk;
    document.querySelector('.navigation').hidden=isInk||isFilm;
    if (page==='secret') byId('secret-link').setAttribute('aria-current','page');
    else byId('secret-link').removeAttribute('aria-current');
    byId('lab-page').hidden = page !== 'lab';
    byId('bench-page').hidden = page !== 'bench';
    byId('quiz-page').hidden = page !== 'quiz';
    byId('recovery-page').hidden = page !== 'recovery';
    byId('motion-page').hidden = page !== 'motion';
    byId('moon-page').hidden = page !== 'moon';
    byId('mode-page').hidden = isInk || isFilm || ['lab','bench','quiz','recovery','motion','moon'].includes(page);
    const route = routeForHash();
    if (route && page !== route) clearFragment();
    if (page==='lab' && !location.hash) history.replaceState(null,'','#lab');
    for (const button of document.querySelectorAll('[data-page]')) {
      if (button.dataset.page === page) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
    if(isShow)show.show(location.hash);
    else if(isReels)reels.show(location.hash);
    else if(isInk) {
      ink.show(page,location.hash.startsWith('#ink=')?location.hash.slice(5):null);
      byId('ink-copy').querySelector('h1').focus({preventScroll:true});
    } else if (page === 'lab') {
      Art.sketch(drawing,creature,selectedPart);
    } else if (page === 'bench') {
      byId('bench-title').focus({preventScroll:true});
    } else if (page === 'quiz') {
      quiz.open(location.hash==='#demo');
      byId('quiz-title').focus({preventScroll:true});
    } else if (page === 'recovery') {
      byId('recovery-title').focus({preventScroll:true});
    } else if (page === 'motion') {
      byId('motion-title').focus({preventScroll:true});
    } else if (page === 'moon') {
      byId('moon-title').focus({preventScroll:true});
    } else renderMode(page);
    if (scroll) window.scrollTo({top:0,behavior:'instant'});
  }
  for (const button of document.querySelectorAll('[data-page]')) {
    button.onclick = () => {
      if (button.dataset.page === 'lab' && assignment) leaveAssignment();
      selectPage(button.dataset.page);
    };
  }
  byId('home').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (assignment) leaveAssignment();
    if(location.hash) location.hash='';
    else selectPage('show');
  };
  byId('secret-link').onclick = event => {
    if (location.hash!=='#secret' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectPage('secret');
  };
  byId('show-index').onclick=openIndex;
  function openIndex() {
    const experiments=[
      ['show','play','Impossible Science Show','Can I recreate the trick?'],
      ['reels','book','Reel library','Can I prove what happened with two readings?'],
      ['secret','pencil','The Secret Second','What’s hidden in my ink?'],
      ['impostor','push','Find the impostor','Which dot got a push?'],
      ['giant','up','Make it gigantic','Can I scale up a launch?'],
      ['hide','send','Hide a drawing','Can someone find my picture?'],
      ['lab','orbit','Planet Lab','What if I could change the rules?'],
      ['workshop','wings','Creature Lab','What can my creature do?'],
      ['bench','drop','Drop bench','Does paper always fall slower?'],
      ['recovery','chute','Weather drop','Can I land in a crosswind?'],
      ['motion','push','Motion lab','Can I weigh a cart without a scale?'],
      ['moon','orbit','Moon lab','Why does the Moon change shape?'],
      ['quiz','quiz','Field quiz','What do I think will happen?']
    ];
    openDialog('Notebook index','<nav class="index-list">'+experiments.map(([id,mark,name,question])=>
      '<a href="#'+id+'">'+icon(mark)+'<strong>'+name+'</strong><span>'+question+'</span></a>').join('')+
      '</nav><div class="index-modes">'+['Missions','Mysteries','Journal','Records'].map(n=>
        '<button class="text-button">'+n+'</button>').join('')+'</div>');
    for(const link of dialog.querySelectorAll('.index-list a')) link.onclick=event=>{
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
      dialog.close();
      if (link.hash==='#workshop'){
        event.preventDefault();
        if(assignment)leaveAssignment();
        selectPage('lab');byId('build-link').click();
      }else if(link.hash===location.hash){event.preventDefault();openShared();}
    };
    for(const button of dialog.querySelectorAll('.index-modes button')){
      const page=button.textContent.toLowerCase();
      button.onclick=()=>{dialog.close();selectPage(page);};
    }
  }
  byId('ink-index').onclick=byId('footer-index').onclick=openIndex;
  for (const page of ['bench','quiz','recovery','motion','moon']) {
    byId(page+'-link').onclick = event => {
      if (location.hash !== '#'+page || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectPage(page);
    };
    byId(page+'-exit').onclick = () => {
      selectPage('lab');
      byId(page+'-link').focus({preventScroll:true});
    };
  }
  function syncName() {
    byId('notebook-name').textContent = progress.name ? 'Notebook of '+progress.name : 'Name your notebook';
  }
  byId('notebook-name').onclick = notebook.open;
  byId('notebook-open').onclick = notebook.open;

  function syncTour() {
    byId('first-tour').hidden = progress.tourSeen || Boolean(assignment);
  }
  function dismissTour() {
    if (!progress.tourSeen) {
      progress.tourSeen = true;
      syncTour();
      persist();
    }
  }
  function openTour() {
    dismissTour();
    if (currentPage==='reels') {
      openDialog('Test a reel','<ol class="tour-stops">'+
        '<li><strong>Record a starting reading.</strong><p>Save the first instrument setting as A.</p></li>'+
        '<li><strong>Change one control.</strong><p>Save the new result as B. Compare the readings in the evidence table.</p></li>'+
        '<li><strong>Open a case file.</strong><p>Use a tested pair of readings from each of the two linked reels to explain what happened.</p></li></ol>');
      return;
    }
    if(currentPage==='show'){
      const T=ShowNotes.text;
      openDialog('The Impossible Science Show','<ol class="tour-stops" data-keep-text>'+
        '<li><strong>Catch the trick</strong><p>'+T('Choose a film. Move one control and see what changes. The blind spot works differently for everyone. Either answer counts.|Film choose karo. Change one control. Blind spot sabke liye different hai. Both answers count.')+'</p></li>'+
        '<li><strong>Test it off screen</strong><p>'+T('Open Field notes for a real experiment. Record a measurement and how much it might be off by. If the model disagrees, try to find out why.|Field notes mein real experiment hai. Add a reading and its possible error. Model disagree kare toh find out why.')+'</p></li>'+
        '<li><strong>Find the lost film</strong><p>'+T('Each reel hides a letter. One solved take is enough. Try the other takes, remix a setup, or send me a challenge to solve.|Har reel mein one letter hidden hai. One solved take is enough. Remix karo or send me a challenge.')+'</p></li></ol>'+
        '<button class="button outline" id="more-tour">Tour the other labs</button>');
      byId('more-tour').onclick=labTour;
      return;
    }
    labTour();
  }
  function labTour(){
    openDialog('Three stops in the lab',
      '<ol class="tour-stops">' +
      '<li><strong>Send Pip up.</strong><p>Start with one jump. Watch the dotted path turn back toward the ground.</p>' +
      '<button type="button" class="button outline" id="tour-jump">Jump in Planet Lab</button></li>' +
      '<li><strong>Change one thing.</strong><p>Drop a ball and paper in vacuum. Keep the same height when you add air.</p>' +
      '<a class="button outline" href="#bench">Open Drop bench</a></li>' +
      '<li><strong>Make a hunch testable.</strong><p>Does a ball pushed sideways spend longer in the air? Pick an answer and watch both tracks.</p>' +
      '<a class="button solid" href="#demo">Try one question</a></li></ol>');
    byId('tour-jump').onclick = () => {
      dialog.close();
      if (assignment) leaveAssignment();
      selectPage('lab');
      if (paused) { paused = false; setPlayback(); }
      runTool('jump');
      byId('test-field').scrollIntoView({block:'start',behavior:'instant'});
    };
    for (const link of dialog.querySelectorAll('.tour-stops a')) link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      dialog.close();
      if (location.hash === link.hash) {
        event.preventDefault();
        openShared();
      }
    };
  }
  byId('start-tour').onclick = openTour;
  byId('quick-tour').onclick = openTour;
  byId('hide-tour').onclick = dismissTour;

  function updateMute() {
    const button = byId('mute');
    button.setAttribute('aria-pressed', !progress.muted);
    button.setAttribute('aria-label', progress.muted ? 'Sound off' : 'Sound on');
    button.firstElementChild.dataset.icon = progress.muted ? 'mute' : 'sound';
    Art.icons(button);
  }
  function tone(action, planet = world.planet) {
    if (progress.muted || (action === 'shout' && !planet.air) || !globalThis.AudioContext) return;
    try {
      audio ||= new AudioContext();
      audio.resume().catch(() => {});
      const voice = audio.createOscillator();
      const volume = audio.createGain();
      const now = audio.currentTime;
      const pitches = { jump: 190, push: 140, drop: 300, launch: 118, chute: 400, shout: 260, pour: 510, land: 75, impact: 105 };
      voice.type = action === 'land' || action === 'impact' ? 'triangle' : 'sine';
      voice.frequency.setValueAtTime(pitches[action] || 220, now);
      voice.frequency.exponentialRampToValueAtTime((pitches[action] || 220) * (action === 'jump' || action === 'launch' ? 1.6 : .56), now+.14);
      volume.gain.setValueAtTime(.001, now);
      volume.gain.exponentialRampToValueAtTime(action === 'shout' ? .13 : .055,now+.02);
      volume.gain.exponentialRampToValueAtTime(.001,now+.18);
      voice.connect(volume).connect(audio.destination);
      voice.start(now); voice.stop(now+.19);
    } catch { /* Audio is optional when the browser blocks playback. */ }
  }
  byId('mute').onclick = () => {
    progress.muted = !progress.muted;
    updateMute(); persist();
    if (!progress.muted) tone('chute');
  };

  function setPlanet(name, data, reset = true) {
    currentPlanet = name;
    world.planet = clone(data);
    if (reset) resetWorlds();
    renderLaws();
    syncField();
  }
  function resetWorlds() {
    world.reset(); second.reset();
    firstCamera.x = 0; firstCamera.y = 0;
    secondCamera.x = 0; secondCamera.y = 0;
    if (assignment?.type === 'mystery' && assignment.dayStart !== null) {
      assignment.dayStart = null;
      renderMysteryControls();
    }
  }
  function setCompare(value) {
    comparison = value;
    byId('compare').checked = value;
    byId('scene-b').hidden = !value;
    byId('compare-choice').hidden = !value;
    if (value) {
      resetWorlds();
      updateSecond();
      say('Both planets receive the same field commands.');
    }
    syncField();
  }
  function updateSecond() {
    const choice = byId('compare-planet').value;
    const entry = progress.planets.find(item => item.id === choice);
    second.planet = clone(planets[choice] || entry?.data || planets.Earth);
    byId('compare-stamp').textContent = entry ? entry.name : (planets[choice] ? choice : 'Earth');
    second.reset();
    secondCamera.x = 0; secondCamera.y = 0;
  }
  function rangeStyle(input) {
    input.style.setProperty('--progress', ((input.value-input.min)/(input.max-input.min)*100)+'%');
  }
  function makeControls() {
    byId('presets').innerHTML = Object.keys(planets).map(name =>
      '<button type="button" data-planet="' + name + '">' + name + '</button>').join('');
    byId('presets').onclick = event => {
      const name = event.target.closest('[data-planet]')?.dataset.planet;
      if (name) {
        setPlanet(name,planets[name]);
        say(name === 'Jupiter' ? 'Jupiter uses a fictional test platform.' : name + ' preset loaded.');
      }
    };
    byId('sliders').innerHTML = laws.map(law => '<div class="slider-row"><label for="law-' + law.id + '">' +
      law.name + '<output for="law-' + law.id + '" id="out-' + law.id + '"></output></label>' +
      '<input type="range" id="law-' + law.id + '" data-law="' + law.id + '" min="' + law.min + '" max="' +
      law.max + '" step="' + law.step + '"></div>').join('');
    byId('sliders').oninput = event => {
      const input = event.target;
      if (!input.dataset.law) return;
      world.planet[input.dataset.law] = Number(input.value);
      currentPlanet = 'Custom ' + world.planet.look;
      renderLaws();
      syncField();
    };
  }
  function renderLaws() {
    for (const button of byId('presets').children) button.setAttribute('aria-pressed',button.dataset.planet === currentPlanet);
    for (const law of laws) {
      const input = byId('law-'+law.id);
      input.value = world.planet[law.id];
      byId('out-'+law.id).textContent = format(law,world.planet[law.id]);
      rangeStyle(input);
    }
    const choice = byId('compare-planet');
    const existing = choice.value;
    choice.innerHTML = Object.keys(planets).map(name => '<option>' + name + '</option>').join('') +
      progress.planets.map(item => '<option value="' + html(item.id) + '">' + html(item.name) + '</option>').join('');
    if ([...choice.options].some(option => option.value === existing)) choice.value = existing;
  }
  function syncField() {
    const isMystery = assignment?.type === 'mystery';
    byId('law-controls').hidden = isMystery;
    byId('extra-controls').hidden = isMystery;
    byId('mystery-controls').hidden = !isMystery;
    byId('math-panel').hidden = !maths || isMystery;
    byId('laws-title').textContent = isMystery ? 'Evidence log' : 'Planet laws';
    byId('laws-link').hidden = isMystery;
    byId('scene-title').textContent = isMystery ? 'Uncharted test field' : currentPlanet + ' test field';
    byId('scene-stamp').textContent = isMystery ? 'UNCHARTED' : currentPlanet;
  }
  function setPlayback() {
    byId('slow').setAttribute('aria-pressed',slow);
    const pause = byId('pause');
    pause.setAttribute('aria-pressed',paused);
    pause.firstElementChild.dataset.icon = paused ? 'play' : 'pause';
    pause.lastElementChild.textContent = paused ? 'Play' : 'Pause';
    byId('running').textContent = paused ? 'PAUSED' : slow ? '0.25×' : 'LIVE';
    Art.icons(pause);
  }
  byId('slow').onclick = () => { slow = !slow; setPlayback(); };
  byId('pause').onclick = () => { paused = !paused; setPlayback(); };
  byId('reset').onclick = () => { resetWorlds(); say('Experiment reset.'); };
  byId('compare').onchange = event => setCompare(event.target.checked);
  byId('compare-planet').onchange = () => { resetWorlds(); updateSecond(); };
  byId('maths').onchange = event => { maths = event.target.checked; syncField(); };
  byId('tools').onclick = event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action) runTool(action);
  };
  function runTool(action) {
    const sample = byId('drop-sample').value;
    const message = world.action(action,sample);
    if (!message) return;
    if (comparison) second.action(action,sample);
    const needsMotion = ['jump','push','drop','launch','pour'].includes(action) && !message.startsWith('Land');
    say(message+(paused && needsMotion ? ' Press Play to see it move.' : ''));
    if (!(action === 'chute' && !world.shape.chute) && !(action === 'jump' && world.down === false && message.startsWith('Land'))) tone(action);
    if (assignment?.type === 'mystery') collectEvidence(action);
  }
  document.addEventListener('keydown',event => {
    if (event.code === 'Space' && currentPage === 'lab' && !dialog.open &&
        (event.target === document.body || event.target === canvas)) {
      event.preventDefault(); runTool('jump');
    }
  });

  function updateCreature(save = true) {
    world.setCreature(creature); second.setCreature(creature);
    progress.activeCreature = creature;
    Art.sketch(drawing,creature,selectedPart);
    if (save) persist();
  }
  function renderEditor() {
    const assigned = Boolean(selectedPart && creature.parts[selectedPart]);
    byId('part-adjust').hidden = !assigned;
    byId('sketch-mode').textContent = assigned ? 'FIT ' + parts[selectedPart].name.toUpperCase() : 'DRAW MODE';
    if (assigned) {
      const size = creature.parts[selectedPart].size;
      byId('part-size').value = size;
      byId('part-size-label').textContent = parts[selectedPart].name + ' size';
      byId('part-size-value').textContent = size.toFixed(1) + '×';
      byId('part-effect').textContent = parts[selectedPart].effect;
      rangeStyle(byId('part-size'));
    }
    for (const button of byId('part-picker').children) {
      const id = button.dataset.part;
      button.classList.toggle('installed',Boolean(creature.parts[id]));
      button.setAttribute('aria-pressed', id === (selectedPart || 'draw'));
    }
    for (const button of byId('swatches').children) button.setAttribute('aria-pressed',button.dataset.ink === selectedInk);
    byId('undo').disabled = !editorUndo.length && !creature.strokes.length;
    byId('creature-count').textContent = progress.creatures.length + '/5';
    Art.sketch(drawing,creature,selectedPart);
  }
  function bodyUndo() {
    editorUndo.push({starter: creature.starter, strokes: creature.strokes.slice()});
    if (editorUndo.length > 20) editorUndo.shift();
  }
  function sketchPoint(event) {
    const box = drawing.getBoundingClientRect();
    const scale = Math.min(box.width/300,box.height/200);
    const x = (event.clientX-box.left-(box.width-300*scale)/2)/(300*scale);
    const y = (event.clientY-box.top-(box.height-200*scale)/2)/(200*scale);
    return [Number(clamp(x,0,1).toFixed(3)),Number(clamp(y,0,1).toFixed(3))];
  }
  drawing.addEventListener('pointerdown',event => {
    if (pointer || event.button !== 0) return;
    const point = sketchPoint(event);
    if (!selectedPart && (creature.strokes.length >= 120 ||
        creature.strokes.reduce((total,stroke) => total+stroke.points.length,0) >= 10000)) {
      notify('Sketch limit reached. Undo a stroke or clear the body to keep drawing.');
      return;
    }
    drawing.setPointerCapture(event.pointerId);
    if (selectedPart) {
      const part = creature.parts[selectedPart];
      const nearby = Math.hypot(part.x-point[0],part.y-point[1]) < .19*part.size;
      pointer = {id: event.pointerId, part, dx: nearby ? part.x-point[0] : 0, dy: nearby ? part.y-point[1] : 0};
      movePointer(point);
    } else {
      bodyUndo();
      creature.starter = false;
      const stroke = {color:selectedInk,points:[point]};
      creature.strokes.push(stroke);
      pointer = {id:event.pointerId,stroke};
      Art.sketch(drawing,creature,selectedPart);
    }
  });
  function movePointer(point) {
    if (pointer.part) {
      pointer.part.x = clamp(point[0]+pointer.dx,.02,.98);
      pointer.part.y = clamp(point[1]+pointer.dy,.02,.98);
    } else {
      const points = pointer.stroke.points;
      const last = points.at(-1);
      if (points.length < 700 && Math.hypot(point[0]-last[0],point[1]-last[1]) > .003) points.push(point);
    }
    Art.sketch(drawing,creature,selectedPart);
  }
  drawing.addEventListener('touchmove',event=>{
    if (pointer && event.cancelable) event.preventDefault();
  },{passive:false});
  drawing.addEventListener('pointermove',event => {
    if (pointer?.id === event.pointerId) movePointer(sketchPoint(event));
  });
  function finishPointer(event) {
    if (pointer?.id !== event.pointerId) return;
    if (event.type === 'pointerup') movePointer(sketchPoint(event));
    pointer = null;
    updateCreature();
    renderEditor();
    if (creature.strokes.length) handleEvent({type:'draw'});
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) drawing.addEventListener(event,finishPointer);
  drawing.addEventListener('keydown',event => {
    if (!selectedPart) return;
    const directions = {ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]};
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const part = creature.parts[selectedPart];
    part.x = clamp(part.x+direction[0],.02,.98);
    part.y = clamp(part.y+direction[1],.02,.98);
    updateCreature();
  });
  byId('clear').onclick = () => {
    bodyUndo(); creature.starter = false; creature.strokes = []; selectedPart = null; updateCreature(); renderEditor();
  };
  byId('undo').onclick = () => {
    const saved = editorUndo.pop();
    if (saved) Object.assign(creature,saved);
    else creature.strokes.pop();
    updateCreature(); renderEditor();
  };
  byId('part-picker').innerHTML = '<button type="button" data-part="draw">' + icon('pencil') + '<span>Draw</span></button>' +
    Object.entries(parts).map(([id,part])=>'<button type="button" data-part="' + id + '">' + icon(id) + '<span>' + part.name + '</span></button>').join('');
  byId('part-picker').onclick = event => {
    const id = event.target.closest('[data-part]')?.dataset.part;
    if (!id) return;
    selectedPart = id === 'draw' ? null : id;
    if (selectedPart && !creature.parts[id]) {
      const {x,y} = parts[id];
      creature.parts[id] = {x,y,size:1};
      updateCreature();
      handleEvent({type:'attach', part:id});
    }
    renderEditor();
  };
  byId('part-size').oninput = event => {
    creature.parts[selectedPart].size = Number(event.target.value);
    updateCreature(); renderEditor();
  };
  byId('remove-part').onclick = () => {
    delete creature.parts[selectedPart];
    selectedPart = null;
    updateCreature(); renderEditor();
  };
  byId('swatches').innerHTML = inks.map(ink=>'<button type="button" data-ink="' + ink.color +
    '" style="--swatch:' + ink.color + '" aria-label="' + ink.name + ' ink" title="' + ink.name + ' ink"></button>').join('');
  byId('swatches').onclick = event => {
    const color = event.target.closest('[data-ink]')?.dataset.ink;
    if (color) { selectedInk = color; selectedPart = null; renderEditor(); }
  };
  byId('laws-link').onclick = () => {
    byId('laws-title').focus({preventScroll:true});
    byId('laws-panel').scrollIntoView({block:'start'});
  };
  byId('laws-return').onclick = () => {
    byId('test-field').scrollIntoView({block:'start'});
    byId('reset').focus({preventScroll:true});
  };
  function cast(link){
    if(assignment)leaveAssignment();
    selectPage('lab');
    const back=byId('back-to-film');
    back.href=link;back.hidden=false;
    selectedPart=null;renderEditor();byId('build-link').click();
  }
  byId('build-link').onclick = () => {
    byId('workshop-title').focus({preventScroll:true});
    byId('workshop').scrollIntoView({block:'start'});
  };
  byId('back-field').onclick = () => {
    byId('build-link').focus({preventScroll:true}); window.scrollTo({top:0});
  };
  new ResizeObserver(()=>Art.sketch(drawing,creature,selectedPart)).observe(drawing);

  function saveEntry(kind) {
    const isCreature = kind === 'creatures';
    const list = progress[kind];
    const defaultName = isCreature ? creature.name : currentPlanet;
    openDialog('Save ' + (isCreature ? 'creature' : 'planet'),
      '<form class="dialog-form"><label>Name<input name="name" type="text" required maxlength="32" value="' + html(defaultName) +
      '"></label><p class="muted">' + (isCreature ? list.length + ' / 5 slots used. ' : '') +
      'Use an existing name to replace that save.</p><button class="button solid">Save</button></form>');
    dialog.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const name = event.currentTarget.elements.name.value.trim();
      if (!name) { notify('Enter a name first.'); return; }
      const existing = list.findIndex(item => item.name.toLowerCase() === name.toLowerCase());
      if (isCreature && list.length >= 5 && existing === -1) {
        notify('All five creature slots are in use. Replace an existing name or delete a save.');
        return;
      }
      if (isCreature) creature.name = name;
      const entry = {id: list[existing]?.id || ('saved-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)),name,
        data: clone(isCreature ? creature : world.planet)};
      if (existing < 0) list.push(entry);
      else list[existing] = entry;
      const saved = persist();
      dialog.close(); renderLaws(); renderEditor();
      if (saved) notify(name + ' saved on this device.');
    };
  }
  function listEntries(kind) {
    const isCreature = kind === 'creatures';
    const list = progress[kind];
    openDialog(isCreature ? 'My creatures' : 'My planets', list.length ?
      '<ul class="dialog-list">' + list.map((item,i) => '<li><span data-keep-text><strong>' + html(item.name) +
      '</strong></span><button type="button" class="button outline" data-load="' + i + '">Load</button>' +
      '<button type="button" class="text-button" data-delete="' + i + '" aria-label="Delete ' + html(item.name) +
      '">Delete</button></li>').join('') + '</ul>' : '<p class="muted">No saved ' + kind + ' yet.</p>');
    byId('dialog-body').onclick = event => {
      const target = event.target.closest('[data-load],[data-delete]');
      if (!target) return;
      const item = list[Number(target.dataset.load ?? target.dataset.delete)];
      if ('load' in target.dataset) {
        if (isCreature) {
          creature = clone(item.data); selectedPart = null; editorUndo = [];
          updateCreature(); renderEditor(); resetWorlds();
        } else setPlanet(item.name,item.data);
        dialog.close();
        notify(item.name + ' loaded.');
      } else {
        openDialog('Delete ' + item.name + '?',
          '<div class="assignment-actions"><button type="button" class="button solid" id="confirm-delete">Delete save</button>' +
          '<button type="button" class="button outline" id="cancel-delete">Keep save</button></div>');
        byId('cancel-delete').onclick = () => listEntries(kind);
        byId('confirm-delete').onclick = () => {
          list.splice(list.indexOf(item),1);
          if (!isCreature && byId('compare-planet').value === item.id) {
            byId('compare-planet').value = 'Earth'; updateSecond();
          }
          persist(); renderLaws(); renderEditor(); listEntries(kind);
        };
      }
    };
  }
  byId('save-creature').onclick = () => saveEntry('creatures');
  byId('saved-creatures').onclick = () => listEntries('creatures');
  byId('save-planet').onclick = () => saveEntry('planets');
  byId('saved-planets').onclick = () => listEntries('planets');

  function showReadings() {
    const speed = simulation => Math.hypot(simulation.vx,simulation.vy).toFixed(1);
    const height = simulation => Math.max(0,simulation.y).toFixed(1);
    byId('telemetry').innerHTML = comparison ?
      '<span>A · <b>' + height(world) + '</b> m · <b>' + speed(world) + '</b> m/s</span>' +
      '<span>B · <b>' + height(second) + '</b> m · <b>' + speed(second) + '</b> m/s</span>' :
      '<span>HEIGHT <b>' + height(world) + ' m</b></span><span>SPEED <b>' +
      speed(world) + ' m/s</b></span><span>TIME <b>' + world.time.toFixed(1) + ' s</b></span>';
    if (!maths || assignment?.type === 'mystery') return;
    const p = world.planet;
    const values = [
      [world.shape.mass.toFixed(2)+' kg · mass','The body and attached parts add up.'],
      [(p.gravity*world.shape.mass).toFixed(1)+' N · weight','Weight equals mass × gravity.'],
      [Physics.density(p).toFixed(3)+' kg/m³ · air','¹ The slider sets density at 15 °C. Cold air is denser at equal pressure.'],
      [world.drag.toFixed(2)+' N · drag','Drag opposes motion relative to the air.'],
      [world.lift.toFixed(2)+' N · wing lift','Moving air over larger wings produces more upward force.'],
      [world.vx.toFixed(1)+' m/s · horizontal velocity','Positive moves right. Negative moves left.'],
      [world.vy.toFixed(1)+' m/s · vertical velocity','Positive moves up. Negative moves down.'],
      [p.air ? Physics.soundSpeed(p.temp).toFixed(1)+' m/s · sound' : 'No sound propagation','Sound travels as pressure waves through matter.'],
      [(world.ax).toFixed(2)+' m/s² · horizontal acceleration','Net horizontal force divided by mass.'],
      [(world.ay).toFixed(2)+' m/s² · vertical acceleration','Upward is positive. On the ground the surface supports the creature.'],
      [('0'+Math.floor(world.hour%p.day)).slice(-2)+':'+('0'+Math.floor(((world.hour%p.day)%1)*60)).slice(-2)+' · local hour','One test second advances the daylight clock by one hour.']
    ];
    if (!byId('math-panel').firstChild) byId('math-panel').innerHTML = '<h2>Show the maths</h2><dl class="math-values"></dl>';
    byId('math-panel').querySelector('dl').innerHTML = values.map(([label,meaning]) =>
      '<div><dt>' + label + '</dt><dd>' + meaning + '</dd></div>').join('');
  }
  byId('model-notes').onclick = () => openDialog('Model notes',
    '<ul class="model-list"><li>In The Impossible Science Show, open Field notes under any instrument for the assumptions behind that experiment. The diagrams change scale to fit the screen. Use the printed readings for measurements.</li><li>Positions are in metres, time in seconds, mass in kilograms, and force in newtons. Gravity is constant across each small test field.</li>' +
    '<li>Ink flights use 1,080 points in a vacuum with uniform gravity. Each point gets one initial velocity. The dots pass through one another. The camera zooms to fit the flight. The ruler in each scale test marks the full drawing width.</li>' +
    '<li>In Find the impostor, one otherwise identical dot gets an instantaneous change in horizontal velocity. The drawing exaggerates sideways distance so you can spot it.</li>' +
    '<li>Earth, Moon, Mars and Jupiter use representative surface or cloud-top gravity. Other preset conditions are playable samples. The gas behaves like air on each world. The Moon day is shortened, and Jupiter has a fictional solid platform.</li>' +
    '<li>Air density is specified at 15 °C. The model adjusts it with absolute temperature at fixed pressure within each preset. Drag grows with area and relative airspeed squared. Wings give upward lift from horizontal airflow. Real wings also depend on angle, shape and stall.</li>' +
    '<li>The Weather drop recorder uses a larger effective drag area when its canopy is open. The canopy stays in the chosen position for the whole drop, and wind stays steady at each site.</li>' +
    '<li>Ground resistance uses a single coefficient for static and sliding friction. The sketch and parts are drawn to scale together, while collisions treat the creature as one point at foot level.</li>' +
    '<li>The water cup is modelled at standard pressure with immediate freezing at 0 °C and boiling at 100 °C. Vapour uses simplified buoyancy and dispersal. Real phase changes depend on pressure, energy and time.</li>' +
    '<li>Sound ripples are slowed down so you can see them. The evidence receiver models air as an ideal gas, with no absorption or wind along its short calibrated path.</li>' +
    '<li>The daylight clock advances one local hour per simulation second. Daylight does not heat or cool the planet. Tail stability and eyesight use simplified models.</li></ul>');

  function cameraStep(view, simulation, dt, ppm, height) {
    view.ppm = ppm;
    const follow = 1-Math.exp(-7*dt);
    const maxY = height*.57/ppm;
    view.x += (simulation.x-view.x) * follow;
    view.y += (Math.max(0,simulation.y-maxY)-view.y) * follow;
  }
  let lastFrame = performance.now();
  let lastReadings = -1;
  let accumulator = 0;
  const timestep = 1/120;
  function animate(now) {
    const dt = clamp((now-lastFrame)/1000,0,.045);
    lastFrame = now;
    if (dialog.open || document.hidden) {
      requestAnimationFrame(animate);
      return;
    }
    if(currentPage==='show')show.frame(dt);
    else if(currentPage==='reels')reels.tick(dt);
    else if (InkLab.names.includes(currentPage)) ink.frame(dt);
    else if (currentPage === 'lab') {
      if (!paused) {
        accumulator += dt * (slow ? .25 : 1);
        while (accumulator >= timestep) {
          world.update(timestep);
          if (comparison) second.update(timestep);
          accumulator -= timestep;
        }
        measureDay();
      }
      const sceneWidth = comparison ? Math.min(canvas.clientWidth,compareCanvas.clientWidth) : canvas.clientWidth;
      const sceneHeight = canvas.clientHeight;
      const ppm = Math.max(1,Math.min(sceneWidth*.16,sceneHeight*.148));
      cameraStep(firstCamera,world,dt,ppm,sceneHeight);
      const showDial = assignment?.type === 'mystery' && (assignment.dayStart !== null ||
        Boolean(assignment.drafts.day || assignment.notes.notes.day));
      if (nearViewport.has(canvas)) Art.world(canvas,world,firstCamera,byId('scale').firstElementChild,showDial);
      if (comparison) {
        cameraStep(secondCamera,second,dt,ppm,sceneHeight);
        if (nearViewport.has(compareCanvas)) Art.world(compareCanvas,second,secondCamera,byId('scale-b').firstElementChild);
      }
      if (now-lastReadings > 95) { showReadings(); lastReadings = now; }
    } else if (currentPage === 'bench') bench.frame(dt);
    else if (currentPage === 'quiz') quiz.frame(dt);
    else if (currentPage === 'recovery') recovery.frame(dt);
    else if (currentPage === 'motion') motion.frame(dt);
    else if (currentPage === 'moon') moon.frame(dt);
    requestAnimationFrame(animate);
  }


  const {chapters, discoveries, mysteries} = Expeditions;
  const records = [
    {id:'jump', name:'Longest jump', unit:'m', description:'Horizontal distance between takeoff and landing.'},
    {id:'fall', name:'Slowest fall', unit:'m/s', description:'Average speed from the peak to touchdown after falling at least 2 m.'},
    {id:'slide', name:'Farthest slide', unit:'m', description:'Distance from a ground push to a full stop.'}
  ];

  function reportTrial(event) {
    let reading;
    const n = value => value.toFixed(1);
    if (event.type === 'land') {
      reading = 'Flight: ' + n(event.distance) + ' m along, ' + n(event.max) + ' m peak, ' + n(event.speed) + ' m/s at touchdown.';
      if (event.chuteDistance > .1) reading += ' Canopy: ' + n(event.chuteDistance) + ' m at ' + n(event.chuteSpeed) + ' m/s.';
      else if (assignment?.entry.id === '2-5') reading += ' Total turn: ' + Math.round(event.rotations*180/Math.PI) + '°.';
      else if (event.wingLift >= .1) reading += ' Peak lift: ' + n(event.wingLift) + ' N.';
    } else if (event.type === 'impact') {
      reading = (event.sample === 'paper' ? 'Paper: ' : 'Ball: ') + event.duration.toFixed(2) + ' s to impact, ' + n(event.speed) + ' m/s, drift ' + event.drift.toFixed(2) + ' m.';
    } else if (event.type === 'slide') {
      reading = 'Stopped after ' + n(event.distance) + ' m in ' + n(event.duration) + ' s.';
    } else if (event.type === 'float') {
      reading = 'After 2 s, the ' + event.sample + ' is still at 5 m.';
    } else if (event.type === 'track') {
      reading = 'Eyes picked up a sample ' + n(event.distance) + ' m away.';
    } else if (event.type === 'dayCycle' && assignment?.entry.id === '3-5') {
      reading = 'Full daylight cycle observed at ' + n(event.planet.day) + ' h.';
    }
    if (!reading || (event.type === 'track' && assignment?.entry.id !== '2-6')) return;
    if (!comparison) { say(reading); return; }
    const label = event.comparisonName ? 'B' : 'A';
    fieldResults[label] = label + ' · ' + reading;
    say([fieldResults.A,fieldResults.B].filter(Boolean).join('  |  '),true);
  }
  function handleEvent(event) {
    reportTrial(event);
    if (!event.comparisonName && (event.type === 'land' || event.type === 'impact')) tone(event.type,event.planet);
    let changed = false;
    const found = discoveries.filter(discovery => !progress.discoveries[discovery.id] && discovery.check(event));
    for (const discovery of found) {
      progress.discoveries[discovery.id] = true;
      changed = true;
    }
    if (found.length) notify('Journal added ' + (found.length === 1 ? found[0].name : found.length + ' discoveries') + '.');

    if (event.type === 'slide' && event.fromRest && event.distance >= .1) changed = updateRecord('slide',event.distance,event) || changed;
    if (event.type === 'land') {
      if (event.kind === 'jump' && !event.assisted) changed = updateRecord('jump',event.distance,event) || changed;
      if (event.max >= 2 && event.descent > 0) changed = updateRecord('fall',event.max/event.descent,event,true) || changed;
    }
    if (assignment?.type === 'mission' && !assignment.complete &&
        ['land','float','impact','pour','ripple','shout','slide','track','dayCycle'].includes(event.type)) {
      const previous = assignment.events.at(-1);
      if (event.type !== 'ripple' || previous?.type !== 'ripple' || JSON.stringify(previous.planet) !== JSON.stringify(event.planet)) {
        assignment.events.push(event);
        if (assignment.events.length > 300) assignment.events.shift();
      }
      if (assignment.entry.check(assignment.events)) {
        assignment.complete = true;
        progress.missions[assignment.entry.id] = true;
        changed = true;
        notify('Mission complete · ' + assignment.entry.name);
      }
      renderAssignment();
    }
    if (changed) persist();
  }
  function updateRecord(id, value, event, lowerWins = false) {
    const existing = progress.records[id];
    if (!Number.isFinite(value) || value <= 0 || (existing && (lowerWins ? value >= existing.value : value <= existing.value))) return false;
    progress.records[id] = {value, planet: assignment?.type === 'mystery' ? 'Uncharted world' : (event.comparisonName || currentPlanet), creature: creature.name};
    return true;
  }

  function modeHeader(title, subtitle, action = '') {
    return '<div class="heading mode-heading"><div><h1>' + title + '<span>.</span></h1><p>' + subtitle + '</p></div>' + action + '</div>';
  }
  function investigationForm(section) {
    const form = section.querySelector('#investigation-form');
    for (const field of ['wonder','change','measure','explain']) form.elements[field].value = progress.investigation[field];
    form.onsubmit = event => {
      event.preventDefault();
      for (const field of ['wonder','change','measure','explain']) {
        progress.investigation[field] = form.elements[field].value.slice(0,450);
      }
      if (persist()) form.querySelector('output').textContent = 'Investigation saved';
    };
  }
  function renderMode(page) {
    const section = byId('mode-page');
    if (page === 'missions') {
      const count = chapters.reduce((total,chapter)=>total+chapter.missions.filter(m=>progress.missions[m.id]).length,0);
      section.innerHTML = modeHeader('Missions',count + ' of 24 trials completed') + chapters.map((chapter,i) => {
        const done = chapter.missions.filter(m=>progress.missions[m.id]).length;
        const active = assignment?.type === 'mission' && chapter.missions.some(m=>m.id === assignment.entry.id);
        const firstUnfinished = chapters.findIndex(c=>c.missions.some(m=>!progress.missions[m.id]));
        return '<details class="chapter"' + (active || i === firstUnfinished ? ' open':'') + '><summary><span class="chapter-index">CHAPTER ' +
          (i+1) + '</span><h2>' + chapter.title + '</h2><span class="chapter-progress">' + done + '/6</span></summary><ul class="mission-list">' +
          chapter.missions.map(m=>'<li><div><h3>' + m.name + '</h3><p>' + m.goal + '</p></div><button class="button outline" type="button" data-mission="' +
          m.id + '">' + (assignment?.entry.id === m.id ? 'Resume' : progress.missions[m.id] ? 'Replay' : 'Start') + '</button></li>').join('') + '</ul></details>';
      }).join('');
    } else if (page === 'journal') {
      const count = discoveries.filter(d=>progress.discoveries[d.id]).length;
      section.innerHTML = modeHeader('Field journal',count + ' of 30 discoveries logged') +
        '<details class="investigation"><summary>Start your own test</summary><form id="investigation-form" class="dialog-form">' +
        '<label>What are you wondering?<input type="text" name="wonder" maxlength="450" placeholder="Would Pip jump higher if I only changed gravity?"></label>' +
        '<label>One thing I’ll change<input type="text" name="change" maxlength="450" placeholder="Gravity"></label>' +
        '<label>What I’ll measure<input type="text" name="measure" maxlength="450" placeholder="Peak height of the jump"></label>' +
        '<label>What the evidence changed<textarea name="explain" rows="2" maxlength="450"></textarea></label>' +
        '<div class="assignment-actions"><button type="submit" class="button solid">Keep this investigation</button><output></output></div></form></details>' +
        '<ul class="journal-list">' +
        discoveries.map(d => {
          const found = progress.discoveries[d.id];
          return '<li' + (found ? ' class="unlocked"' : '') + '><h3>' + (found ? d.name : 'Clue ' + d.id) + '</h3><p>' +
            (found ? d.note : d.clue) + '</p></li>';
        }).join('') + '</ul>';
      investigationForm(section);
    } else if (page === 'records') {
      section.innerHTML = modeHeader('Records','Personal bests from the test field') + '<ul class="record-list">' +
        records.map(record=>{
          const value = progress.records[record.id];
          return '<li><div><h2>' + record.name + '</h2><p class="muted">' + record.description +
            '</p>' + (value ? '<p class="muted">' + html(value.creature) + ' · ' + html(value.planet) + '</p>' : '') +
            '</div><strong>' + (value ? value.value.toFixed(2) + ' ' + record.unit : '—') + '</strong></li>';
        }).join('') + '</ul>';
    } else {
      const count = mysteries.filter(m=>progress.mysteries[m.id]?.solved).length;
      section.innerHTML = modeHeader('Mystery planets',count + ' of 8 worlds charted',
        '<button class="button solid" type="button" id="make-mystery">' + icon('link') + ' Make a mystery</button>') +
        '<div class="mystery-list">' + mysteries.map(m=>'<article class="mystery-entry"><div><span class="chapter-index">SITE ' + m.id +
        '</span><h2>' + m.name + '</h2>' + (progress.mysteries[m.id]?.solved ? '<span class="mark">CHARTED</span>' : '') +
        '</div><button type="button" class="button outline" data-mystery="' + m.id + '">' +
        (assignment?.entry.id === m.id ? 'Resume' : 'Investigate') + '</button></article>').join('') + '</div>';
    }
    Art.icons(section);
  }
  byId('mode-page').onclick = event => {
    const mission = event.target.closest('[data-mission]')?.dataset.mission;
    const mystery = event.target.closest('[data-mystery]')?.dataset.mystery;
    if (mission) {
      if (assignment?.entry.id !== mission) startMission(chapters.flatMap(chapter=>chapter.missions).find(m=>m.id===mission));
      else selectPage('lab');
    }
    if (mystery) {
      if (assignment?.entry.id !== mystery) startMystery(mysteries.find(entry=>entry.id===mystery));
      else selectPage('lab');
    }
    if (event.target.closest('#make-mystery')) makeMystery();
  };

  function clearFragment() {
    const home = new URL(location.href);
    home.hash = '';
    history.replaceState(null,'',home.href);
  }
  function leaveAssignment(keepHash = false) {
    const wasMystery = assignment?.type === 'mystery';
    assignment = null;
    if (wasMystery) {
      setPlanet('Mars',planets.Mars);
      if (!keepHash && location.hash.startsWith('#m=')) clearFragment();
    }
    renderAssignment();
    syncField();
  }
  function startMission(entry) {
    leaveAssignment();
    assignment = {type:'mission',entry,events:[],complete:false};
    paused = false; slow = false;
    resetWorlds();
    setPlayback();
    selectPage('lab'); renderAssignment(); syncField();
    say('The trial log keeps finished tests when you change planets or reset the field.');
  }
  function renderAssignment() {
    syncTour();
    const panel = byId('assignment');
    panel.hidden = !assignment;
    if (!assignment) return;
    const { type, entry, complete } = assignment;
    const progressText = type === 'mission' ?
      (complete ? '<span class="mark">COMPLETE</span>' :
        '<span class="mark">' + assignment.events.length + ' observation' + (assignment.events.length === 1 ? '' : 's') + '</span>') : '';
    panel.innerHTML = '<div><h2' + (entry.shared?' data-keep-text':'') + '>' + html(entry.name) +
      '</h2><p' + (entry.shared && entry.message?' data-keep-text':'') + '>' +
      (type === 'mission' ? entry.goal : html(entry.message || 'Run tests, save observations, then state the six hidden laws.')) +
      '</p></div><div class="assignment-actions">' + progressText +
      '<button type="button" class="text-button" id="back-mode">Back to ' + (type === 'mission' ? 'missions' : 'mysteries') + '</button></div>';
    byId('back-mode').onclick = () => selectPage(type === 'mission' ? 'missions' : 'mysteries');
  }

  function startMystery(entry) {
    leaveAssignment(entry.shared);
    setCompare(false);
    const notes = progress.mysteries[entry.id] ||= {notes:{},solved:false,guesses:{}};
    assignment = { type:'mystery',entry,notes,drafts:{},dayStart:null,answering:false,feedback:'' };
    paused = false; slow = false;
    setPlayback();
    setPlanet(entry.name,{...entry.planet,look:'mystery'});
    selectPage('lab'); renderAssignment(); renderMysteryControls();
    say('Use the field tools, then save the instrument readings you collect.');
  }
  function collectEvidence(action) {
    const readings = Expeditions.measurements(action,world.planet);
    if (!Object.keys(readings).length) return;
    Object.assign(assignment.drafts,readings);
    renderMysteryControls();
  }
  function measureDay() {
    if (assignment?.type !== 'mystery' || assignment.dayStart === null) return;
    const elapsed = world.time-assignment.dayStart;
    if (elapsed >= 2) {
      const hours = 2;
      assignment.drafts.day = Expeditions.dayReading(hours/world.planet.day*360,hours);
      assignment.dayStart = null;
      renderMysteryControls();
    }
  }
  function renderMysteryControls() {
    const a = assignment;
    if (a?.type !== 'mystery') return;
    const section = byId('mystery-controls');
    const count = Object.keys(a.notes.notes).length;
    const hint = a.notes.solved ? 'The laws match your readings.' : count + ' / 6 readings saved';
    section.innerHTML = '<p class="muted">' + hint + '</p><ul class="evidence-list">' +
      laws.map(law => {
        const key = law.id;
        const draft = a.drafts[key];
        const note = a.notes.notes[key];
        return '<li><b>' + law.name.replace('¹','') + '</b><div>' + html(note || draft || Expeditions.tests[key]) +
          (draft && !note ? '<br><button type="button" class="text-button" data-note="' + key + '">Save reading</button>' : '') + '</div></li>';
      }).join('') + '</ul><div class="mystery-actions">' +
      '<button type="button" class="button outline" id="day-test"' + (a.dayStart !== null ? ' disabled' : '') + '>' +
      (a.dayStart !== null ? 'Dial running…' : 'Start daylight dial') + '</button>' +
      '<button type="button" class="button solid" id="state-laws"' + (count < 6 ? ' disabled' : '') + '>' +
      (a.notes.solved ? 'View answers' : 'State the laws') + '</button></div>' +
      (a.answering ? answerForm(a) : '');
    byId('day-test').onclick = () => {
      a.dayStart = world.time;
      if (paused) { paused = false; setPlayback(); }
      say('The daylight dial is timing a two-hour advance.');
      renderMysteryControls();
    };
    byId('state-laws').onclick = () => { a.answering = !a.answering; renderMysteryControls(); };
    for (const button of section.querySelectorAll('[data-note]')) button.onclick = () => {
      const key = button.dataset.note;
      a.notes.notes[key] = a.drafts[key];
      persist(); renderMysteryControls();
    };
    const answer = section.querySelector('form');
    if (!answer) return;
    answer.onchange = event => {
      a.notes.guesses[event.target.name] = Number(event.target.value);
      persist();
    };
    answer.onsubmit = event => {
      event.preventDefault();
      const guesses = new FormData(answer);
      const mismatches = laws.filter(law => Number(guesses.get(law.id)) !== a.entry.planet[law.id]);
      if (!mismatches.length) {
        a.notes.solved = true;
        a.feedback = 'All six laws match your evidence.';
        notify('World charted · ' + a.entry.name);
      } else {
        a.feedback = 'Recheck ' + mismatches.map(law=>law.name.toLowerCase().replace('¹','')).join(', ') + '.';
      }
      persist();
      renderMysteryControls();
    };
  }
  function answerForm(a) {
    return '<form class="answers">' + laws.map(law => {
      const value = a.entry.planet[law.id];
      return '<label>' + law.name.replace('¹','') + '<select name="' + law.id + '" required' + (a.notes.solved ? ' disabled' : '') +
        '><option value="">Choose</option>' + Expeditions.choices(law,value,a.entry.id).map(option =>
          '<option value="' + option + '"' + ((a.notes.solved ? value : a.notes.guesses[law.id]) === option ? ' selected' : '') +
          '>' + format(law,option) + '</option>').join('') + '</select></label>';
    }).join('') + (a.notes.solved ? '' : '<button type="submit" class="button solid">Check answers</button>') +
      '<p class="answer-feedback" role="status">' + html(a.feedback) + '</p></form>';
  }

  function makeMystery() {
    const baseline = assignment?.type === 'mystery' ? planets.Mars : world.planet;
    const settings = laws.map(law => '<label>' + law.name.replace('¹','') + (law.unit ? ' ('+law.unit+')' : '') +
      '<input type="number" name="' + law.id + '" min="' + law.min + '" max="' + law.max + '" step="' + law.step +
      '" value="' + baseline[law.id] + '" required></label>').join('');
    openDialog('Make a mystery','<form class="dialog-form"><label>Planet name<input type="text" name="name" maxlength="32" required placeholder="Uncharted world"></label>' +
      '<label>Message <textarea name="message" maxlength="180" rows="2" placeholder="A note for the explorer"></textarea></label>' +
      '<div class="share-settings">' + settings + '</div><p class="muted">Vacuum mysteries use zero wind. The link carries the laws and your message. The explorer brings their own creature.</p>' +
      '<button type="submit" class="button solid">Create link</button></form>');
    dialog.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      const planet = Physics.normalizeLaws(Object.fromEntries(values));
      if (!planet.air) planet.wind = 0;
      const name = values.get('name').trim() || 'Shared world';
      const code = Expeditions.shareCode({v:1,name,message:values.get('message').trim(),planet});
      const link = new URL(location.href);
      link.hash = 'm='+code;
      const localFile = link.protocol === 'file:';
      openDialog('Mystery link','<div class="dialog-form">' + (localFile ?
        '<p class="muted">Open the hosted game to make a link other explorers can use.</p>' :
        '<label>Link<input class="share-link" type="text" readonly value="' + html(link.href) +
        '"></label>') + '<div class="assignment-actions">' + (localFile ? '' :
        '<button type="button" class="button solid" id="copy-link">' + icon('link') + ' Copy link</button>') +
        '<button class="button outline" type="button" id="try-link">Try mystery</button></div></div>');
      const copyButton = byId('copy-link');
      if (copyButton) copyButton.onclick = async () => {
        const input = dialog.querySelector('input');
        try { await navigator.clipboard.writeText(input.value); notify('Mystery link copied.'); }
        catch {
          input.focus(); input.select();
          if (document.execCommand('copy')) notify('Mystery link copied.');
          else notify('The link is selected and ready to copy.');
        }
      };
      byId('try-link').onclick = () => {
        dialog.close();
        if (location.hash === link.hash) openShared();
        else location.hash = link.hash;
      };
    };
  }
  function openShared() {
    const route = routeForHash();
    if (route) {
      if (assignment?.entry.shared) leaveAssignment(true);
      selectPage(route);
      return;
    }
    const hasMystery = location.hash.startsWith('#m=');
    const entry = hasMystery ? Expeditions.decodeShare(location.hash.slice(3)) : null;
    if (entry) startMystery(entry);
    else {
      if (assignment?.type === 'mystery' && assignment.entry.shared) leaveAssignment(true);
      selectPage(hasMystery ? 'lab' : 'show');
      if (hasMystery) notify('This mystery link is incomplete or invalid.');
    }
  }

  makeControls(); renderLaws(); syncField(); renderEditor(); updateMute(); syncTour(); syncName(); Art.icons();
  window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();openShared();});
  openShared();
  Language.start(byId('interface-language'));
  if ('serviceWorker' in navigator && location.protocol!=='file:') {
    navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }
  requestAnimationFrame(animate);
})();
