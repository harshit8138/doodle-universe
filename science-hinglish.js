'use strict';

(() => {
  const register = Language.pair;
  const quiz = {
    freefall(q,a) {
      const air = a.planet.air>0;
      return [
        'Ball aur paper ka '+a.height+' m drop. '+(air?'Air is still.':'Tube mein vacuum hai.')+' Which lands first?',
        air ? 'Air slows both. Paper par drag per kg zyada hai, so it lands later.' :
          'Vacuum mein both get the same downward acceleration. Same height and starting speed, so they land together.',
        air ? ['Check the paper lane. Uska drag per kg zyada hai.',
          'Paper catches more air per kg. Ball ka track dekho.',
          'Is test mein air hai. Compare it with a vacuum drop.'] :
          ['Heavy ball ko more force milta hai, but its larger mass takes more force to accelerate too.',
            'Paper light hai. Compare its downward acceleration with the ball’s.','']
      ];
    },
    sideways(q,a,b) {
      return ['Vacuum mein two balls drop from '+a.height+' m. One gets a '+(a.horizontal||b.horizontal)+' m/s side push. Which lands first?',
        'Side push se landing spot changes. Both start with zero vertical speed and get the same downward acceleration.',
        ['Spring ne only sideways motion change ki. Compare the heights.',
          'Longer path dikh raha hai? Check the vertical speed separately.','']];
    },
    gravity(q,a,b) {
      const name = lane=>lane.title.replace(' gravity','');
      return ['Same '+a.height+' m drop in vacuum. A mein '+name(a)+' gravity, B mein '+name(b)+' gravity. Which timer stops first?',
        'Stronger gravity se downward speed increases faster. Both cover the same vertical distance.',
        ['Higher gravity reading dekho. That ball gains speed faster.',
          'Both start at rest. Stronger pull ka effect compare karo.',
          'Both tubes are empty, but gravity alag hai.']];
    },
    height(q,a,b) {
      return ['In vacuum, drop height '+a.height+' m se '+b.height+' m kar do. What happens to fall time?',
        'Same gravity mein, a ball dropped from rest covers four times the distance in twice the time. Check the timers.',
        ['Gravity same hai, but the second ball has farther to go.','',
          'Speed keeps increasing. Constant speed assume karoge toh time too long aayega.']];
    },
    wind(q,a) {
      const wind = a.planet.wind;
      return ['Wind set to '+Math.abs(wind)+' m/s '+(wind<0?'left':'right')+'. One tube has air, doosri mein vacuum. Both sheets drop '+a.height+' m. Which drifts?',
        'Wind means moving air. Vacuum mein air hi nahi hai, so there’s no sideways drag.',
        ['Air kis lane mein hai? A dial alone can’t push the paper.',
          'Moving air ka push dekho.','Wind needs air. Vacuum mein kya move karega?']];
    },
    canopy(q,a) {
      const air=a.planet.air>0;
      return ['Both Pips carry a '+a.size.toFixed(1)+'× parachute. Sirf one opens at launch. '+(air?'There’s air.':'It’s a vacuum.')+' Who stays up longer?',
        air ? 'Open canopy ka area larger hai. More drag slows the fall.' :
          'Drag needs air. Vacuum mein both have the same mass, launch speed and gravity.',
        air ? ['Open canopy dekho. It catches more air.','Drag se fall speed changes.','First check karo if there’s air.']:
          ['Same mass. Vacuum mein the fabric has no air to push against.','Gravity same hai and drag is zero.','']];
    },
    friction(q,a,b) {
      return ['Same push, same gravity. A ka friction '+a.planet.friction.toFixed(2)+', B ka '+b.planet.friction.toFixed(2)+'. Who slides farther?',
        'Both start at the same speed. Lower friction se speed drops more slowly, so that slide lasts longer.',
        ['Smaller friction value dekho. It means less resistance.',
          'Grippy ground par speed drops faster.','Initial speed same hai. Compare how quickly they slow down.']];
    },
    sound() {
      return ['Each microphone is 2 m from Pip. Dono Pips shout. Which microphone picks up a sound wave?',
        'Sound is a pressure wave. Air ke bina there’s no gas to pass the wave to the microphone.',
        ['Pip se microphone tak kya hai? A sound wave needs a medium.',
          'Which lane has air? Pressure changes usi mein travel karenge.','Pip can vibrate air. Vacuum mein there’s no gas to carry the signal.']];
    },
    water(q,a,b) {
      return ['At standard pressure, A is '+a.planet.temp+' °C and B is '+b.planet.temp+' °C. Which pour se ice banegi?',
        'Check the 0 °C freezing point. Is model mein water freezes immediately at or below that temperature.',
        ['Both temperatures ko 0 °C se compare karo.','Cold cup dekho. Check each reading against the freezing point.','Standard pressure par only one cup reaches freezing.']];
    }
  };
  for (const q of QuizCases.cases) {
    const [prompt,explain,tips]=quiz[q.topic](q,...q.lanes);
    register(q.prompt,prompt);
    register(q.explain,explain);
    q.options.forEach((option,i)=>{
      if (option.id!==q.correct) register(option.tip+' '+q.explain,tips[i]+' '+explain);
    });
  }

  const goals=[
    'Jump karo. Watch your creature land.',
    'Drop a ball below 2 m/s², phir above 15 m/s². Let both land.',
    'Drop a ball at zero gravity. 2 seconds baad bhi 5 m par hai?',
    'Pour liquid water. Ground par ripples dekho.',
    'Shout once in air, phir once in vacuum.',
    'Same planet par friction ≤ 0.20 and ≥ 0.60 try karo. Finish both slides. Get a longer slide with lower friction.',
    'Set legs to 1.6× or bigger. Jump at least 2.5 m high aur land karo.',
    'Same planet par first jump without legs. Add 1.5× legs or bigger. Can you land a higher jump?',
    'Use Launch and land with at least 1 N of peak lift. Show the maths mein lift check karo.',
    'Open your parachute. At least 2 m descend karo at an average speed below 4 m/s, then land.',
    'In air, launch without a tail, phir with a 1.5× or bigger tail. Keep the planet fixed. Cut rotation by over 18%.',
    'Fit eyes that can spot an object 4 m away. Ground par Drop or Pour try karo.',
    'Set air density to at least 1 kg/m³. Make a ball drift 0.4 m left, phir 0.4 m right.',
    'Gravity same rakho. Drop a ball in vacuum and in dense still air. Lower impact speed by 0.4 m/s or more in air.',
    'Change temperature and use Pour. Ice, liquid water aur vapour banao.',
    'Same gravity and parachute size. Use Launch and open the chute in vacuum, phir in air. Cut descent speed by at least 30% in air.',
    'Watch a full day of 6 h or less, phir one of 12 h or more. One test second = one local hour.',
    'Make a ball drift at least 0.4 m. Wind same rakho, remove air and drop again. Keep drift below 0.05 m.',
    'Jump 8 m or farther and land. Spring aur midair push ke bina try karo.',
    'One ground push. Stop hone se pehle slide at least 15 m.',
    'Gravity ≥ 5 m/s² rakho. Launch and land with an open chute. Descend at least 3 m at an average speed below 2.8 m/s.',
    'Use Jupiter-like gravity, at least 24 m/s². Launch karo and land below 6 m/s with a parachute.',
    'Launch and land 10 m or farther sideways. Peak lift kam se kam 1 N honi chahiye.',
    'On one planet, jump 4 m high, finish a 3 m slide and make water ripple. Rules same rakho.'
  ];
  Expeditions.chapters.flatMap(c=>c.missions).forEach((m,i)=>register(m.goal,goals[i]));

  const discoveries=[
    ['Jump karo and land.','Jump gives one push. Flight mein gravity keeps changing vertical speed.'],
    ['Drop something where gravity zero hai.','Zero gravity mein a resting object stays still if no other force acts.'],
    ['Gravity below 2 m/s² par jump try karo.','Same takeoff, weaker gravity. Air time badhta hai.'],
    ['Gravity above 15 m/s² par jump karke land karo.','Stronger gravity se the path curves down sooner.'],
    ['Drop a ball. Bounce dekho.','Impact par some energy transfers to the ground, heat and sound. The ball rebounds slower.'],
    ['Drop a ball without air. Kya change hua?','Vacuum mein gravity is the only force on the falling ball before contact.'],
    ['Ball ki impact speed 4 m/s se below rakho.','Weak gravity or stronger drag se a drop can end gently.'],
    ['Can you reach over 12 m/s at impact? Test karo.','With everything else fixed, stronger gravity se more speed builds over the same drop.'],
    ['Make a drop drift 0.4 m left. Wind try karo.','Air moving left can drag a falling ball left. Air speed check karo.'],
    ['Drop ko 0.4 m right drift karao.','The object and the air around it can move at different speeds. Difference check karo.'],
    ['Push on grippy ground. Stop hone do.','Friction opposes sliding. Greater contact force se available friction can increase.'],
    ['Slide 5 m or more, phir stop.','Lower friction and lower gravity se longer slides are possible.'],
    ['Try the spring launch. Landing dekho.','At launch, the spring gives sideways aur upward speed.'],
    ['Jump karo, then land at least 8 m away.','Jump distance depends on sideways speed aur time in the air.'],
    ['Legs at 1.6× or bigger try karo.','Bigger legs add mass, but takeoff par they give a stronger push.'],
    ['Jump without legs. Kya hota hai?','Even without legs, body mein a small spring gives a push.'],
    ['Flight mein get at least 1 N of lift.','Wings turn the airflow. Is model mein lift acts upward.'],
    ['Vacuum mein fly with wings and land.','Air ke bina wings can’t produce aerodynamic lift, even when large.'],
    ['Try a big tail in dense air. Launch karo.','Air moving past the tail se rotation slows down.'],
    ['Creature ko a nearby object track karne do.','Larger eyes se the creature tracks objects farther away.'],
    ['Midair parachute open karo.','Open canopy ka larger area catches more air.'],
    ['Descend 2 m or more under 3 m/s. Chute use karo.','When drag gets close to weight, speed nearly constant ho sakti hai.'],
    ['Vacuum mein try a shout.','Sound needs matter. Vacuum mein there’s no gas to carry pressure changes.'],
    ['Air mein Shout try karo.','Sound travels through air as a pressure wave. Microphone check karo.'],
    ['Pour at freezing point ya below.','At standard pressure, is model mein water freezes at 0 °C.'],
    ['Pour between freezing aur boiling.','Liquid water flows. Gravity drops ko downward pull karti hai.'],
    ['Pour at boiling point ya above.','At standard pressure, water 100 °C par boils.'],
    ['Make liquid drops hit the ground. Ripples dekho.','A drop hitting a layer of water se small ripples spread out.'],
    ['Watch a full cycle of 6 local hours ya less.','Faster rotation se the Sun returns to the same position sooner.'],
    ['Observe one full day of 24 local hours ya more.','Day length tells you how long it takes for the daylight cycle to repeat. Clock dekho.']
  ];
  Expeditions.discoveries.forEach((entry,i)=>{
    register(entry.clue,discoveries[i][0]);
    register(entry.note,discoveries[i][1]);
  });

  for (const [key,hi] of Object.entries({
    gravity:'Drop a sample. Vacuum tube mein check how far it falls from rest in 0.20 s.',
    air:'Shout karo. Receiver measures the mass of 1 m³ of gas at the 15 °C reference.',
    wind:'Use Push. Check the tracer ka movement in 1 second.',
    friction:'Use Push. Rig par the load is 10 N. Check the sliding force.',
    temp:'Pour water. Probe moves 1 mm per degree, −140 °C se start karo.',
    day:'Start the daylight dial. Timer par two local hours ka rotation measure karo.'
  })) register(Expeditions.tests[key],hi);

  Language.rule(/^Drop tube: fell ([\d.]+) cm in 0\.20 s\. Divide the centimetres by 2 for gravity in m\/s²\.$/,
    'Drop tube · 0.20 s mein $1 cm. Divide cm by 2 for gravity in m/s².');
  Language.rule(/^(Pulse received|No pulse)\. At 15 °C, 1 m³ has a mass of ([\d.]+) g\. Divide by 1,000 for kg\/m³\.$/,
    '$1. At 15 °C, 1 m³ ka mass $2 g hai. Divide by 1,000 for kg/m³.');
  Language.rule(/^Tracer travelled ([\d.]+) m (left|right) in 1 s\. Left speeds are negative\.$/,
    'Tracer moved $1 m $2 in 1 s. Left ke liye negative speed use karo.');
  register('No gas to move the vane. Use 0 m/s in vacuum.','No gas to move the vane. Vacuum mein 0 m/s use karo.');
  Language.rule(/^Under a 10 N load, sliding required ([\d.]+) N\. Divide the force by 10 for the coefficient\.$/,
    '10 N load par sliding force was $1 N. Divide by 10 for the friction coefficient.');
  Language.rule(/^Probe rose ([\d.]+) mm from its −140 °C mark\. Subtract 140 to get °C\.$/,
    'Probe moved $1 mm from −140 °C. Temperature ke liye 140 subtract karo.');
  Language.rule(/^The day dial rotated ([\d.]+)° in (\d+) local hours\. Multiply the hours by 360 and divide by the angle\.$/,
    'Dial turned $1° in $2 local hours. Hours ko 360 se multiply karo, then divide by the angle.');
  Language.rule(/^Recheck (.+)\.$/, 'Check $1 again. Readings dekho.');
})();
