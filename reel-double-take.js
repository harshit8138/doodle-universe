'use strict';

const ReelDoubleTake = (() => {
  const decks = [
    {
      id: 'filters', a: [0, 45], b: [1, 45], answer: 'b',
      title: ['Can an extra filter make it brighter?', 'Ek aur filter se roshni badhegi?'],
      question: ['Which screen gets more light?', 'Kis screen tak zyada roshni pahunchegi?'],
      why: ['The middle filter turns the direction of the light that gets through. Two partial losses let some light pass where one 90° crossing blocks it.',
        'Beech ka filter bachi hui roshni ki direction badalta hai. Do baar thodi roshni rukti hai, lekin ek 90° crossing par saari roshni ruk jaati hai.']
    },
    {
      id: 'quiet', a: [0, 680], b: [.25, 680], answer: 'b',
      title: ['Two loudspeakers, one pocket of quiet', 'Do speakers aur beech mein sannata'],
      question: ['Which spot is quieter with both speakers on?', 'Dono speakers chalu hain. Kaunsa spot zyada shaant hai?'],
      why: ['The extra distance is close to half a wavelength. A peak from one speaker arrives with a trough from the other.',
        'Extra distance lagbhag aadhi wavelength hai. Ek speaker ka peak doosre ke trough ke saath pahunchta hai.']
    },
    {
      id: 'clocks', a: [1, .2], b: [1, .8], answer: 'same',
      title: ['The heavyweight clock', 'Bhaari bob waali ghadi'],
      question: ['Which adjustable bob takes longer for one full swing?', 'Kis adjustable bob ko ek poora swing karne mein zyada time lagega?'],
      why: ['Both take the same time. A heavier bob feels a bigger pull and needs a bigger pull to accelerate. Both pendulums have the same length.',
        'Dono ka time same hai. Bhaari bob ko gravity zyada kheenchti hai aur use accelerate karne ke liye zyada force bhi chahiye. Length same hai.']
    },
    {
      id: 'orbit', a: [1.42, 2.5], b: [1.40, 2.5], answer: 'a',
      title: ['The narrow escape', 'Escape bas itne se farq par'],
      question: ['Which spacecraft has enough energy to escape?', 'Kis spacecraft ke paas escape karne ki energy hai?'],
      why: ['The threshold is about 1.414 times the local circular speed. At 1.42 the craft keeps going. At 1.40 it can still loop back, far beyond the picture.',
        'Limit local circular speed ka lagbhag 1.414 guna hai. 1.42 par craft aage jaata rahega. 1.40 par woh diagram se bahut door jaa kar bhi laut sakta hai.']
    },
    {
      id: 'touch', a: [0, 22], b: [2, 22], answer: 'b',
      title: ['The thermometer says they’re tied', 'Thermometer kehta hai dono same hain'],
      question: ['Which surface feels colder at first touch?', 'Pehli baar chhoone par kaunsi surface zyada thandi lagegi?'],
      why: ['Aluminium takes heat from your hand faster than wood. Both samples started at 22 °C.',
        'Aluminium haath se lakdi ke muqaable zyada tezi se heat kheenchta hai. Dono samples shuru mein 22 °C par the.']
    },
    {
      id: 'collision', a: [1, 1], b: [4, 1], answer: 'a',
      title: ['Pass the push', 'Push aage kaun le jaata hai?'],
      question: ['Which waiting cart leaves the collision faster?', 'Takkar ke baad kaunsi ruki hui cart tez niklegi?'],
      why: ['The lighter waiting cart leaves faster in this perfectly elastic model. Look at the two departing speeds, and notice which incoming cart bounces back.',
        'Is perfect bounce waale model mein halki ruki cart zyada tez niklegi. Dono speeds dekho aur notice karo kis pehli cart ne ulta bounce kiya.']
    },
    {
      id: 'shadows', a: [1, 1, 1], b: [1, 0, 1], answer: 'b',
      title: ['A fingerprint made of light', 'Roshni se bana rang ka nishaan'],
      question: ['Which wall has a blue left-hand shadow?', 'Kis deewar par baaya shadow neela hai?'],
      why: ['The cutout already blocks red at that patch. With the green lamp off, only blue reaches it.',
        'Cutout us jagah par laal roshni pehle se rok raha hai. Hara lamp band ho toh sirf neeli roshni wahaan pahunchti hai.']
    },
    {
      id: 'gas', a: [100, 300], b: [50, 300], answer: 'b',
      title: ['Same particles, smaller room', 'Wahi particles, aadhi jagah'],
      question: ['Which chamber has the higher pressure?', 'Kis chamber ka pressure zyada hai?'],
      why: ['There are just as many particles at the same temperature, with half the volume. In this model the pressure doubles.',
        'Particles utne hi hain, temperature same hai, par volume aadha hai. Is model mein pressure double hota hai.']
    }
  ];
  const {format} = ReelExperiments;
  const tapes = new Map(ReelExperiments.tapes.map(tape => [tape.id,tape]));
  const deckRoute = id => '#reels/double-take/' + id;
  const route = '#reels/double-take';

  Language.add({
    'Play Double Take →': 'Double Take khelo →',
    'Pip’s Double Take': 'Pip ka Double Take',
    'Two takes. One change. What do you think will happen?': 'Do takes. Ek setting alag hai. Tumhe kya lagta hai, kya hoga?',
    'Take A': 'Take A',
    'Take B': 'Take B',
    'Same result': 'Dono ka result same',
    'Make your prediction': 'Apna prediction chuno',
    'The readings agree with you.': 'Readings tumhare prediction se match karti hain.',
    'Here’s what the readings show.': 'Dekho readings kya dikhati hain.',
    'Play both takes': 'Dono takes chalao',
    'Pause both takes': 'Dono takes roko',
    'Reveal the readings': 'Readings dikhao',
    'See the next pair →': 'Agli jodi dekho →',
    'Run your own test →': 'Apna test chalao →'
  });
  Language.rule(/^Pip’s Double Take · (\d+) \/ (\d+) pairs seen$/, 'Pip ka Double Take · $1 / $2 jodiyan dekhi');
  for (const deck of decks) {
    for (const copy of [deck.title,deck.question,deck.why]) Language.pair(...copy);
  }

  function read(saved) {
    return decks.filter(deck => Array.isArray(saved) && saved.includes(deck.id)).map(deck => deck.id);
  }

  function init(root, seen, persist) {
    let scene, time = 0, playing = false, update = 0;
    const q = selector => root.querySelector(selector);

    function nextDeck(deck) {
      const start = decks.indexOf(deck) + 1;
      const remaining = [...decks.slice(start), ...decks.slice(0,start)];
      return remaining.find(other => !seen.includes(other.id)) ?? remaining[0];
    }

    function draw() {
      if (!scene) return;
      for (const pair of scene.pairs) ReelDiagrams.paint(pair.canvas, scene.tape, pair.values, pair.reading, time);
    }

    function setPlaying(value) {
      playing = value;
      const button = q('#double-play');
      if (button) button.textContent = playing ? 'Pause both takes' : 'Play both takes';
    }

    function tick(dt) {
      if (!scene || !playing) return;
      time = Math.min(1, time + dt / 3.2);
      update += dt;
      if (update < 1 / 30 && time < 1) return;
      update = 0;
      draw();
      if (time === 1) setPlaying(false);
    }

    function reveal(guess) {
      const {deck,tape,pairs} = scene;
      for (const {name,reading} of pairs) {
        q('#double-reading-' + name).innerHTML = tape.measure(reading).map(text => '<span>' + text + '</span>').join(' · ');
      }
      if (!seen.includes(deck.id)) {
        seen.push(deck.id);
        persist();
      }
      q('#double-kicker').textContent = 'Pip’s Double Take · ' + seen.length + ' / ' + decks.length + ' pairs seen';
      const next = nextDeck(deck);
      const answerLabel = {a: 'Take A', b: 'Take B', same: 'Same result'}[deck.answer];
      q('.double-result').innerHTML = '<p><strong>' +
        (guess === deck.answer ? 'The readings agree with you.' : 'Here’s what the readings show.') +
        '</strong> <strong class="double-answer">' + answerLabel + '</strong> <span>' + deck.why[0] + '</span></p><div class="double-pick">' +
        '<a class="button solid" href="' + deckRoute(next.id) + '">See the next pair →</a>' +
        '<a class="button outline" href="#reels/' + tape.id + '">Run your own test →</a></div>';
      q('.double-predictions').hidden = true;
      q('.double-film').classList.add('developed');
      const play = q('#double-play');
      if (play) play.hidden = false;
      q('.double-result a').focus({preventScroll:true});
      if (ReelDiagrams.animated.has(tape.id) && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        time = 0;
        setPlaying(true);
      }
    }

    function show(id) {
      const deck = decks.find(deck => deck.id === id) ?? decks.find(deck => !seen.includes(deck.id)) ?? decks[0];
      const tape = tapes.get(deck.id);
      const changed = deck.a.findIndex((value,i) => value !== deck.b[i]);
      const control = tape.controls[changed];
      const pair = (name,values) => '<figure class="double-card"><h2>Take ' + name.toUpperCase() + '</h2>' +
        '<div class="double-projection"><canvas id="double-' + name + '" aria-hidden="true" width="620" height="300"></canvas></div>' +
        '<figcaption><strong>' + control.label + '</strong> <span>' + format(control,values[changed]) + '</span>' +
        '<p id="double-reading-' + name + '"></p></figcaption></figure>';
      root.innerHTML = '<article class="reel-library double-take"><header class="reel-route-heading">' +
        '<a href="#reels">← Reel library</a><p id="double-kicker" class="reel-kicker">Pip’s Double Take · ' + seen.length + ' / ' + decks.length +
        ' pairs seen</p><h1 id="reel-title" tabindex="-1">' + deck.title[0] + '</h1>' +
        '<p>Two takes. One change. What do you think will happen?</p></header>' +
        '<div class="double-film">' + pair('a',deck.a) + pair('b',deck.b) + '</div>' +
        '<div class="double-predictions"><h2>' + deck.question[0] + '</h2>' +
        '<div class="double-pick" role="group" aria-label="Make your prediction">' +
        '<button type="button" class="button outline" data-guess="a">Take A</button>' +
        '<button type="button" class="button outline" data-guess="same">Same result</button>' +
        '<button type="button" class="button outline" data-guess="b">Take B</button>' +
        '<button type="button" id="double-skip" class="text-button">Reveal the readings</button></div></div>' +
        '<div class="double-result" aria-live="polite"></div>' +
        (ReelDiagrams.animated.has(tape.id) ? '<button type="button" id="double-play" class="text-button" hidden>Play both takes</button>' : '') +
        '</article>';
      scene = {deck,tape,pairs:[['a',deck.a],['b',deck.b]].map(([name,values]) =>
        ({name,values,reading:tape.read(values),canvas:q('#double-' + name)}))};
      for (const button of root.querySelectorAll('[data-guess]')) button.onclick = () => reveal(button.dataset.guess);
      q('#double-skip').onclick = () => reveal(null);
      const play = q('#double-play');
      if (play) play.onclick = () => {
        if (!playing && time >= 1) time = 0;
        setPlaying(!playing);
      };
      draw();
    }

    function leave() {
      scene = null;
      time = update = 0;
      playing = false;
    }

    document.addEventListener('languagechange', draw);
    return {show,leave,tick};
  }

  return {init,read,route};
})();
