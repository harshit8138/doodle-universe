'use strict';

const ReelExperiments = (() => {
  const tau = 2 * Math.PI;
  const radians = degrees => degrees * Math.PI / 180;
  const fixed = (n, digits = 2) => Number(n).toFixed(digits);
  const physics = 'https://openstax.org/books/university-physics-volume-1/pages/';
  const optics = 'https://openstax.org/books/university-physics-volume-3/pages/';
  const slider = (label, min, max, step, unit = '') => ({label, min, max, step, unit});
  const choices = (label, options) => ({label, options, min: 0, max: options.length - 1, step: 1});
  const format = (control, value) => control.options?.[value] ??
    value + (control.unit && control.unit !== '°' ? ' ' + control.unit : control.unit);
  const tapes = [
    {
      id: 'mirror', category: 'Light', title: 'The mirror courier', lead: 'One mirror. A beam coming back from the wrong direction.',
      mission: 'Send the reflected ray to the +30° mark.', controls: [slider('Incoming direction', -30, 30, 1, '°'), slider('Mirror tilt', -25, 25, 1, '°')], start: [0, 0],
      read: ([beam, tilt]) => ({angle: 2 * tilt - beam}),
      measure: r => [r.angle + '° reflected from the leftward axis'],
      hit: r => Math.abs(r.angle - 30) <= 2,
      hint: 'Keep the incoming ray fixed. Give the mirror 5° of tilt and read how far the return ray moves.|Incoming ray fixed rakho. Mirror ko 5° tilt karke dekho return ray kitna move karti hai.',
      explain: 'Angles measured from the mirror’s perpendicular line are equal on each side. Turning that line shifts both sides, so a 5° mirror turn turns a fixed ray by 10°.',
      limits: 'The mirror is flat and ideal, and the rays all meet at its centre.',
      next: 'Tilt the mirror 10°. Can you move the emitter to bring the reflected angle back to zero?',
      source: [optics + '1-2-the-law-of-reflection', 'OpenStax · The law of reflection']
    },
    {
      id: 'fiber', category: 'Light', title: 'Light that takes the corner', lead: 'The beam looks stuck inside glass. Find out what holds it there.',
      mission: 'Trap the beam at an incoming angle of 45°.', controls: [slider('Angle from the normal', 20, 85, 1, '°'), slider('Outside refractive index', 1, 1.45, .01)], start: [45, 1.33],
      read: ([angle, outside]) => {
        const critical = Math.asin(outside / 1.5) * 180 / Math.PI;
        const trapped = angle > critical;
        return {angle, critical, trapped, exit: trapped ? null : Math.asin(Math.min(1, 1.5 * Math.sin(radians(angle)) / outside))};
      },
      measure: r => [r.trapped ? 'All light reflects back' : 'Some light can leave', fixed(r.critical, 1) + '° critical angle'],
      hit: r => r.trapped && r.angle === 45,
      hint: 'Lower the outside index and leave the angle alone. Watch the critical angle.|Outside index ghatao. Incoming angle same rakho aur critical angle dekho.',
      explain: 'From higher to lower index, a ray bends away from the normal. Past the critical angle there is no transmitted ray. That is how optical fibres guide light around gentle bends.',
      limits: 'This is one flat glass boundary. Before total internal reflection, the drawing shows the transmitted ray without the smaller reflected part.',
      next: 'At index 1.33, record the last whole degree that leaks and the first that traps the ray.',
      source: [optics + '1-4-total-internal-reflection', 'OpenStax · Total internal reflection']
    },
    {
      id: 'filters', category: 'Light', title: 'The third filter', lead: 'Two crossed filters leave the screen dark. Can adding another make it brighter?',
      mission: 'Recover at least 24% of the light that left the first filter.', controls: [choices('Middle filter', ['Out', 'In']), slider('Middle axis', 0, 90, 1, '°')], start: [0, 45],
      read: ([inserted, angle]) => {
        const mid = inserted ? Math.cos(radians(angle)) ** 2 : 1;
        return {inserted, angle, mid, light: inserted ? mid * Math.sin(radians(angle)) ** 2 * 100 : 0};
      },
      measure: r => [fixed(r.light, 1) + '% hits the screen'],
      hit: r => r.light >= 24,
      hint: 'Start with the middle filter out. Its handle is already halfway between the other two axes.|Pehle middle filter bahar rakho. Uska angle already dono ke beech mein hai.',
      explain: 'A polarizer passes the component along its axis. With a middle filter, the surviving light is aligned partway towards the last axis. Two partial losses let more through than one 90° crossing.',
      limits: 'Ideal filters. Brightness is relative to the light after the first filter.',
      next: 'With the middle filter in, compare 30° and 60°. Why are those readings equal?',
      source: [optics + '1-7-polarization', 'OpenStax · Polarization and the three-filter photo']
    },
    {
      id: 'shadows', category: 'Light', title: 'The shadow that turns blue', lead: 'A black cutout leaves a colourful fingerprint on a white wall.',
      mission: 'Make the left shadow blue while the open wall is magenta.', controls: [choices('Red lamp', ['Off', 'On']), choices('Green lamp', ['Off', 'On']), choices('Blue lamp', ['Off', 'On'])], start: [1, 1, 1],
      read: ([red, green, blue]) => ({lamps: [red, green, blue], patches: [[0, green, blue], [red, 0, blue], [red, green, 0]]}),
      measure: r => {
        const name = c => ['black', 'blue', 'green', 'cyan', 'red', 'magenta', 'yellow', 'white'][4 * c[0] + 2 * c[1] + c[2]];
        return ['Open wall: ' + name(r.lamps), 'Left shadow: ' + name(r.patches[0])];
      },
      hit: r => r.lamps.join('') === '101',
      hint: 'The cutout blocks red at the left patch. Switch off one other lamp and watch what is left.|Left patch mein red block hai. Ek aur lamp band karke dekho kya bachta hai.',
      explain: 'Light adds on a white screen. A shadow can block one lamp while the others still reach it. Magenta is red light plus blue light.',
      limits: 'The patches do not overlap. Equal lamp strengths and ideal display colours are assumed. The colour names give the same evidence as the drawing.',
      next: 'With all lamps on again, predict which lamp is blocked at each of the other two patches.',
      source: ['https://www.exploratorium.edu/snacks/colored-shadows', 'Exploratorium · Colored Shadows']
    },
    {
      id: 'lift', category: 'Motion', title: 'The lift with no weight', lead: 'Pip steps on a scale. The same creature is suddenly nearly weightless.',
      mission: 'Get the scale below 6 N with Pip still at 60 kg or more.', controls: [slider('Pip’s mass', 40, 80, 5, 'kg'), slider('Lift acceleration', -9.8, 9.8, .1, 'm/s²')], start: [60, 0],
      read: ([mass, acceleration]) => ({mass, acceleration, weight: mass * (9.8 + acceleration)}),
      measure: r => [fixed(r.weight, 1) + ' N scale reading', fixed(r.mass * 9.8, 0) + ' N gravity'],
      hit: r => r.mass >= 60 && r.weight < 6,
      hint: 'A scale measures how hard its floor pushes back. What if the floor falls with you?|Scale floor ka push measure karta hai. Agar floor bhi tumhare saath gire toh?',
      explain: 'The scale reads the upward contact force. When Pip and the floor accelerate downward at nearly the same rate as free fall, the scale hardly has to push.',
      limits: 'The acceleration is a single moment, with upward positive. The model stops at free fall and keeps gravity constant.',
      next: 'Can the scale show exactly twice Pip’s ordinary reading without changing mass?',
      source: [physics + '5-6-common-forces', 'OpenStax · Normal force and apparent weight']
    },
    {
      id: 'clocks', category: 'Motion', title: 'The clock that ignores its weight', lead: 'A heavy bob and a light bob keep time. Swap parts to make one clock lose the race.',
      mission: 'Make the adjustable clock take three times as long as the 25 cm clock.', controls: [slider('Adjustable length', .25, 2.25, .05, 'm'), slider('Adjustable bob mass', .1, 1, .1, 'kg')], start: [1, .3],
      read: ([length, mass]) => ({length, mass, period: tau * Math.sqrt(length / 9.8), reference: tau * Math.sqrt(.25 / 9.8), ratio: Math.sqrt(length / .25)}),
      measure: r => [fixed(r.period) + ' s per swing', fixed(r.ratio) + '× the reference period'],
      hit: r => Math.abs(r.ratio - 3) < .035,
      hint: 'Try twice the length, then check if it really doubles the time. Raising the mass is a different test.|Length double karke time dekho. Mass badalna ek alag test hai.',
      explain: 'A heavier bob feels more pull, but is harder to accelerate by the same factor. For a small swing the period grows with the square root of length.',
      limits: 'Both bobs are point masses on light strings and released at 12°. Drag is ignored.',
      next: 'Find two different masses that give identical time readings at the same length.',
      source: [physics + '15-4-pendulums', 'OpenStax · Pendulums']
    },
    {
      id: 'collision', category: 'Motion', title: 'The stolen kick', lead: 'One cart stops dead the instant another cart shoots away.',
      mission: 'Leave the first cart nearly still (below 0.2 m/s in either direction) and send the second off at 3.8 m/s or faster.',
      controls: [slider('Waiting cart mass', 1, 5, .25, 'kg'), slider('Bounciness', 0, 1, .05)], start: [4, 1],
      read: ([mass, bounce]) => ({mass, bounce, a: 4 * (2 - bounce * mass) / (2 + mass), b: 8 * (1 + bounce) / (2 + mass)}),
      measure: r => [fixed(r.a) + ' m/s first cart', fixed(r.b) + ' m/s second cart'],
      hit: r => Math.abs(r.a) < .2 && r.b >= 3.8,
      hint: 'Leave bounciness at 1. The incoming cart has a mass of 2 kg.|Bounciness 1 par rakho. Pehli cart ka mass 2 kg hai.',
      explain: 'When equal masses collide head-on with a perfect bounce, they exchange velocities. Momentum is conserved even in softer collisions, but some kinetic energy then leaves the motion.',
      limits: 'Straight frictionless track. The first cart has mass 2 kg and arrives at 4 m/s.',
      next: 'Keep the masses equal and set bounciness to zero. What becomes of their relative speed?',
      source: [physics + '9-4-types-of-collisions', 'OpenStax · Types of collisions']
    },
    {
      id: 'roll', category: 'Motion', title: 'The race the ring loses', lead: 'Two equal masses roll down the same ramp. Their shapes decide the winner.',
      mission: 'Make the ring finish at least 0.27 seconds after the solid disk.',
      controls: [slider('Ramp slope', 10, 40, 1, '°'), slider('Track length', 1, 4, .5, 'm')], start: [20, 2],
      read: ([slope, length]) => {
        const base = Math.sqrt(2 * length / (9.8 * Math.sin(radians(slope))));
        return {slope, length, disk: base * Math.sqrt(1.5), ring: base * Math.sqrt(2)};
      },
      measure: r => [fixed(r.disk) + ' s disk', fixed(r.ring) + ' s ring', fixed(r.ring - r.disk) + ' s gap'],
      hit: r => r.ring - r.disk >= .27,
      hint: 'Give the same gap more time to grow. Try a longer track or a gentler slope, one at a time.|Gap ko grow karne ka time do. Track lamba ya slope kam karo, ek baar mein ek change.',
      explain: 'The ring puts more of its mass far from the axis. More of its energy goes into spinning and less into moving down the slope.',
      limits: 'Objects roll without slipping. They have the same mass and radius, and the thin ring puts all its mass at the edge.',
      next: 'Which object always finishes first? Check the extremes of slope without changing the track length.',
      source: [physics + '11-1-rolling-motion', 'OpenStax · Rolling motion']
    },
    {
      id: 'quiet', category: 'Waves', title: 'A quiet spot between two speakers', lead: 'Both speakers are on, but one spot in the room goes quiet.',
      mission: 'Get the combined amplitude below 7% using both speakers.',
      controls: [slider('Extra distance from speaker B', 0, 1.2, .01, 'm'), slider('Both frequencies', 300, 1200, 10, 'Hz')], start: [0, 680],
      read: ([distance, frequency]) => {
        const wavelength = 343 / frequency;
        return {distance, wavelength, amplitude: Math.abs(Math.cos(Math.PI * distance / wavelength)) * 100};
      },
      measure: r => [fixed(r.amplitude, 1) + '% combined amplitude', fixed(r.wavelength, 3) + ' m wavelength'],
      hit: r => r.amplitude < 7,
      hint: 'Find half a wavelength on the distance control. Where one wave is up, the other can be down.|Distance ko aadhi wavelength ke paas lao. Ek wave upar, doosri neeche.',
      explain: 'The two waves add. Half a wavelength of extra travel puts a peak on a trough. Two equal signals can cancel at the listening point while staying strong elsewhere.',
      limits: 'Coherent sources of equal amplitude at the listener, with no reflections. The three traces compare phase over one cycle.',
      next: 'Try 1½ wavelengths of extra travel. Do you find another quiet spot?',
      source: ['https://phet.colorado.edu/en/simulations/wave-interference', 'PhET · Wave Interference']
    },
    {
      id: 'beats', category: 'Waves', title: 'The third rhythm', lead: 'Two steady signals make a pulse that neither one has on its own.',
      mission: 'Make the combined trace swell exactly three times each second.',
      controls: [slider('Signal A', 420, 480, 1, 'Hz'), slider('Signal B', 420, 480, 1, 'Hz')], start: [440, 448],
      read: ([a, b]) => ({a, b, beats: Math.abs(a - b)}),
      measure: r => [r.beats + ' swells per second', 'Average frequency: ' + (r.a + r.b) / 2 + ' Hz'],
      hit: r => r.beats === 3,
      hint: 'Compare the gap between the two frequencies with the number of swells. Which number matters?|Dono frequencies ka gap aur swells ka count compare karo.',
      explain: 'The faster wave slips ahead of the slower one. They reinforce each time their peaks meet again, at a rate set by the difference between the two frequencies.',
      limits: 'Both waves have equal amplitude. The trace shows the envelope across one second, with the carrier frequency visually sampled to stay legible.',
      next: 'Put signal B below signal A. Can you get the same swell rate?',
      source: [physics + '17-6-beats', 'OpenStax · Beats']
    },
    {
      id: 'string', category: 'Waves', title: 'The string that jumps an octave', lead: 'One string. Same thickness. Two ways to double its frequency.',
      mission: 'Reach twice the reference frequency (within 3%).',
      controls: [slider('Vibrating length', .3, 1.2, .05, 'm'), slider('Tension', 8, 72, 2, 'N')], start: [.6, 18],
      read: ([length, tension]) => ({length, tension, ratio: .6 / length * Math.sqrt(tension / 18), frequency: Math.sqrt(tension / .004) / (2 * length)}),
      measure: r => [fixed(r.frequency, 1) + ' Hz fundamental', fixed(r.ratio) + '× reference'],
      hit: r => Math.abs(r.ratio - 2) <= .06,
      hint: 'Start with length. If you keep tension fixed, how short must the string get?|Pehle length try karo. Tension same rahe toh string kitni chhoti chahiye?',
      explain: 'A string’s lowest mode fits half a wavelength between the clamps. Halving length doubles frequency. Keeping length fixed takes four times the tension because wave speed grows with its square root.',
      limits: 'An ideal taut string with fixed mass per metre. The motion is slowed and drawn silently.',
      next: 'Reset and reach the same reading by changing tension alone.',
      source: [physics + '16-6-standing-waves-and-resonance', 'OpenStax · Standing waves and resonance']
    },
    {
      id: 'slits', category: 'Light', title: 'The black lines behind two slits', lead: 'Two open slits make stripes. Some marks go dark when you let more light through.',
      mission: 'Spread the nearest bright fringes to 10 mm apart (within 0.35 mm).',
      controls: [slider('Wavelength', 450, 650, 10, 'nm'), slider('Slit separation', .1, .5, .01, 'mm')], start: [550, .2],
      read: ([wavelength, gap]) => ({wavelength, gap, spacing: 2 * wavelength / (1000 * gap)}),
      measure: r => [fixed(r.spacing) + ' mm bright-to-bright', fixed(r.spacing / 2) + ' mm to first dark band'],
      hit: r => Math.abs(r.spacing - 10) <= .35,
      hint: 'Leave wavelength fixed and bring the openings closer. Watch the gap on the screen, not at the slits.|Wavelength same rakho aur slits paas lao. Screen par gap dekho.',
      explain: 'The two paths from the slits differ by whole wavelengths at each bright fringe. Halfway between, peak meets trough and the intensity falls.',
      limits: 'Two narrow evenly lit slits, with the screen 2 m away. The small-angle formula gives spacing near the middle, and the drawing skips the single-slit envelope.',
      next: 'Move from 450 nm to 650 nm without touching the gap. Which colour spreads farther?',
      source: [optics + '3-2-mathematics-of-interference', 'OpenStax · Mathematics of interference']
    },
    {
      id: 'eclipse', category: 'Space', title: 'The noon that almost went dark', lead: 'The calendar says new moon. The sky stays bright.',
      mission: 'Get the centres within 0.22° in the virtual observer’s sky.',
      controls: [slider('Moon angle from new', -14, 14, .1, '°'), slider('New moon’s offset from orbital node', 0, 180, 1, '°')], start: [0, 65],
      read: ([phase, node]) => {
        const height = 5 * Math.sin(radians(node + phase));
        return {phase, height, miss: Math.hypot(phase, height)};
      },
      measure: r => [fixed(r.miss) + '° centre separation', fixed(r.height) + '° from the Earth–Sun plane'],
      hit: r => r.miss <= .22,
      hint: 'The Moon is already in its new phase. Bring that point to a node, where the tilted orbit crosses the plane.|New moon already set hai. Usko node ke paas lao, jahan tilted orbit plane ko cross karti hai.',
      explain: 'A new Moon lines up in longitude. The Moon’s orbit is tilted, so it can still pass well above or below the Sun in our sky. Eclipse season puts the new Moon close to a crossing.',
      limits: 'A simplified view from Earth’s centre. Apparent disk sizes are fixed, and the model skips parallax and exact contact times.',
      next: 'Try the other node at 180°. Slide away from new Moon a little and see how quickly the alignment breaks.',
      source: ['https://science.nasa.gov/eclipses/geometry/', 'NASA · Why do eclipses happen?']
    },
    {
      id: 'orbit', category: 'Space', title: 'The sideways fall that never lands', lead: 'A spacecraft can keep falling without getting closer to the planet.',
      mission: 'Find the first setting near escape speed that sends the craft away for good.',
      controls: [slider('Speed / local circular speed', .7, 1.6, .01, '×'), slider('Launch distance', 2, 4, .25, 'planet radii')], start: [1, 2.5],
      read: ([speed, radius]) => {
        const energy = speed ** 2 / 2 - 1;
        const turn = energy < 0 ? radius * speed ** 2 / (2 - speed ** 2) : null;
        return {speed, radius, energy, turn, outcome: energy >= 0 ? 'Escapes' : turn < 1 ? 'Hits the planet' : 'Bound orbit'};
      },
      measure: r => [r.outcome, fixed(r.energy, 3) + ' energy in local gravity units'],
      hit: r => r.energy >= 0 && r.speed <= 1.44,
      hint: 'Try 1.40×, then creep upward. Escape arrives when the energy reading changes sign.|1.40× try karo, phir thoda badhao. Energy ka sign change dekho.',
      explain: 'In a circular orbit, the surface curves away as fast as the craft falls. A faster craft can still loop back. At √2 times circular speed, it has enough energy to escape.',
      limits: 'An isolated spherical planet and a sideways launch. No atmosphere or thrust after launch. The drawn path is clipped at the edge and playback is not a clock.',
      next: 'Change launch distance and find out whether the escape ratio changes.',
      source: [physics + '13-4-satellite-orbits-and-energy', 'OpenStax · Satellite orbits and energy']
    },
    {
      id: 'tides', category: 'Space', title: 'High tide on the wrong side', lead: 'The Moon is on one side of Earth. The ideal ocean bulges on both.',
      mission: 'Bring the model’s combined tide amplitude below 0.60, without moving the Moon.',
      controls: [slider('Moon distance', 70, 135, 1, '% of reference'), slider('Sun’s angle from Moon', 0, 90, 5, '°')], start: [100, 0],
      read: ([distance, angle]) => {
        const moon = (100 / distance) ** 3;
        const x = moon + .46 * Math.cos(2 * radians(angle));
        const y = .46 * Math.sin(2 * radians(angle));
        return {distance, angle, moon, amplitude: Math.hypot(x, y), axis: Math.atan2(y, x) / 2};
      },
      measure: r => [fixed(r.amplitude) + ' combined amplitude', fixed(r.moon) + ' lunar contribution'],
      hit: r => r.distance === 100 && r.amplitude < .60,
      hint: 'Turn the Sun towards a right angle. Its tide pattern has two opposite lobes as well.|Sun ko right angle tak ghumao. Uska tide pattern bhi opposite sides par do lobes banata hai.',
      explain: 'The Moon pulls Earth’s near side harder and its far side more weakly than the centre. Relative to that centre, the difference points outwards on both sides. Solar and lunar patterns partly cancel at a right angle.',
      limits: 'Equilibrium model with a deep global ocean. The bulges are exaggerated. Real coastline, basin depth and rotation decide when and how high local tides are.',
      next: 'Hold the Sun’s angle fixed and move the Moon 10% closer. Is the change in amplitude also 10%?',
      source: ['https://oceanservice.noaa.gov/education/tutorial_tides/tides03_gravity.html', 'NOAA · Gravity and the two bulges']
    },
    {
      id: 'touch', category: 'Matter', title: 'The table with two temperatures', lead: 'The thermometer says the metal and wood match. A warm hand says otherwise.',
      mission: 'Get the estimated contact temperature to 23 °C or below, with the sample still at 22 °C.',
      controls: [choices('Sample', ['Wood', 'Glass', 'Aluminium']), slider('Sample temperature', 15, 28, 1, '°C')], start: [0, 22],
      read: ([material, room]) => {
        const surface = [350, 1400, 24000][material];
        return {material, room, contact: (1200 * 33 + surface * room) / (1200 + surface)};
      },
      measure: r => [r.room + ' °C thermometer', fixed(r.contact, 1) + ' °C estimated at contact'],
      hit: r => r.room === 22 && r.contact <= 23,
      hint: 'Try changing the sample material while the thermometer stays at 22 °C.|Thermometer 22 °C par rakho aur bas material badlo.',
      explain: 'Your hand senses heat leaving it. Aluminium can draw heat away faster than wood at the same temperature, making the contact feel colder.',
      limits: 'An estimate for first contact between large uniform bodies. The coefficients are illustrative and the warm hand starts at 33 °C. Air gaps, moisture and time change real sensations.',
      next: 'Raise the material temperature by 3 °C. Does wood or aluminium shift the contact temperature more?',
      source: ['https://www.exploratorium.edu/snacks/cold-metal', 'Exploratorium · Cold Metal']
    },
    {
      id: 'gas', category: 'Matter', title: 'The piston that pushes back', lead: 'The sealed chamber looks empty. Its pressure gauge disagrees.',
      mission: 'Double the starting pressure to 200 kPa without warming the gas.',
      controls: [slider('Chamber volume', 25, 100, 5, 'mL'), slider('Gas temperature', 240, 420, 10, 'K')], start: [100, 300],
      read: ([volume, temperature]) => ({volume, temperature, pressure: 100 * (100 / volume) * (temperature / 300)}),
      measure: r => [fixed(r.pressure, 1) + ' kPa pressure', r.temperature + ' K'],
      hit: r => r.temperature === 300 && Math.abs(r.pressure - 200) <= 3,
      hint: 'Hold temperature. There are the same number of particles in less room.|Temperature same rakho. Wahi particles ab kam space mein hain.',
      explain: 'With fewer places to go in the smaller box, particles hit the walls more often. At the same temperature, halving volume doubles pressure.',
      limits: 'A fixed amount of ideal gas. The temperature setting represents slow compression with heat able to leave, and the moving dots illustrate the model.',
      next: 'Set 60 mL. Can you recover the pressure at 50 mL by changing temperature? Predict the needed Kelvin reading first.',
      source: ['https://phet.colorado.edu/en/simulations/gas-properties', 'PhET · Gas Properties']
    },
    {
      id: 'dye', category: 'Matter', title: 'The disappearing dye spot', lead: 'Nobody stirred the water. A sharp spot still turns into a cloud.',
      mission: 'Double the starting spread to about 6.32 mm at the same diffusivity.',
      controls: [slider('Time', 5, 120, 5, 's'), slider('Diffusivity', .1, 1, .1, 'mm²/s')], start: [10, .5],
      read: ([time, rate]) => ({time, rate, spread: Math.sqrt(2 * rate * time)}),
      measure: r => [fixed(r.spread) + ' mm typical sideways spread', r.time + ' s elapsed'],
      hit: r => r.rate === .5 && Math.abs(r.spread - Math.sqrt(40)) <= .2,
      hint: 'Try twice the time first. For twice the spread, you may need more than twice as long.|Time double karke reading dekho. Double spread ke liye shayad aur time lagega.',
      explain: 'Molecules wander in all directions. Each step can undo part of the previous one. The typical sideways distance grows as the square root of time, so it takes four times as long to spread twice as far.',
      limits: 'A point release in still liquid with no stirring, bulk flow or boundaries. The curve shows concentration across one line.',
      next: 'Compare 20 s at twice the starting diffusivity with 40 s at the starting diffusivity.',
      source: ['https://openstax.org/books/college-physics-2e/pages/12-7-molecular-transport-phenomena-diffusion-osmosis-and-related-processes', 'OpenStax · Diffusion and molecular transport']
    },
    {
      id: 'circuit', category: 'Matter', title: 'The resistor inside the sealed box', lead: 'The lid is sealed. The meters can tell you what is inside.',
      mission: 'Get precisely 0.50 A from the unchanged 6 V supply.',
      controls: [slider('Voltage', 4, 12, 1, 'V'), slider('Test resistance', 6, 24, 1, 'Ω')], start: [6, 6],
      read: ([voltage, resistance]) => ({voltage, resistance, current: voltage / resistance}),
      measure: r => [fixed(r.current) + ' A current', fixed(r.voltage * r.current) + ' W power'],
      hit: r => r.voltage === 6 && Math.abs(r.current - .5) < .005,
      hint: 'At a fixed voltage, doubling resistance halves the current. Compare the reading at 6 Ω with a second reading.|Voltage same rakho. Resistance double karne par current half hota hai.',
      explain: 'For this resistor, the ratio of the voltage to the current stays constant. That makes an invisible resistance measurable from outside the box.',
      limits: 'An ideal DC supply and an ohmic resistor whose value does not change with temperature. This is a virtual circuit.',
      next: 'Keep the resistance you found. What voltage should give 0.75 A?',
      source: ['https://openstax.org/books/university-physics-volume-2/pages/9-4-ohms-law', 'OpenStax · Ohm’s law']
    }
  ];

  const files = [
    {
      id: 'slits', name: 'Case file · A blank strip of film', needs: ['quiet', 'beats'],
      scene: 'A strip of film has a dark band where light arrived from two open paths. A single path alone exposes that band.',
      question: 'Which finding is worth testing next?',
      options: ['The two waves arrive a half-cycle apart.', 'The two paths are both physically blocked.', 'Adding the second path must double brightness everywhere.'],
      answer: 0,
      clue: 'Your speaker readings show that two contributions can cancel. Light is a wave as well.',
      response: 'A peak from one slit can arrive with a trough from the other. The missing strip is open.'
    },
    {
      id: 'tides', name: 'Case file · Two high-water marks', needs: ['orbit', 'eclipse'],
      scene: 'A probe reads a stronger lunar pull on the near side of Earth and a weaker pull on the far side. Its centre reading falls between them.',
      question: 'After subtracting the centre’s pull, what remains along the Moon–Earth line?',
      options: ['Both arrows point towards the Moon.', 'The arrows point away from the centre on both sides.', 'Both readings become zero because Earth is round.'],
      answer: 1,
      clue: 'Compare each reading with the centre, the way you compared pairs of instrument readings.',
      response: 'The near side is pulled ahead of the centre. The far side falls behind it. Both differences point outwards.'
    },
    {
      id: 'circuit', name: 'Case file · The unlabelled box', needs: ['lift', 'gas'],
      scene: 'A technician finds the same device gives 0.50 A at 6 V and 0.75 A at 9 V. The label inside is hidden.',
      question: 'Which pattern identifies a constant resistance?',
      options: ['Subtract amps from volts. The answers are equal.', 'The current is the same in both trials.', 'Divide volts by amps. Both trials give 12 Ω.'],
      answer: 2,
      clue: 'One instrument reading changes with another. Test which relationship stays constant between the two rows.',
      response: 'The two voltage-to-current ratios agree. Use that result to identify the hidden resistor.'
    }
  ];

  const original = [
    ['eye', 'The vanishing dot', 'Light', 'Find the blind spot and trace where the light lands.'],
    ['cup', 'The coin behind the wall', 'Light', 'Make a hidden coin appear by changing the water level.'],
    ['wheel', 'The backwards bicycle', 'Motion', 'Slow the recording down one frame at a time.'],
    ['shadow', 'A giant in my bedroom', 'Light', 'Build a two-metre shadow with a half-metre actor.'],
    ['echo', 'The room that lies', 'Waves', 'Map an invisible room with claps.'],
    ['boat', 'The unsinkable parcel', 'Matter', 'Keep the cargo dry by changing the hull or water.'],
    ['lever', 'One finger, one car', 'Motion', 'Trade force for distance on a lever.'],
    ['star', 'The invisible planet', 'Space', 'Find an unseen planet in a brightness trace.']
  ];

  return {tapes, files, original, radians, fixed, format};
})();
