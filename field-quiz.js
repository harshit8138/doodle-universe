'use strict';

const FieldQuiz = (() => {
  const {cases,byId,demo,marks,createTrial,startTrial,stepTrial,measure} = QuizCases;
  const probes = {
    freefall:'What would have to change for the lighter sample to land first?',
    sideways:'Look only at height. What part of the sideways shove changes that?',
    gravity:'If both balls fall the same distance, what makes their clocks disagree?',
    height:'Would a falling ball cover the same distance in its first and second seconds?',
    wind:'What could actually push the paper sideways in each tube?',
    canopy:'Picture the open fabric. What would it press against in each test?',
    friction:'Both copies start at the same speed. What could make one stop sooner?',
    sound:'What would pass the pressure change from Pip to the microphone?',
    water:'Where is each cup relative to freezing? What did the two cups have in common?'
  };
  const step = 1/120;

  function read(saved) {
    const answered = Number.isSafeInteger(saved?.answered) && saved.answered>0 ? saved.answered : 0;
    const seen = Array.isArray(saved?.seen) ? [...new Set(saved.seen.filter(id=>Object.hasOwn(byId,id)))] : [];
    const earned = Array.isArray(saved?.earned) ? [...new Set(saved.earned.filter(mark=>Object.hasOwn(marks,mark)))] : [];
    const queued = Array.isArray(saved?.reviews) ? saved.reviews : saved?.review ? [saved.review] : [];
    const reviews = [];
    for (const item of queued) {
      if (item && Object.hasOwn(marks,item.topic) && Number.isSafeInteger(item.after) &&
        !reviews.some(review=>review.topic===item.topic)) {
        reviews.push({topic:item.topic,after:Math.max(0,Math.min(answered+1,item.after))});
      }
    }
    const id = saved?.current?.id;
    let current = null;
    if (Object.hasOwn(byId,id)) {
      const options = byId[id].options.map(option=>option.id);
      const order = saved.current.order;
      const validOrder = Array.isArray(order) && order.length===options.length &&
        options.every(option=>order.includes(option));
      current = {id,order:validOrder?order:options,answer:options.includes(saved.current.answer)?saved.current.answer:'',
        reason:typeof saved.current.reason==='string'?saved.current.reason.slice(0,380):''};
      if (!seen.includes(id)) seen.push(id);
    }
    const thoughts = Object.fromEntries(Object.keys(marks).flatMap(topic=>typeof saved?.thoughts?.[topic]==='string' ?
      [[topic,saved.thoughts[topic].slice(0,380)]] : []));
    return {seen,earned,reviews,answered,current,thoughts,last:current?.id ?? (Object.hasOwn(byId,saved?.last)?saved.last:null)};
  }

  function deal(state,random=Math.random) {
    let fresh = cases.filter(question=>!state.seen.includes(question.id));
    if (!fresh.length) {
      state.seen = [];
      fresh = cases.filter(question=>question.id!==state.last);
    }
    const last = byId[state.last];
    let pool = fresh;
    for (const [index,review] of state.reviews.entries()) {
      if (state.answered<review.after || last?.topic===review.topic) continue;
      const choices = fresh.filter(question=>question.topic===review.topic && question.id!==state.last);
      if (choices.length) {
        pool = choices;
        state.reviews.splice(index,1);
        break;
      }
    }
    if (pool===fresh && last) {
      const otherTopics = fresh.filter(question=>question.topic!==last.topic);
      if (otherTopics.length) pool = otherTopics;
    }
    const next = pool[Math.floor(random()*pool.length)];
    state.seen.push(next.id);
    state.last = next.id;
    return next;
  }

  function shuffled(options) {
    const order = options.slice();
    for (let i=order.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [order[i],order[j]] = [order[j],order[i]];
    }
    return order;
  }

  function init(root, state, persist) {
    root.innerHTML = `
      <div class="heading mode-heading quiz-heading">
        <div><h1 id="quiz-title" tabindex="-1">Field quiz<span>.</span></h1><p id="quiz-intro">Make a prediction, then run the test yourself.</p></div>
        <div class="heading-actions">
          <a class="button outline" href="#bench"><span data-icon="drop"></span> Drop bench</a>
          <button type="button" class="button outline" id="quiz-exit">Back to Planet Lab</button>
        </div>
      </div>
      <article class="quiz-sheet" aria-labelledby="quiz-question-title">
        <section class="quiz-paper">
          <div class="quiz-topic"></div>
          <h2 id="quiz-question-title" tabindex="-1"></h2>
          <p class="quiz-question"></p>
          <div class="quiz-thinking">
            <label for="quiz-reason">What do you think will happen? Why?</label>
            <textarea id="quiz-reason" rows="2" maxlength="380" placeholder="Say it aloud or put one sentence here"></textarea>
            <details><summary>Ask me a smaller question</summary><p id="quiz-probe"></p></details>
          </div>
          <details class="quiz-options">
            <summary>Compare my prediction</summary>
            <div class="quiz-answers" role="group" aria-label="Choose a prediction"></div>
          </details>
          <div class="quiz-feedback" role="status" aria-live="polite"></div>
          <div class="quiz-nextline">
            <button type="button" class="button solid" id="quiz-watch" hidden>Watch the test</button>
            <button type="button" class="button outline" id="quiz-next" hidden>Next question</button>
            <button type="button" class="text-button" id="quiz-skip">Skip this question</button>
          </div>
        </section>
        <section class="quiz-evidence" aria-labelledby="quiz-evidence-title">
          <div class="quiz-instrument"><h2 id="quiz-evidence-title">Test the prediction</h2>
            <button type="button" id="quiz-run" class="button outline"><span data-icon="drop"></span> Run the test</button></div>
          <div class="bench-labels quiz-labels"></div>
          <canvas class="bench-plot quiz-track" role="img" aria-label="Two equal-scale diagrams of the samples and their falling tracks"></canvas>
          <div class="quiz-scenes" hidden>
            <canvas aria-label="Field A" role="img"></canvas><canvas aria-label="Field B" role="img"></canvas>
          </div>
          <div class="quiz-readings" aria-label="Measured evidence"><output></output><output></output></div>
        </section>
      </article>
      <details class="quiz-notes">
        <summary></summary>
        <ul aria-label="Earned field marks"></ul>
        <div class="quiz-thoughts"></div>
      </details>`;

    const q = selector => root.querySelector(selector);
    const answers = q('.quiz-answers');
    const options = q('.quiz-options');
    const reason = q('#quiz-reason');
    const feedback = q('.quiz-feedback');
    const next = q('#quiz-next');
    const watch = q('#quiz-watch');
    const skip = q('#quiz-skip');
    const run = q('#quiz-run');
    const track = q('.quiz-track');
    const scenes = q('.quiz-scenes');
    const sceneCanvases = Array.from(scenes.children);
    const readings = Array.from(q('.quiz-readings').children);
    const log = q('.quiz-notes');
    let question;
    let lanes;
    let answered = false;
    let inDemo = false;
    let running = false;
    let finished = false;
    let accumulator = 0;
    let dirty = true;
    let writing = 0;

    function planLabel(config) {
      if (question.action==='drop') {
        const air = config.planet.air ? 'air' : 'vacuum';
        return config.height+' m · '+config.planet.gravity+' m/s² · '+air;
      }
      if (question.action==='launch') return config.planet.gravity+' m/s² · '+(config.planet.air ? 'air' : 'vacuum');
      if (question.action==='push') return 'Same push, Earth gravity';
      if (question.action==='shout') return 'Microphone at 2 m';
      return 'Standard pressure';
    }

    function showLog() {
      log.hidden = inDemo;
      q('.quiz-notes summary').textContent = 'Field marks · '+state.earned.length+' of '+Object.keys(marks).length;
      q('.quiz-notes ul').innerHTML = state.earned.length
        ? state.earned.map(topic=>'<li>'+marks[topic]+'</li>').join('')
        : '<li>A correct prediction earns a mark for that topic.</li>';
      q('.quiz-thoughts').replaceChildren(...Object.entries(state.thoughts).map(([topic,text])=>{
        const item = document.createElement('p');
        const label = document.createElement('strong');
        label.textContent = marks[topic]+' · ';
        item.append(label,text);
        return item;
      }));
    }

    function present(focus = true) {
      answered = false;
      running = false;
      finished = false;
      accumulator = 0;
      dirty = true;
      lanes = createTrial(question);
      q('.quiz-topic').textContent = marks[question.topic];
      q('#quiz-question-title').textContent = question.title;
      q('.quiz-question').textContent = question.prompt;
      q('.quiz-thinking').hidden = inDemo;
      q('.quiz-thinking details').open = false;
      q('#quiz-probe').textContent = probes[question.topic];
      reason.value = !inDemo ? state.current.reason : '';
      options.open = inDemo || Boolean(state.current?.answer);
      q('#quiz-intro').textContent = inDemo
        ? 'One question. Make a prediction and watch the two tracks.'
        : 'Make a prediction, then run the test yourself.';
      feedback.className = 'quiz-feedback';
      feedback.replaceChildren();
      showNextActions();
      skip.hidden = false;
      skip.textContent = inDemo ? 'Continue to field quiz' : 'Skip this question';
      run.disabled = false;
      run.lastChild.textContent = ' Run the test';
      track.hidden = question.action!=='drop';
      scenes.hidden = question.action==='drop';
      q('.quiz-labels').replaceChildren(...question.lanes.map((config,i)=>{
        const wrapper = document.createElement('div');
        const letter = document.createElement('strong');
        const label = document.createElement('span');
        const title = document.createElement('b');
        const info = document.createElement('small');
        letter.className = 'bench-letter';
        letter.textContent = i===0?'A':'B';
        title.textContent = config.title;
        info.textContent = planLabel(config);
        label.append(title,info);
        wrapper.append(letter,label);
        return wrapper;
      }));
      for (const reading of readings) reading.textContent = '—';
      const choices = inDemo ? shuffled(question.options) :
        state.current.order.map(id=>question.options.find(option=>option.id===id));
      answers.replaceChildren(...choices.map(option=>{
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.answer = option.id;
        button.textContent = option.label;
        button.onclick = () => respond(option);
        return button;
      }));
      if (!inDemo && state.current.answer) {
        respond(question.options.find(option=>option.id===state.current.answer),true);
      }
      showLog();
      if (focus) q('#quiz-question-title').focus({preventScroll:true});
    }

    function bringIntoView(element) {
      if (matchMedia('(max-width: 680px)').matches && element.getBoundingClientRect().bottom>window.innerHeight) {
        element.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    }

    function respond(option, restoring = false) {
      if (answered) return;
      answered = true;
      const correct = question.correct===option.id;
      let earned = false;
      if (!inDemo && !restoring) {
        state.answered++;
        state.current.answer = option.id;
        if (correct && !state.earned.includes(question.topic)) {
          state.earned.push(question.topic);
          earned = true;
        }
        if (!correct && !state.reviews.some(review=>review.topic===question.topic)) {
          state.reviews.push({topic:question.topic,after:state.answered+1});
        }
        persist();
      }
      for (const button of answers.children) {
        button.disabled = true;
        const status = button.dataset.answer===question.correct ? 'correct' : button.dataset.answer===option.id ? 'chosen' : '';
        if (status) {
          button.dataset.result = status;
          const marker = document.createElement('small');
          marker.textContent = status==='correct' ? 'Correct' : 'Your pick';
          button.append(marker);
        }
      }
      feedback.classList.add(correct?'correct':'review');
      const title = document.createElement('strong');
      const detail = document.createElement('p');
      title.textContent = correct
        ? earned ? 'Field mark earned · '+marks[question.topic] : 'Prediction matched'
        : 'Look at what changed';
      detail.textContent = correct ? question.explain : option.tip+' '+question.explain;
      feedback.append(title,detail);
      if (!inDemo && reason.value.trim()) {
        const nudge = document.createElement('p');
        nudge.className = 'quiz-rewrite';
        nudge.textContent = 'With the reading in front of you, try explaining the cause to Pip in one sentence.';
        feedback.append(nudge);
      }
      next.textContent = inDemo ? 'Continue to field quiz' : 'Next question';
      showNextActions();
      skip.hidden = true;
      showLog();
      if (!restoring) bringIntoView(feedback);
    }

    function open(useDemo = false) {
      if (question && inDemo===useDemo) return;
      inDemo = useDemo;
      question = inDemo ? demo : state.current ? byId[state.current.id] : newQuestion();
      if (!inDemo) persist();
      present(false);
    }

    function newQuestion() {
      const next = deal(state);
      state.current = {id:next.id,order:shuffled(next.options).map(option=>option.id),answer:'',reason:''};
      return next;
    }

    function advance() {
      if (inDemo) {
        location.hash = 'quiz';
        open(false);
        return;
      }
      question = newQuestion();
      persist();
      present();
      if (root.getBoundingClientRect().top<0) root.scrollIntoView({block:'start',behavior:'instant'});
    }

    next.onclick = advance;
    skip.onclick = advance;
    reason.oninput = () => {
      if (inDemo) return;
      state.current.reason = reason.value;
      const text = reason.value.trim();
      if (text) state.thoughts[question.topic] = text;
      else delete state.thoughts[question.topic];
      window.clearTimeout(writing);
      writing = window.setTimeout(()=>{writing=0;persist();showLog();},250);
    };
    window.addEventListener('pagehide',()=>{if (writing) persist();});
    watch.onclick = () => run.click();
    function showNextActions() {
      const encourageEvidence = answered && !finished && !running;
      watch.hidden = !encourageEvidence;
      next.hidden = !answered;
      next.classList.toggle('solid',!encourageEvidence);
      next.classList.toggle('outline',encourageEvidence);
    }
    run.onclick = () => {
      if (running) return;
      lanes = createTrial(question);
      for (const reading of readings) reading.textContent = 'Measuring…';
      startTrial(question,lanes);
      running = true;
      finished = false;
      accumulator = 0;
      run.disabled = true;
      run.lastChild.textContent = ' Running…';
      showNextActions();
      const plot = track.hidden ? scenes : track;
      if (matchMedia('(max-width: 680px)').matches && plot.getBoundingClientRect().bottom>window.innerHeight) {
        q('.quiz-evidence').scrollIntoView({block:'start',behavior:'instant'});
      }
    };

    function frame(dt) {
      if (!question) return;
      if (running) {
        accumulator += dt;
        while (accumulator >= step && running) {
          finished = stepTrial(question,lanes,step);
          running = !finished;
          accumulator -= step;
        }
        if (finished) {
          run.disabled = false;
          run.lastChild.textContent = ' Run it again';
          showNextActions();
        }
        for (const [i,lane] of lanes.entries()) {
          if (finished || ['drop','push','launch'].includes(question.action) && lane.result) {
            const text = measure(question,lane.result);
            if (readings[i].textContent!==text) readings[i].textContent = text;
          }
        }
        dirty = true;
      }
      if (!dirty) return;
      if (question.action==='drop') {
        const phantom = {samples:question.lanes};
        if (DropBench.draw(track,phantom,question.lanes.map(lane=>lane.height),lanes)) dirty = false;
      } else {
        lanes.forEach((lane,i)=>{
          lane.camera.x = lane.world.x;
          Art.world(sceneCanvases[i],lane.world,lane.camera,null);
        });
        if (scenes.clientWidth) dirty = false;
      }
    }

    const observer = new ResizeObserver(()=>{dirty=true;});
    observer.observe(track);
    observer.observe(scenes);
    Art.icons(root);
    return {open,frame};
  }

  return {init,read,deal};
})();
