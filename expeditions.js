'use strict';

const Expeditions = (() => {
  const type = (name, check = () => true) => event => event.type === name && check(event);
  const landed = (kind, check = () => true) => type('land',e=>e.kind === kind && check(e));
  const has = (...conditions) => events => conditions.every(condition => events.some(condition));
  const pair = (first,second,match) => events => events.filter(first).some(a => events.filter(second).some(b => match(a,b)));
  const impact = check => type('impact',e=>e.sample==='ball'&&check(e));
  const slide = check => type('slide',check);
  const pour = phase => type('pour',e=>e.phase === phase);
  const heard = value => type('shout',e=>e.heard === value);
  const same = (a,b,fields) => fields.every(key => Math.abs(a.planet[key]-b.planet[key]) < .006);
  const sameWorld = (a,b) => same(a,b,['gravity','air','wind','friction','temp','day']);
  const vacuum = e => e.planet.air === 0;
  const thickAir = e => e.planet.air >= 1;
  const inAir = e => e.planet.air > 0;
  const gentle = e => e.planet.gravity < 2;
  const strong = e => e.planet.gravity > 15;
  const still = e => Math.abs(e.planet.wind) < 1;
  const withChute = e => e.chuteDistance >= 2;
  const withLift = e => e.wingLift >= 1;
  const jump = check => landed('jump',check);
  const launch = check => landed('launch',check);

  const chapters = [
    { title:'First contact', missions:[
      ['First leap','Jump and watch the creature land.',has(jump())],
      ['Two landing times','Drop a ball in low gravity (below 2 m/s²) and high gravity (above 15 m/s²). Let both reach the ground.',has(impact(gentle),impact(strong))],
      ['No down','Release a ball in zero gravity and observe it hanging at 5 m for two seconds.',has(type('float',e=>e.planet.gravity===0 && e.sample==='ball'))],
      ['Ring on the ground','Pour liquid water and watch the ripples when it reaches the ground.',has(type('ripple'))],
      ['Can you hear me?','Shout once with air and once in a vacuum.',has(heard(true),heard(false))],
      ['Grippy ground','Push on the same planet with friction at or below 0.20 and at or above 0.60. Let each slide stop. The low-friction slide must travel farther.',
        pair(slide(e=>e.planet.friction<=.2),slide(e=>e.planet.friction>=.6),(a,b)=>same(a,b,['gravity','air','wind','temp','day']) && a.distance>b.distance)]
    ]},
    { title:'Specimen trials', missions:[
      ['Leg day','Fit legs at least 1.6× and land a jump with a peak of 2.5 m or more.',has(jump(e=>e.shape.legs>=1.6 && e.max>=2.5))],
      ['Run the control','On the same planet, land one jump without legs and one with legs at 1.5× or more. Make the second peak higher.',
        pair(jump(e=>!e.shape.legs),jump(e=>e.shape.legs>=1.5),(a,b)=>sameWorld(a,b)&&b.max>a.max)],
      ['Wing test','Land a spring launch that produced at least 1 N of lift. Use the maths view to see the force during flight.',has(launch(withLift))],
      ['Canopy test','Deploy an attached chute and land after descending at least 2 m under it, averaging below 4 m/s on the way down.',has(launch(e=>withChute(e)&&e.chuteSpeed<4))],
      ['Steady on','Launch in air with and without a tail on the same planet. Fit one at least 1.5× and finish the two flights with less rotation on the tailed flight.',
        pair(launch(e=>!e.shape.tail && thickAir(e)),launch(e=>e.shape.tail>=1.5),(a,b)=>sameWorld(a,b)&&b.rotations<a.rotations*.82)],
      ['Spotter','Fit eyes that can pick up a test object from at least 4 m away. Drop or pour once the creature is on the ground.',has(type('track',e=>e.distance>=4))]
    ]},
    { title:'Atmosphere and weather', missions:[
      ['Two wind directions','In dense air (1 kg/m³ or more on the slider), make a falling ball drift at least 0.4 m both left and right.',
        has(impact(e=>thickAir(e)&&e.drift<=-.4),impact(e=>thickAir(e)&&e.drift>=.4))],
      ['Air brake','Drop a ball at the same gravity in vacuum and in dense, still air. Make the impact speed at least 0.4 m/s lower in air.',
        pair(impact(vacuum),impact(e=>thickAir(e)&&still(e)),(a,b)=>same(a,b,['gravity'])&&a.speed-b.speed>=.4)],
      ['Three phases','Pour samples that become ice, liquid water and vapour.',has(pour('ice'),pour('liquid'),pour('vapour'))],
      ['Canopy in vacuum','Keep the same gravity and chute size. Land with the chute open in vacuum and in air. Make the fall at least 30% slower in air.',
        pair(launch(e=>vacuum(e)&&withChute(e)),launch(e=>inAir(e)&&withChute(e)),(a,b)=>same(a,b,['gravity'])&&a.shape.chute===b.shape.chute&&b.chuteSpeed<a.chuteSpeed*.7)],
      ['A short day','Watch one full daylight cycle at 6 h or shorter, then one at 12 h or longer. Each cycle takes as many test seconds as local hours.',
        has(type('dayCycle',e=>e.planet.day<=6),type('dayCycle',e=>e.planet.day>=12))],
      ['Against the wind','Find settings where a falling ball drifts at least 0.4 m. Keep the wind setting and remove the air. Drop it again and get less than 0.05 m of drift.',
        pair(impact(e=>Math.abs(e.drift)>=.4),impact(e=>vacuum(e)&&Math.abs(e.drift)<.05),(a,b)=>same(a,b,['wind','gravity']))]
    ]},
    { title:'Frontier engineering', missions:[
      ['Across the trench','Land a jump travelling at least 8 m horizontally without the spring or a midair push.',has(jump(e=>e.distance>=8 && !e.assisted))],
      ['Long runner','Push once on the ground. Coast at least 15 m before coming to a stop.',has(slide(e=>e.fromRest&&e.distance>=15))],
      ['Soft touchdown','While gravity is at least 5 m/s², land a spring flight with an open chute, a chute descent of at least 3 m, and an average fall speed below 2.8 m/s.',
        has(launch(e=>e.planet.gravity>=5 && e.chuteDistance>=3 && e.chuteSpeed<2.8))],
      ['Heavy world','Use Jupiter-like gravity (24 m/s² or higher). A chute-assisted spring launch needs to land below 6 m/s.',has(launch(e=>e.planet.gravity>=24 && withChute(e) && e.speed<6))],
      ['Glide path','Land a spring flight with at least 10 m of horizontal travel and at least 1 N of lift.',has(launch(e=>e.distance>=10&&withLift(e)))],
      ['One world, three trials','Without changing the laws: make a jump of 4 m or more, stop after a slide of 3 m or more, and make liquid ripples.',
        events => events.filter(jump(e=>e.distance>=4)).some(a =>
          events.some(b=>slide(e=>e.distance>=3)(b)&&sameWorld(a,b)) &&
          events.some(b=>type('ripple')(b)&&sameWorld(a,b)))]
    ]}
  ].map((chapter,c)=>({...chapter,missions:chapter.missions.map(([name,goal,check],m)=>({id:(c+1)+'-'+(m+1),name,goal,check}))}));

  const discoveries = [
    ['Airborne','Fall back to the ground after a jump.','A jump is an impulse. Gravity changes its vertical speed throughout the flight.',jump()],
    ['Suspended','Release something where there is no down.','At zero gravity a released object keeps its vertical velocity, even when the starting value is zero.',type('float',e=>e.planet.gravity===0 && e.sample==='ball')],
    ['Low-gravity arc','Try a jump where gravity is below 2 m/s².','Weaker gravity gives the same takeoff more time in the air.',jump(gentle)],
    ['High-gravity landing','Land a jump above 15 m/s².','Stronger gravity bends the trajectory down sooner.',jump(strong)],
    ['Test-ball bounce','Let a dropped ball strike the ground.','It rebounds with less speed because the collision transfers some of its energy.',impact(()=>true)],
    ['Fall in vacuum','Drop a ball where there is no air.','In vacuum only gravity acts on a falling ball before impact.',impact(vacuum)],
    ['Slow impact','Aim for a falling ball’s impact below 4 m/s.','Weak gravity or strong drag can reduce impact speed.',impact(e=>e.speed<4)],
    ['Fast impact','Aim for a falling ball’s impact above 12 m/s.','A ball gains more speed over the same fall distance in stronger gravity, other things equal.',impact(e=>e.speed>12)],
    ['Westbound','Make a drop drift at least 0.4 m left.','Drag from an east-to-west wind can accelerate the ball sideways.',impact(e=>e.drift<-.4)],
    ['Eastbound','Make a drop drift at least 0.4 m right.','An object and the surrounding air can have different speeds.',impact(e=>e.drift>.4)],
    ['Stopped by friction','Let a push run its course on a grippy surface.','Friction opposes sliding. Its maximum depends on how hard the creature presses into the ground.',slide(e=>e.planet.friction>=.6&&e.distance>.1)],
    ['Coasting','Stop after a slide of at least 5 m.','Small friction and weak gravity can stretch a slide.',slide(e=>e.distance>=5)],
    ['Spring arc','Let a spring launch land.','The spring supplies initial horizontal and upward speed.',launch()],
    ['Long arc','Land a jump at least 8 m away.','Range depends on horizontal speed and time aloft.',jump(e=>e.distance>=8)],
    ['Bigger impulse','Jump with legs at least 1.6× in size.','Larger legs deliver more takeoff impulse and carry more mass.',type('jump',e=>e.shape.legs>=1.6)],
    ['Small hop','Jump with no legs attached.','The model includes a small body spring even when there are no legs.',type('jump',e=>!e.shape.legs)],
    ['Glider','Generate at least 1 N of lift during a flight.','A wing redirects moving air and experiences an upward force in this model.',type('land',withLift)],
    ['Wings in vacuum','Land with wings attached on a vacuum world.','There is no aerodynamic lift without air, even with large wings.',type('land',e=>e.shape.wings>0&&vacuum(e))],
    ['Tail stabilizer','Use a large tail on a launch in dense air.','Moving air exerts a stabilizing effect on the tail during the launch.',launch(e=>thickAir(e)&&e.shape.tail>=1.5)],
    ['Eyes on target','Let the creature track a nearby test object.','Eyes change which nearby objects the creature can follow.',type('track')],
    ['Canopy out','Open the parachute during a flight.','A deployed canopy increases the area pushing against the air.',type('chute',e=>e.open&&e.airborne)],
    ['Terminal approach','Descend at least 2 m below 3 m/s with a chute.','Drag can approach the strength of weight, so falling speed levels off.',type('land',e=>withChute(e)&&e.chuteSpeed<3)],
    ['Silent airless field','Try to send a sound across a vacuum.','A sound wave needs material to transmit pressure changes.',heard(false)],
    ['Pressure wave','Send a shout through air.','Sound is a pressure disturbance that travels through the gas.',heard(true)],
    ['Ice from the cup','Pour when the sample is at or below freezing.','The standard-pressure water model freezes at 0 °C.',pour('ice')],
    ['The wet phase','Pour between freezing and boiling.','Liquid water flows while gravity pulls the drops downward.',pour('liquid')],
    ['Water vapour','Pour at the boiling point or above.','At standard pressure, water boils at 100 °C.',pour('vapour')],
    ['Across the puddle','Wait for liquid water to reach the ground.','A drop hitting a liquid film can launch ripples along the surface.',type('ripple')],
    ['Short sol','Watch a full day of 6 local hours or less.','Shortening the rotation period makes the Sun return to the same position sooner.',type('dayCycle',e=>e.planet.day<=6)],
    ['Long sol','Watch a full day of at least 24 local hours.','Day length is the time it takes for the daylight cycle to repeat.',type('dayCycle',e=>e.planet.day>=24)]
  ].map(([name,clue,note,check],i)=>({id:String(i+1),name,clue,note,check}));

  const mysteries = [
    ['A','Survey Station',[1.62,0,0,.58,-20,36]],
    ['B','Signal Tower',[9.81,1.225,0,.48,15,24]],
    ['C','Distant Marker',[3.71,.6,-8,.22,-60,10]],
    ['D','Relay Point',[0,1.5,5,.35,20,6]],
    ['E','Far Beacon',[7,2,3,.7,110,12]],
    ['F','Grid Junction',[24.79,.25,-3,.82,-110,8]],
    ['G','Field Station',[5,1.75,10,.13,-25,30]],
    ['H','Outer Meridian',[13.5,0,0,.06,65,18]]
  ].map(([id,name,values])=>({id,name,planet:Object.fromEntries(Physics.laws.map((law,i)=>[law.id,values[i]]))}));

  const offsets = {gravity:2.5,air:.25,wind:3,friction:.15,temp:15,day:4};
  function choices(law,actual,seed) {
    const offset = offsets[law.id];
    const valid = [actual];
    for (const n of [-1,1,-2,2,-3,3]) {
      const candidate = Number((actual + n*offset).toFixed(law.decimals));
      if (candidate >= law.min && candidate <= law.max && valid.length < 4) valid.push(candidate);
    }
    let shuffle = [...seed+law.id].reduce((hash,char)=>(hash*31+char.charCodeAt(0))>>>0,109);
    for (let i=valid.length-1;i>0;i--) {
      shuffle = (Math.imul(shuffle,1664525)+1013904223)>>>0;
      const j = shuffle%(i+1);
      [valid[i],valid[j]] = [valid[j],valid[i]];
    }
    return valid;
  }

  const tests = {
    gravity: 'Drop a sample. A separate vacuum tube records the fall from rest over 0.20 s.',
    air: 'Shout. The receiver samples 1 m³ of gas corrected to the 15 °C reference.',
    wind: 'Push. Read the distance traced by a light vane in a 1 s calibration.',
    friction: 'Push. The grip rig tests a sample under a standard 10 N load.',
    temp: 'Pour. Read the water cup probe, calibrated at 1 mm per degree above −140 °C.',
    day: 'Start the daylight dial. It times a two-hour advance of the local clock.'
  };
  function measurements(action, p) {
    if (action === 'drop') return {gravity:'Drop tube: fell ' + (p.gravity * 2).toFixed(2) +
      ' cm in 0.20 s. Divide the centimetres by 2 for gravity in m/s².'};
    if (action === 'shout') return {air:(p.air ? 'Pulse received. ' : 'No pulse. ') + 'At 15 °C, 1 m³ has a mass of ' +
      (p.air * 1000).toFixed(0) + ' g. Divide by 1,000 for kg/m³.'};
    if (action === 'push') return {
      wind:p.air ? 'Tracer travelled ' + Math.abs(p.wind).toFixed(1) + ' m ' +
        (p.wind < 0 ? 'left' : 'right') + ' in 1 s. Left speeds are negative.' : 'No gas to move the vane. Use 0 m/s in vacuum.',
      friction:'Under a 10 N load, sliding required ' + (p.friction*10).toFixed(2) + ' N. Divide the force by 10 for the coefficient.'
    };
    if (action === 'pour') return {temp:'Probe rose ' + (p.temp+140) + ' mm from its −140 °C mark. Subtract 140 to get °C.'};
    return {};
  }
  function dayReading(turn, hours) {
    return 'The day dial rotated ' + turn.toFixed(2) + '° in ' + hours +
      ' local hours. Multiply the hours by 360 and divide by the angle.';
  }
  function shareCode(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }
  function decodeShare(code) {
    if (code.length > 2200 || !/^[\w-]+$/.test(code)) return null;
    try {
      const bytes = Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),char=>char.charCodeAt(0));
      const data = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      if (data.v !== 1 || !data.planet || Physics.laws.some(law=>typeof data.planet[law.id] !== 'number' || !Number.isFinite(data.planet[law.id]))) return null;
      const planet = Physics.normalizeLaws(data.planet);
      if (!planet.air) planet.wind = 0;
      return {id:'shared-'+code,name:String(data.name || 'Shared world').slice(0,32),message:String(data.message || '').slice(0,180),planet,shared:true};
    } catch { return null; }
  }
  return {chapters, discoveries, mysteries, choices, tests, measurements, dayReading, shareCode, decodeShare};
})();
