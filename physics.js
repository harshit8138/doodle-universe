'use strict';

const Physics = (() => {
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const laws = [
    { id: 'gravity', name: 'Gravity', unit: 'm/s²', min: 0, max: 25, step: .01, decimals: 2 },
    { id: 'air', name: 'Air density¹', unit: 'kg/m³', min: 0, max: 2.5, step: .005, decimals: 3 },
    { id: 'wind', name: 'Wind', unit: 'm/s', min: -12, max: 12, step: .5, decimals: 1 },
    { id: 'friction', name: 'Ground friction', unit: '', min: 0, max: 1, step: .01, decimals: 2 },
    { id: 'temp', name: 'Temperature', unit: '°C', min: -140, max: 120, step: 1, decimals: 0 },
    { id: 'day', name: 'Day length', unit: 'h', min: 2, max: 48, step: .5, decimals: 1 }
  ];
  const planets = {
    Earth: { gravity: 9.81, air: 1.225, wind: 0, friction: .48, temp: 15, day: 24, look: 'Earth' },
    Moon: { gravity: 1.62, air: 0, wind: 0, friction: .58, temp: -20, day: 36, look: 'Moon' },
    Mars: { gravity: 3.71, air: .015, wind: 2, friction: .36, temp: -60, day: 24.5, look: 'Mars' },
    Jupiter: { gravity: 24.79, air: .16, wind: 9, friction: .24, temp: -110, day: 10, look: 'Jupiter' }
  };
  const parts = {
    legs: { name: 'Legs', x: .48, y: .72, effect: 'Larger legs give a stronger push on takeoff and add mass.' },
    wings: { name: 'Wings', x: .36, y: .48, effect: 'Larger wings generate more lift as air moves past them.' },
    eyes: { name: 'Eyes', x: .65, y: .47, effect: 'Larger eyes track dropped balls and water from farther away.' },
    tail: { name: 'Tail', x: .34, y: .59, effect: 'A larger tail steadies the creature’s rotation in moving air.' },
    chute: { name: 'Chute', x: .49, y: .26, effect: 'Deploy it in the field. More canopy area slows a fall in air.' }
  };
  const inks = [
    { name: 'Carbon', color: '#302922' }, { name: 'Rust', color: '#a5452e' },
    { name: 'Ochre', color: '#bf881d' }, { name: 'Moss', color: '#526843' },
    { name: 'Lake', color: '#375e69' }
  ];
  const starter = () => ({
    name: 'Pip', starter: true, strokes: [],
    parts: Object.fromEntries(['legs', 'wings', 'eyes', 'tail'].map(id => [id, { x: parts[id].x, y: parts[id].y, size: 1 }]))
  });
  function normalizeLaws(source) {
    return Object.fromEntries(laws.map(law => {
      const value = Number(source[law.id]);
      return [law.id, Number.isFinite(value) ? Number(clamp(value, law.min, law.max).toFixed(law.decimals)) : planets.Earth[law.id]];
    }));
  }
  function format(law, value) {
    return value.toFixed(law.decimals) + (law.unit ? ' ' + law.unit : '');
  }
  function density(planet) { return planet.air * 288.15 / (planet.temp + 273.15); }
  function waterPhase(temp) { return temp <= 0 ? 'ice' : temp >= 100 ? 'vapour' : 'liquid'; }
  function soundSpeed(temp) { return 331.3 * Math.sqrt((temp + 273.15) / 273.15); }
  // Effective drag area divided by mass, in m²/kg.
  const dropDrag = {ball:.05,paper:1.15,recorder:.08};
  function geometry(creature) {
    const length = creature.strokes.reduce((total, stroke) => total + stroke.points.reduce((sum, point, i, points) =>
      i ? sum + Math.hypot(point[0] - points[i-1][0], point[1] - points[i-1][1]) : sum, 0), 0);
    const size = id => creature.parts[id]?.size || 0;
    const legs = size('legs'), wings = size('wings'), eyes = size('eyes');
    const tail = size('tail'), chute = size('chute');
    return {
      mass: 1.35 + (creature.starter ? .5 : Math.min(length * .22, 1.4)) + legs*.35 + wings*.16 + eyes*.07 + tail*.12 + chute*.13,
      legs, wings, eyes, tail, chute
    };
  }

  class World {
    constructor(planet, creature, emit = () => {}) {
      this.planet = planet;
      this.creature = creature;
      this.emit = emit;
      this.shape = geometry(creature);
      this.reset();
    }
    reset() {
      this.time = 0;
      this.moveTime = 0;
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
      this.tilt = 0; this.spin = 0; this.lift = 0; this.drag = 0; this.ax = 0; this.ay = 0;
      this.down = true; this.chuteOpen = false; this.look = null;
      this.objects = []; this.effects = []; this.trail = []; this.cast = null;
      this.dayCheck = { length: this.planet.day, next: this.time + this.planet.day };
      this.squash = 0; this.nudge = 0;
    }
    setCreature(creature) {
      this.creature = creature;
      this.shape = geometry(creature);
      if (!this.shape.chute) this.chuteOpen = false;
    }
    report(type, extra = {}) {
      this.emit({ type, planet: { ...this.planet }, shape: { ...this.shape }, ...extra });
    }
    action(tool, sample = 'ball') {
      const p = this.planet;
      const {mass, legs, chute} = this.shape;
      switch (tool) {
        case 'jump':
          if (!this.down) return 'Land before jumping again.';
          this.vy = (4.8 + 5.6 * legs) / mass;
          this.vx += 6.5 / mass;
          this.startFlight('jump');
          return 'Takeoff from the surface.';
        case 'launch':
          this.y = 5; this.vx = 14 / mass; this.vy = 6 / mass; this.spin = 2.8;
          this.trail = [];
          this.startFlight('launch');
          return 'Released from the spring platform at 5 m.';
        case 'push': {
          const fromRest = Math.abs(this.vx) < .03;
          this.vx += 13 / mass;
          this.nudge = .24;
          this.spin += .8;
          if (this.down) this.cast = { kind: 'slide', x: this.x, start: this.moveTime, max: 0, fromRest };
          else if (this.cast) this.cast.assisted = true;
          this.report('push', { grounded: this.down });
          return this.down ? 'Horizontal push along the surface.' : 'Horizontal push in midair.';
        }
        case 'drop': {
          const kind = this.dropSample(sample,5).kind;
          return kind === 'paper' ? 'Released a paper square at 5 m.' : 'Released a test ball at 5 m.';
        }
        case 'chute':
          if (!chute) return 'Attach a parachute in Creature Lab first.';
          this.chuteOpen = !this.chuteOpen;
          this.report('chute', { open: this.chuteOpen, airborne: !this.down });
          return this.chuteOpen ? 'Canopy deployed.' : 'Canopy stowed.';
        case 'shout': {
          if (this.effects.length >= 65) this.effects.shift();
          if (p.air > 0) this.effects.push({kind: 'sound', x: this.x, y: this.y + .75, age: 0, lifespan: 1});
          else this.effects.push({kind: 'silent', x: this.x, y: this.y + .8, age: 0, lifespan: .55});
          const transit = p.air > 0 ? 2 / soundSpeed(p.temp) : null;
          this.report('shout', { heard: p.air > 0, transit });
          return transit ? 'Sound crossed 2 m in ' + (transit * 1000).toFixed(1) + ' ms. The visible ripple is slowed.' :
            'The listening post detected no sound in vacuum.';
        }
        case 'pour': {
          const phase = waterPhase(p.temp);
          for (let i = 0; i < 11; i++) {
            this.addObject({kind: 'water', phase, x: this.x + 1.35 + i*.04, y: this.y + 1.3 + i*.04, vx: (i-5)*.24 + .55,
              vy: phase === 'vapour' ? .6 + (i % 3)*.25 : -.5 - (i % 3)*.15, age: i*.01});
          }
          this.report('pour', {phase});
          return phase === 'ice' ? 'The sample formed ice crystals.' : phase === 'vapour' ? 'The sample became water vapour.' : 'The sample stayed liquid.';
        }
        default: return '';
      }
    }
    dropSample(sample, height, horizontalSpeed = 0, options = {}) {
      const kind = Object.hasOwn(dropDrag,sample) ? sample : 'ball';
      const x = options.x ?? this.x+1.9;
      const canopy = kind==='recorder' && options.canopy===true;
      const object = {kind,x,y:height,vx:horizontalSpeed,vy:0,age:0,startX:x,startY:height,hits:0,trail:[],canopy};
      this.addObject(object);
      this.report('drop',{sample:kind});
      return object;
    }
    addObject(object) {
      if (this.objects.length >= 65) this.objects.shift();
      this.objects.push(object);
    }
    startFlight(kind) {
      this.down = false;
      this.cast = { kind, x: this.x, start: this.moveTime, max: this.y, chuteDistance: 0, chuteTime: 0,
        wingLift: 0, fastestDescent: 0, peakTime: this.moveTime, rotations: 0 };
      this.squash = kind === 'jump' ? -.2 : 0;
      this.report(kind);
    }
    update(dt) {
      const p = this.planet;
      const s = this.shape;
      const rho = density(p);
      this.time += dt;
      this.moveTime += dt;
      if (this.dayCheck.length !== p.day) this.dayCheck = {length:p.day,next:this.time+p.day};
      if (this.time >= this.dayCheck.next) {
        this.dayCheck.next += p.day;
        this.report('dayCycle');
      }
      const relativeX = this.vx - p.wind;
      const speed = Math.hypot(relativeX, this.vy);
      const area = .12 + .10*s.wings**2 + (this.chuteOpen ? 1.65*s.chute**2 : 0);
      const dragFactor = .5*rho*area*speed;
      const dragX = -dragFactor*relativeX;
      const dragY = -dragFactor*this.vy;
      this.drag = Math.hypot(dragX, dragY);
      this.lift = .5*rho*.25*s.wings**2*relativeX**2;
      this.ax = dragX/s.mass;
      const initialVx = this.vx;
      const normal = Math.max(0, s.mass*p.gravity - this.lift);
      if (this.down) {
        const friction = p.friction*normal/s.mass;
        if (Math.abs(this.vx) < .03 && Math.abs(this.ax) <= friction) {
          this.vx = 0;
        } else {
          const drift = this.vx + this.ax*dt;
          this.vx = Math.sign(drift) * Math.max(0, Math.abs(drift)-friction*dt);
        }
      } else {
        this.vx += this.ax*dt;
      }
      this.ax = (this.vx-initialVx)/dt;
      this.x += this.vx*dt;
      this.ay = (this.lift+dragY)/s.mass - p.gravity;
      if (this.down && this.ay > .1) {
        this.down = false;
        if (this.cast?.kind === 'slide') this.cast = null;
      }
      if (!this.down) {
        const oldY = this.y;
        this.vy += this.ay*dt;
        this.y += this.vy*dt;
        this.spin *= Math.exp(-rho * (.14 + s.tail**2 * 1.6 + (this.chuteOpen ? .9 : 0))*dt);
        this.tilt += this.spin*dt;
        if (this.cast && this.cast.kind !== 'slide') {
          const f = this.cast;
          if (this.y > f.max) { f.max = this.y; f.peakTime = this.moveTime; }
          f.wingLift = Math.max(f.wingLift, this.lift);
          f.fastestDescent = Math.max(f.fastestDescent, -this.vy);
          f.rotations += Math.abs(this.spin*dt);
          if (this.chuteOpen && this.vy < 0) {
            f.chuteDistance += Math.max(0, oldY-Math.max(0, this.y));
            f.chuteTime += this.y < 0 && oldY > 0 ? oldY / -this.vy : dt;
          }
        }
        if (this.y <= 0 && this.vy <= 0) this.land();
      } else {
        this.vy = 0;
        this.ay = 0;
        if (this.vx === 0) this.ax = 0;
        this.tilt *= Math.exp(-15*dt);
        this.spin *= Math.exp(-13*dt);
      }
      if (this.cast?.kind === 'slide') {
        const slide = this.cast;
        slide.max = Math.max(slide.max, Math.abs(this.x-slide.x));
        if (this.moveTime-slide.start > .15 && Math.abs(this.vx) < .03) {
          this.report('slide', {distance: slide.max, duration: this.moveTime-slide.start, fromRest: slide.fromRest});
          this.cast = null;
        }
      }
      this.squash *= Math.exp(-16*dt);
      this.nudge = Math.max(0, this.nudge-dt);
      this.effects = this.effects.filter(e => (e.age += dt) < e.lifespan);
      if (!this.down && (this.trail.length === 0 || this.moveTime-this.trail.at(-1).t > .09)) {
        this.trail.push({x: this.x, y: this.y, t: this.moveTime});
      }
      this.trail = this.trail.filter(point => this.moveTime-point.t < 4).slice(-36);
      this.updateObjects(dt, rho);
      this.detectTarget();
    }
    land() {
      const speed = Math.abs(this.vy);
      const f = this.cast;
      this.down = true; this.y = 0; this.vy = 0; this.squash = Math.min(.32, speed * .042);
      if (speed > .5) this.effects.push({kind: 'dust', x: this.x, y: 0, age: 0, lifespan: .55});
      if (f && f.kind !== 'slide') {
        this.report('land', { ...f, speed, distance: Math.abs(this.x-f.x), duration: this.moveTime-f.start,
          descent: this.moveTime-f.peakTime, chuteSpeed: f.chuteTime ? f.chuteDistance/f.chuteTime : null });
        this.cast = null;
      }
    }
    updateObjects(dt, rho) {
      for (const o of this.objects) {
        o.age += dt;
        if (o.rest) continue;
        const oldX = o.x, oldY = o.y, oldVy = o.vy;
        const relativeX = o.vx-this.planet.wind;
        const areaPerMass = o.canopy ? 1.65 : dropDrag[o.kind] ?? (o.phase === 'vapour' ? .9 : .18);
        const factor = .5*rho*Math.hypot(relativeX,o.vy)*areaPerMass;
        o.vx -= factor*relativeX*dt;
        const gravity = o.phase === 'vapour' ? this.planet.gravity*.05 : this.planet.gravity;
        o.vy -= (gravity + factor*o.vy)*dt;
        o.x += o.vx*dt;
        o.y += o.vy*dt;
        if (o.kind !== 'water' && !o.floated && !o.hits && o.age >= 2 && Math.abs(o.y-o.startY)<.02) {
          o.floated = true;
          this.report('float',{sample:o.kind});
        }
        if (o.y <= 0 && o.vy <= 0) this.objectGround(o,dt,oldX,oldY,oldVy);
        if (o.trail && (o.trail.length === 0 || o.age-o.trail.at(-1).t > .11)) o.trail.push({x:o.x,y:o.y,t:o.age});
      }
      this.objects = this.objects.filter(o => o.age < (o.kind !== 'water' ? 28 : o.phase === 'vapour' ? 2.4 : 5)).slice(-65);
    }
    objectGround(o,dt,oldX,oldY,oldVy) {
      const fraction = oldY > 0 ? clamp(oldY/(oldY-o.y),0,1) : 0;
      o.x = oldX + (o.x-oldX)*fraction;
      o.y = 0;
      if (o.kind !== 'water') {
        if (o.hits++ === 0) {
          const speed = -(oldVy + (o.vy-oldVy)*fraction);
          this.report('impact', { sample:o.kind, speed, duration: o.age-dt*(1-fraction), drift: o.x-o.startX });
          if (o.kind === 'ball') this.effects.push({kind:'dust',x:o.x,y:0,age:0,lifespan:.38});
        }
        o.vy *= -.44;
        o.vx *= .64;
        o.rest = o.kind !== 'ball' || o.vy < .4;
      } else {
        o.rest = true;
        if (o.phase === 'liquid') {
          this.effects.push({kind:'ripple',x:o.x,y:0,age:0,lifespan:.6});
          if (!o.reported) { this.report('ripple'); o.reported = true; }
        }
      }
    }
    detectTarget() {
      const eyes = this.shape.eyes;
      if (!eyes) { this.look = null; return; }
      let nearest = Infinity;
      let found = null;
      for (const o of this.objects) {
        const distance = Math.hypot(o.x-this.x, o.y-this.y-.65);
        if (distance < 3.6*eyes && distance < nearest) { found = o; nearest = distance; }
      }
      if (found && !this.look) this.report('track', {distance: nearest});
      this.look = found;
    }
    get hour() { return this.planet.day * .34 + this.time; }
    get solarElevation() { return Math.sin((this.hour/this.planet.day-.18) * 2*Math.PI); }
    get light() { return clamp(this.solarElevation*1.3+.06,0,1); }
  }

  return {clamp, laws, planets, parts, inks, starter, normalizeLaws, format, density, waterPhase, soundSpeed, geometry, World};
})();
