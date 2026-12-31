'use strict';

const QuizCases = (() => {
  const {Earth,Moon,Mars,Jupiter} = Physics.planets;
  const vacuum = {air:0,wind:0};
  const still = {wind:0};
  const marks = {
    freefall:'Free fall', sideways:'Sideways motion', gravity:'Gravity', height:'Height and time',
    wind:'Wind', canopy:'Air resistance', friction:'Friction', sound:'Sound', water:'Water phases'
  };
  const cases = [];
  const heights = [2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8];
  const named = [['Earth',Earth],['Moon',Moon],['Mars',Mars],['Jupiter',Jupiter]];
  const move = (title,world,laws,extra={}) => ({title,planet:{...world,...laws},...extra});
  const sample = (title,world,laws,height,kind='ball',horizontal=0) =>
    move(title,world,laws,{height,sample:kind,horizontal});
  const choice = (id,label,tip='') => ({id,label,tip});
  function add(topic,data) {
    const id = topic+'-'+(cases.length+1);
    cases.push({id,topic,...data});
  }
  const landingChoices = (tipA,tipB,tipSame) => [
    choice('A','A lands first',tipA),choice('B','B lands first',tipB),
    choice('same','They land together',tipSame)
  ];
  const longChoices = (tipA,tipB,tipSame) => [
    choice('A','A takes longer',tipA),choice('B','B takes longer',tipB),
    choice('same','They take the same time',tipSame)
  ];
  const later = (a,b,tolerance=.025) => Math.abs(a-b)<tolerance ? 'same' : a>b ? 'A' : 'B';
  const earlier = (a,b) => later(b,a);

  heights.forEach((height,i) => {
    for (const hasAir of [false,true]) {
      const atmosphere = hasAir ? still : vacuum;
      const lanes = [
        sample('Ball',Earth,atmosphere,height),
        sample('Paper',Earth,atmosphere,height,'paper')
      ];
      if (i%2) lanes.reverse();
      const fast = lanes[0].sample === 'ball' ? 'A' : 'B';
      add('freefall',{
        title:hasAir?'A ball and a page':'A race with the air pumped out',
        prompt:hasAir ? 'A ball and a flat sheet leave the same peg at '+height+' m in still air. Which reaches the floor first?' :
          'A ball and a flat sheet leave a '+height+' m peg in a vacuum chamber. Which touches the floor first?',
        action:'drop',lanes,
        options:landingChoices(
          hasAir?'Check which lane contains the flat sheet. It catches more air per kilogram.':'Heavier objects feel more gravity, but their extra mass also takes more force to accelerate.',
          hasAir?'The wide sheet has more drag per kilogram. Follow the ball’s trail.':'A lighter sheet and a heavier ball have the same downward acceleration here.',
          'The air is the difference between this test and a vacuum drop.'),
        correct:hasAir?fast:'same', explain:hasAir ?
          'Drag slows both samples. In this model the flat sheet has more drag per kilogram, so it spends longer in the air.' :
          'With the air removed, gravity gives both samples the same downward acceleration. They start at the same height and speed.',
        result: ([a,b])=>earlier(a.duration,b.duration)
      });
    }
    const gPlanet = i%2 ? Mars : Earth;
    const thrownSpeed = i%2 ? 2 : 3;
    const shortcut = [
      sample('Released straight',gPlanet,vacuum,height),
      sample('Pushed sideways',gPlanet,vacuum,height,'ball',thrownSpeed)
    ];
    if (i%3===2) shortcut.reverse();
    add('sideways',{
      title:'A shove with no lift',
      prompt:'Two balls start '+height+' m above the ground in vacuum. A spring gives one ball a sideways speed of '+thrownSpeed+' m/s, with zero upward speed. Which lands first?',
      action:'drop',lanes:shortcut,
      options:landingChoices('The spring changes one track sideways. Compare how far each ball must drop vertically.',
        'A curved path can be longer while taking the same time to reach the floor. The sideways speed is separate.',''),
      correct:'same',explain:'The sideways push changes where the ball lands. Both start with zero vertical speed and gravity pulls them downward at the same rate.',
      result: ([a,b])=>earlier(a.duration,b.duration)
    });
    const pair = [named[i%4],named[(i+1+(i%3))%4]];
    const gravityLanes = pair.map(([name,planet])=>sample(name+' gravity',planet,vacuum,height));
    add('gravity',{
      title:'One ball, two worlds',
      prompt:'Identical balls are dropped from '+height+' m using '+pair[0][0]+' and '+pair[1][0]+' gravity. Both tubes are in vacuum. Which clock stops first?',
      action:'drop',lanes:gravityLanes,
      options:landingChoices('Look for the larger gravity value. That ball gains downward speed faster.',
        'The stronger pull adds downward speed faster, even though both balls start from rest.',
        'Air is absent in both tubes, but the downward accelerations differ.'),
      correct:pair[0][1].gravity>pair[1][1].gravity?'A':'B',
      explain:'The ball in stronger gravity gains downward speed faster. Both balls have the same distance to fall.',
      result: ([a,b])=>earlier(a.duration,b.duration)
    });
  });

  for (const [name,planet] of named.slice(0,3)) {
    for (const h of [1,1.25,1.5,1.75,2]) add('height',{
      title:'Four floors up',
      prompt:'Move a ball from '+h+' m to '+(4*h)+' m in a '+name+'-gravity vacuum tube. About how does its fall time change?',
      action:'drop',lanes:[sample('Short drop',planet,vacuum,h),sample('Tall drop',planet,vacuum,4*h)],
      options:[choice('same','The time stays the same','Both drops get the same pull, but the second ball still has farther to fall.'),
        choice('twice','The time roughly doubles'),
        choice('four','The time quadruples','The ball gains speed on the way down, so treating it as a steady-speed trip overestimates the time.')],
      correct:'twice',explain:'From rest, twice the time gives four times the drop distance under constant gravity. Check the two clocks.',
      result: ([a,b])=>{const ratio=b.duration/a.duration;return ratio<1.5?'same':ratio<3?'twice':'four';}
    });
  }

  for (const height of heights.slice(2,11)) {
    for (const wind of [-3,3]) {
      const lanes = [sample('Air in the tube',Earth,{wind},height,'paper'),sample('Vacuum tube',Earth,{air:0,wind},height,'paper')];
      if (wind<0) lanes.reverse();
      add('wind',{
        title:'A fan with nothing to push',
        prompt:'A wind dial is set to '+Math.abs(wind)+' m/s '+(wind<0?'left':'right')+' in both tubes. One tube has air. One is a vacuum. Both sheets fall from '+height+' m. Which moves sideways?',
        action:'drop',lanes,
        options:[choice('A','Only A drifts','Look for the tube with air. A dial setting alone cannot push a sheet.'),
          choice('B','Only B drifts','The effect comes from moving air touching the paper.'),
          choice('both','Both drift','Wind is moving air. There is no air in one of the tubes to transfer sideways motion.')],
        correct:wind<0?'B':'A',explain:'Moving air pushes the sheet sideways. In the vacuum tube there is no air to supply that force.',
        result: ([a,b])=>Math.abs(a.drift)>.08?(Math.abs(b.drift)>.08?'both':'A'):'B'
      });
    }
  }

  for (const [name,planet] of [['Earth',Earth],['Mars',Mars]]) {
    for (const size of [1.2,1.6,2]) {
      for (const air of [0,1.4]) {
        const lanes = [
          move('Canopy packed',planet,{air,wind:0},{size,open:false}),
          move('Canopy open',planet,{air,wind:0},{size,open:true})
        ];
        if (size===1.6) lanes.reverse();
        add('canopy',{
          title:'The parachute test',
          prompt:'Two copies of Pip carry the same '+size.toFixed(1)+'× parachute on a '+name+'-gravity test field. One canopy opens at launch. '+(air?'Both fly through air.':'The field is airless.')+' Which stays up longer?',
          action:'launch',lanes,
          options:longChoices(air?'Find the open canopy. It makes more drag.':'Both carry the same mass. The open fabric has no air to push against.',
            air?'Look for the open canopy. The extra drag changes how fast Pip falls.':'Both copies feel the same gravity and no aerodynamic drag.',
            'A canopy changes how much air slows a fall. Check whether this field has air.'),
          correct:air?(lanes[0].open?'A':'B'):'same',
          explain:air?'The open canopy presents more area to the air. The extra drag slows the descent.':
            'A parachute needs air for drag. The two copies have the same mass, launch speed and gravity.',
          result: ([a,b])=>later(a.duration,b.duration)
        });
      }
    }
  }

  for (const low of [.25,.3,.35,.4]) {
    for (const high of [.6,.7,.8,.9]) {
      const lanes = [move('Friction '+low.toFixed(2),Earth,{...vacuum,friction:low}),
        move('Friction '+high.toFixed(2),Earth,{...vacuum,friction:high})];
      if ((low+high)*100%3<1) lanes.reverse();
      add('friction',{
        title:'Two landing strips',
        prompt:'Identical copies of Pip get the same push from rest. The strips have friction values '+low.toFixed(2)+' and '+high.toFixed(2)+'. Both strips have Earth gravity and no air. Which Pip slides farther before stopping?',
        action:'push',lanes,
        options:[choice('A','A slides farther','Check the smaller friction value. A weaker opposing force lets the slide last longer.'),
          choice('B','B slides farther','The grippier surface takes away speed more quickly.'),
          choice('same','They stop at the same distance','The launch speeds match. Friction can still give them different braking distances.')],
        correct:lanes[0].planet.friction===low?'A':'B',
        explain:'The lower-friction strip takes away speed more slowly. Both copies start with the same push, so the gentler braking extends the slide.',
        result: ([a,b])=>later(a.distance,b.distance)
      });
    }
  }

  for (const [name,planet] of named) {
    const airSide = name==='Moon'||name==='Jupiter' ? 'B' : 'A';
    const lanes = [move('Air around Pip',planet,{air:1.225,wind:0}),move('Vacuum around Pip',planet,vacuum)];
    if (airSide==='B') lanes.reverse();
    add('sound',{
      title:'The microphone outside',
      prompt:'Two outdoor microphones sit 2 m from Pip in a '+name+'-gravity lab. Each Pip shouts. Which microphone receives a pressure pulse through the space between?',
      action:'shout',lanes,
      options:[choice('A','Only microphone A','Trace the path from Pip to the microphone. A pressure pulse needs material along that path.'),
        choice('B','Only microphone B','Check which lane has air to carry the pressure pulse.'),
        choice('both','Both microphones','A shout can move the air. The vacuum lane has no gas to pass along the pressure change.')],
      correct:airSide,explain:'Sound in air travels through changes in pressure. Without gas along the path, the outside microphone receives no air pressure pulse.',
      result: ([a,b])=>a.heard?(b.heard?'both':'A'):'B'
    });
  }

  for (const cold of [-18,-8,-2]) {
    for (const warm of [6,16,33,104]) {
      const lanes = [move(cold+' °C',Earth,{temp:cold,wind:0}),move(warm+' °C',Earth,{temp:warm,wind:0})];
      if (warm===16 || warm===104) lanes.reverse();
      add('water',{
        title:'A cup on each ridge',
        prompt:'Two water cups sit at standard pressure. One is at '+cold+' °C and the other at '+warm+' °C. In the model, which pour makes ice?',
        action:'pour',lanes,
        options:[choice('A','Only pour A','Compare that cup with the 0 °C freezing point of water at this pressure.'),
          choice('B','Only pour B','An ice sample comes from the colder cup. Compare each temperature to 0 °C.'),
          choice('both','Both pours','Only one temperature lies below freezing at standard pressure.')],
        correct:lanes[0].planet.temp===cold?'A':'B',
        explain:'Here the colder cup is below water’s 0 °C freezing point. The game applies phase changes immediately at standard pressure.',
        result: ([a,b])=>a.phase==='ice'?(b.phase==='ice'?'both':'A'):'B'
      });
    }
  }

  const byId = Object.fromEntries(cases.map(question=>[question.id,question]));
  const demo = cases.find(question=>question.topic==='sideways' && question.lanes[0].height===5);
  const events = {drop:'impact',launch:'land',push:'slide',shout:'shout',pour:'pour'};
  function createTrial(question) {
    return question.lanes.map(config=>{
      const creature = Physics.starter();
      if (config.size) creature.parts.chute = {...Physics.parts.chute,size:config.size};
      const lane = {config,result:null,impact:null,camera:{x:0,y:0},effectTime:0};
      lane.world = new Physics.World(config.planet,creature,event=>{
        if (event.type!==events[question.action] || lane.result) return;
        lane.result = event;
        if (question.action==='drop') lane.impact = event;
      });
      return lane;
    });
  }
  function startTrial(question,lanes) {
    for (const lane of lanes) {
      const {config,world} = lane;
      if (question.action==='drop') lane.object = world.dropSample(config.sample,config.height,config.horizontal);
      else {
        if (config.open) world.action('chute');
        world.action(question.action);
      }
    }
  }
  function stepTrial(question,lanes,dt) {
    const linger = question.action==='shout' ? .45 : question.action==='pour' ? .85 : 0;
    for (const lane of lanes) {
      if (lane.result && lane.effectTime >= linger) continue;
      lane.world.update(dt);
      if (lane.result) lane.effectTime += dt;
    }
    return lanes.every(lane=>lane.result && lane.effectTime>=linger);
  }
  function measure(question,event) {
    if (!event) return '—';
    switch (question.action) {
      case 'drop': return event.duration.toFixed(2) + ' s' +
        (question.topic==='sideways'||question.topic==='wind' ? ' · ' + Math.abs(event.drift).toFixed(2) + ' m sideways':'' );
      case 'launch': return event.duration.toFixed(2)+' s in flight';
      case 'push': return event.distance.toFixed(2)+' m before stop';
      case 'shout': return event.heard ? (event.transit*1000).toFixed(1)+' ms to microphone' : 'No air pulse';
      case 'pour': return {ice:'Ice',liquid:'Liquid water',vapour:'Water vapour'}[event.phase];
      default: return '';
    }
  }
  return {cases,byId,demo,marks,createTrial,startTrial,stepTrial,measure};
})();
