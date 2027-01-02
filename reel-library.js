'use strict';

const ReelLibrary = (() => {
  const {tapes, files, original, format} = ReelExperiments;
  const byId = new Map(tapes.map(tape => [tape.id, tape]));
  const cases = new Map(files.map(file => [file.id, file]));
  const categories = ['All', 'Light', 'Motion', 'Waves', 'Space', 'Matter', 'Hidden'];
  const size = original.length + tapes.length + 1;
  const finalRoute = '#show/final/1';
  const route = id => '#reels/' + id;
  const solution = (tape, values) => tape.hit(tape.read(values));
  const isControlled = (a, b) => a && b && a.filter((value, i) => value !== b[i]).length === 1;
  const completed = (tape, a, b) => isControlled(a, b) && (solution(tape, a) || solution(tape, b));
  const ready = (data, file) => file.needs.every(id => data.trials[id]?.solved);
  const searchable = value => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const fragments = items => items.map(item => '<span>' + item + '</span>').join(' · ');
  const cleanValue = (control, value) => Number.isFinite(value) && value >= control.min && value <= control.max &&
    Math.abs((value - control.min) / control.step - Math.round((value - control.min) / control.step)) < 1e-6;

  function read(saved) {
    const trials = {};
    for (const tape of tapes) {
      const record = saved?.trials?.[tape.id];
      if (!record || typeof record !== 'object') continue;
      const trial = values => Array.isArray(values) && values.length === tape.controls.length &&
        values.every((value, i) => cleanValue(tape.controls[i], value)) ? [...values] : null;
      const a = trial(record.a), b = trial(record.b), proof = record.proof;
      const proofA = trial(proof?.[0]), proofB = trial(proof?.[1]);
      trials[tape.id] = {
        a, b,
        proof: completed(tape, proofA, proofB) ? [proofA, proofB] : null,
        solved: Boolean(completed(tape, proofA, proofB)),
        note: typeof record.note === 'string' ? record.note.slice(0, 320) : ''
      };
    }
    const opened = files.filter(file => ready({trials}, file) && Array.isArray(saved?.opened) && saved.opened.includes(file.id));
    return {trials, opened: opened.map(file => file.id), doubleTake: ReelDoubleTake.read(saved?.doubleTake)};
  }

  function solvedCount(data, show) {
    return ScienceShow.pieces(show.cuts) +
      tapes.filter(tape => data.trials[tape.id]?.solved).length +
      Number(Boolean(show.cuts[24]?.solved?.length));
  }

  function init(root, data, show, persist) {
    const q = selector => root.querySelector(selector);
    const doubleTake = ReelDoubleTake.init(root, data.doubleTake, persist);
    let filter = 'All', search = '';
    let current, values, reading, canvas, time = 0, playing = false, newestFrame = 0;

    function card({title, description, href, topic, hidden, solved, index}) {
      return `<li class="reel-card${hidden ? ' reel-sealed' : ''}"><a href="${href}"><div class="reel-card-top">
        <span class="reel-number">${String(index).padStart(2, '0')}</span><span class="reel-topic">${topic}</span>
        ${solved ? '<span class="reel-checked">Tested</span>' : ''}</div>
        <h2>${title}</h2><p>${description}</p></a></li>`;
    }

    function renderShelf() {
      root.innerHTML = `<section class="reel-library" aria-labelledby="reel-title">
        <header class="reel-library-head"><div>
          <p class="reel-kicker">The Impossible Science Show</p><h1 id="reel-title" tabindex="-1">The reel library<span>.</span></h1>
          <p>Twenty-eight science experiments. Pick a reel, change one thing and look for the evidence.</p>
          <a class="reel-play-double" href="${ReelDoubleTake.route}">Play Double Take →</a></div>
          <a class="reel-progress" href="#reels/cases"><strong>${solvedCount(data, show)} / ${size}</strong><span>reels tested</span><span>Open case files →</span></a>
        </header>
        <div class="reel-catalog-tools"><nav aria-label="Filter reels" class="reel-filters">
          ${categories.map(name => '<button type="button" data-filter="' + name + '">' + name + '</button>').join('')}
        </nav><label>Find a reel <input id="reel-search" type="search" autocomplete="off" placeholder="e.g. light or Moon"></label></div>
        <p id="reel-result-count" role="status" class="reel-result-count"></p><ol id="reel-cards" class="reel-card-list"></ol>
      </section>`;
      const input = q('#reel-search');
      input.value = search;
      input.oninput = () => { search = input.value; updateShelf(); };
      for (const button of root.querySelectorAll('[data-filter]')) {
        button.onclick = () => { filter = button.dataset.filter; updateShelf(); };
      }
      updateShelf();
    }

    function updateShelf() {
      const originals = original.map(([id, title, topic, description], i) => ({
        title, topic, description, index: i + 1, href: '#show/' + id + '/1',
        solved: [0, 1, 2].some(level => show.cuts[3 * i + level]?.solved?.length)
      }));
      const extras = tapes.map((tape, i) => {
        const hidden = cases.has(tape.id);
        const locked = hidden && !data.opened.includes(tape.id);
        return {
          title: locked ? cases.get(tape.id).name : tape.title,
          description: locked ? 'Collect the two evidence readings listed in this case.' : tape.lead,
          href: locked ? route('case-' + tape.id) : route(tape.id), index: original.length + i + 1,
          topic: locked ? 'Hidden' : tape.category, hidden, locked, solved: data.trials[tape.id]?.solved
        };
      });
      const final = {
        title: 'The missing reel', description: 'Reconstruct one last shot using three of the original tricks.',
        href: finalRoute, index: size, topic: 'Hidden', hidden: true,
        locked: !show.opened, solved: Boolean(show.cuts[24]?.solved?.length)
      };
      const terms = searchable(search).split(' ').filter(Boolean);
      const matches = [...originals, ...extras, final].filter(item => {
        if (filter !== 'All' && (filter === 'Hidden' ? !item.hidden : item.topic !== filter)) return false;
        if (!terms.length) return true;
        const fields = [item.title, item.topic, item.description];
        const text = searchable([...fields, ...fields.map(field => Language.t(field, 'hi-Latn'))].join(' '));
        return terms.every(term => text.includes(term));
      });
      for (const button of root.querySelectorAll('[data-filter]')) button.setAttribute('aria-pressed', button.dataset.filter === filter);
      q('#reel-cards').innerHTML = matches.map(item => card({...item, hidden: item.locked})).join('');
      q('#reel-result-count').textContent = matches.length ? matches.length + (matches.length === 1 ? ' reel' : ' reels') : 'No matching reels. Try a different word or topic.';
    }

    function heading(title, tag) {
      return `<header class="reel-route-heading"><a href="#reels">← Reel library</a><p class="reel-kicker">${tag}</p>
        <h1 id="reel-title" tabindex="-1">${title}<span>.</span></h1></header>`;
    }

    function renderCases() {
      root.innerHTML = '<section class="reel-library">' + heading('Case files', 'The Impossible Science Show') +
        '<p>Compare readings in the marked experiments. Then use those results to decide what happened in each case.</p>' +
        '<ol class="reel-case-list">' + files.map(file => {
          const open = data.opened.includes(file.id);
          const title = open ? byId.get(file.id).title : file.name;
          return '<li><a href="' + (open ? route(file.id) : route('case-' + file.id)) + '">' + title + '</a><span>' +
            (open ? 'Reel open' : file.needs.filter(id => data.trials[id]?.solved).length + ' / 2 readings') + '</span></li>';
        }).join('') + '<li><a href="' + finalRoute + '">The missing reel</a><span>' + ScienceShow.pieces(show.cuts) +
        ' / 8 original frames</span></li></ol></section>';
    }

    function renderCase(file) {
      const open = data.opened.includes(file.id);
      const available = ready(data, file);
      root.innerHTML = '<section class="reel-library reel-case">' + heading(file.name.replace('Case file · ', ''), 'Hidden case') +
        '<p class="reel-lead">' + file.scene + '</p><h2>Evidence to collect</h2><ul class="reel-case-list">' +
        file.needs.map(id => '<li><a href="' + route(id) + '">' + byId.get(id).title + '</a><span>' +
          (data.trials[id]?.solved ? 'Reading recorded' : 'Test still open') + '</span></li>').join('') + '</ul>' +
        (open ? '<p>' + file.response + '</p><a class="button solid" href="' + route(file.id) + '">Open the reel</a>' :
          available ? '<form id="reel-case-form"><fieldset><legend>' + file.question + '</legend>' +
            file.options.map((option, i) => '<label><input required type="radio" name="inference" value="' + i + '"> ' + option + '</label>').join('') +
            '</fieldset><button class="button solid" type="submit">Check the evidence</button></form><p id="reel-case-feedback" role="status"></p>' :
            '<p>Finish a controlled pair of readings in both linked reels to reopen this case.</p>') + '</section>';
      const form = q('#reel-case-form');
      if (form) form.onsubmit = event => {
        event.preventDefault();
        if (Number(new FormData(form).get('inference')) !== file.answer) {
          q('#reel-case-feedback').textContent = file.clue;
          return;
        }
        data.opened.push(file.id);
        persist();
        renderCase(file);
        q('.reel-case .button').focus({preventScroll: true});
      };
    }

    function controlMarkup(control, value, i) {
      const id = 'reel-setting-' + i;
      if (control.options) return `<label class="reel-control" for="${id}">${control.label}<select id="${id}" data-control="${i}">
        ${control.options.map((option, index) => '<option value="' + index + '"' + (index === value ? ' selected' : '') + '>' + option + '</option>').join('')}</select></label>`;
      return `<div class="reel-control"><div><label for="${id}">${control.label}</label><output for="${id}">${format(control, value)}</output></div>
        <input data-control="${i}" id="${id}" type="range" min="${control.min}" max="${control.max}" step="${control.step}" value="${value}"></div>`;
    }

    function renderTrial(tape) {
      current = tape;
      const record = data.trials[tape.id] ??= {a: null, b: null, proof: null, solved: false, note: ''};
      values = [...(record.b ?? record.a ?? tape.start)];
      reading = tape.read(values);
      root.innerHTML = `<article class="reel-library reel-workroom">
        ${heading(tape.title, tape.category + ' · Reel ' + String(tapes.indexOf(tape) + original.length + 1).padStart(2, '0'))}
        <div class="reel-workgrid">
          <section class="reel-brief" aria-labelledby="reel-mission">
            <p class="reel-lead">${tape.lead}</p>
            <h2 id="reel-mission">Your shot</h2><p>${tape.mission}</p>
            <p class="reel-rules">Save the starting setup as A. Change one control and save B. One reading must hit the target.</p>
            <details><summary>Need a clue?</summary><p>${tape.hint.split('|')[0]}</p></details>
          </section>
          <section class="reel-instrument show-film" aria-label="Experiment controls">
            <figure><canvas role="img" aria-label="${tape.title} diagram. The numerical readings have the same evidence." width="620" height="300"></canvas>
              <figcaption id="reel-live"></figcaption></figure>
            ${ReelDiagrams.animated.has(tape.id) ? '<div class="reel-playback"><button type="button" id="reel-play">Play diagram</button><label>Replay position <input id="reel-time" type="range" min="0" max="100" value="0"></label></div>' : ''}
            <div class="reel-controls">${tape.controls.map((control, i) => controlMarkup(control, values[i], i)).join('')}</div>
            <div class="reel-actions">
              <button class="button outline" type="button" id="reel-reset">Reset controls</button>
              <button class="button outline" type="button" id="reel-a">Save as A</button>
              <button class="button solid" type="button" id="reel-b">Save as B</button>
            </div>
            <p id="reel-feedback" role="status"></p>
          </section>
        </div>
        <section class="reel-evidence" aria-labelledby="reel-evidence-title"><h2 id="reel-evidence-title">Evidence table</h2>
          <div id="reel-table"></div>
          <details><summary>Field notes and sources</summary>
            <h3>Why it happens</h3><p>${tape.explain}</p><h3>What the model assumes</h3><p>${tape.limits}</p>
            <h3>Try another test</h3><p>${tape.next}</p><p><a href="${tape.source[0]}">${tape.source[1]}</a></p>
            <label for="reel-note">Your field note</label><textarea maxlength="320" rows="3" id="reel-note" placeholder="What changed? What would you test next?"></textarea>
          </details><a class="reel-back" href="#reels/cases">See the case files →</a>
        </section></article>`;
      canvas = q('canvas');
      for (const input of root.querySelectorAll('[data-control]')) {
        input.oninput = () => {
          values[Number(input.dataset.control)] = Number(input.value);
          refresh();
        };
      }
      const play = q('#reel-play'), slider = q('#reel-time');
      if (play) {
        play.onclick = () => { if (!playing && time >= 1) time = 0; setPlaying(!playing); };
        slider.oninput = () => { setPlaying(false); time = Number(slider.value) / 100; draw(); };
      }
      q('#reel-reset').onclick = () => {
        values = [...tape.start];
        time = 0;
        setPlaying(false);
        for (const input of root.querySelectorAll('[data-control]')) input.value = values[Number(input.dataset.control)];
        if (slider) slider.value = 0;
        refresh();
      };
      q('#reel-a').onclick = () => {
        record.a = [...values];
        record.b = null;
        persist();
        renderEvidence(tape, record, 'Reading A saved. Now change one control and save B.');
      };
      q('#reel-b').onclick = () => {
        if (!record.a) {
          q('#reel-feedback').textContent = 'Save a starting reading as A first.';
          return;
        }
        record.b = [...values];
        const match = completed(tape, record.a, record.b);
        if (match) {
          record.proof = [record.a, record.b];
          record.solved = true;
        }
        persist();
        const newCase = files.find(file => file.needs.includes(tape.id) && ready(data, file) && !data.opened.includes(file.id));
        renderEvidence(tape, record, match && newCase ? 'Controlled pair verified. You have both readings for ' + newCase.name + '.' : null);
      };
      const note = q('#reel-note');
      note.value = record.note;
      note.oninput = () => { record.note = note.value; persist(); };
      refresh();
      renderEvidence(tape, record);
    }

    function renderEvidence(tape, record, message) {
      const row = (name, snapshot) => {
        const cells = snapshot ? [
          fragments(tape.controls.map((control, i) => '<span>' + control.label + '</span>: <span>' + format(control, snapshot[i]) + '</span>')),
          fragments(tape.measure(tape.read(snapshot))),
          solution(tape, snapshot) ? 'Hit' : 'Miss'
        ] : ['—', '—', '—'];
        return '<tr><th scope="row">' + name + '</th>' + cells.map(cell => '<td>' + cell + '</td>').join('') + '</tr>';
      };
      q('#reel-table').innerHTML = '<table><thead><tr><th scope="col">Trial</th><th scope="col">Settings</th><th scope="col">Reading</th><th scope="col">Target</th></tr></thead><tbody>' +
        row('A', record.a) + row('B', record.b) + '</tbody></table>';
      if (!message && record.b) {
        const changed = record.a.filter((value, i) => value !== record.b[i]).length;
        if (changed === 0) message = 'Both setups are identical. Change one control to test its effect.';
        else if (changed !== 1) message = 'More than one control changed. Keep the other settings from A fixed and try B again.';
        else if (!completed(tape, record.a, record.b)) message = 'Fair comparison. Neither trial hits the target yet. Try another setting on that same control.';
        else message = 'Reel tested. Compare the two readings and see whether another setting can hit the same target.';
      }
      q('#reel-feedback').textContent = message || (record.solved ? 'This reel is already tested. Your verified pair stays in the notebook.' : '');
    }

    function refresh() {
      reading = current.read(values);
      for (const output of root.querySelectorAll('.reel-control output')) {
        const input = root.querySelector('#' + output.htmlFor.value);
        const value = format(current.controls[Number(input.dataset.control)], Number(input.value));
        output.value = value;
        input.setAttribute('aria-valuetext', value);
      }
      q('#reel-live').innerHTML = fragments(current.measure(reading));
      draw();
    }

    function draw() {
      ReelDiagrams.paint(canvas, current, values, reading, time);
    }

    function setPlaying(value) {
      playing = value;
      const button = q('#reel-play');
      if (button) button.textContent = playing ? 'Pause diagram' : 'Play diagram';
    }

    function tick(dt) {
      doubleTake.tick(dt);
      if (!playing) return;
      time = Math.min(1, time + dt / 4);
      newestFrame += dt;
      if (newestFrame < .031 && time < 1) return;
      newestFrame = 0;
      q('#reel-time').value = Math.round(time * 100);
      draw();
      if (time === 1) setPlaying(false);
    }

    function leave() {
      doubleTake.leave();
      setPlaying(false);
      time = 0;
      newestFrame = 0;
      current = canvas = null;
    }

    function showRoute(hash) {
      leave();
      const id = hash.slice('#reels/'.length);
      if (id === 'double-take' || id.startsWith('double-take/')) {
        doubleTake.show(id.slice('double-take/'.length));
        q('#reel-title').focus({preventScroll:true});
        return;
      }
      const file = cases.get(id.startsWith('case-') ? id.slice(5) : id);
      const tape = byId.get(id);
      if (id === 'cases') renderCases();
      else if (file && (!tape || !data.opened.includes(id))) renderCase(file);
      else if (tape) renderTrial(tape);
      else renderShelf();
      q('#reel-title').focus({preventScroll: true});
    }

    document.addEventListener('languagechange', () => { if (canvas) draw(); });
    return {show: showRoute, leave, tick};
  }

  return {init, read, size, solvedCount};
})();
