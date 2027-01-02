'use strict';

const ShowNotes=(()=>{
  const text=s=>{const [en,hi]=s.split('|');return document.documentElement.lang==='hi-Latn'&&hi?hi:en};
  const stories=[
    ['The vanishing','dot','Vision','The dot','I can make a dot disappear without changing a single pixel.|Screen ka ek bhi pixel change kiye bina, can a dot disappear?',
     'Cover your left eye gently. Look at the cross with your right eye. Slowly move closer or farther away. Keep looking at the cross.|Left eye cover karo. Right eye se cross dekho. Slowly move closer or farther. Focus cross par hi rakho.',
     'Where the optic nerve leaves the retina there are no light sensors. A small image can fall into that gap. Your brain often fills it with the surrounding colour or pattern.|Optic nerve ke exit par light sensors nahi hote. A small image can land there. Your brain often fills the gap with the surrounding pattern.',
     'Draw a cross and a dot about 8 cm apart on paper. Cover one eye without pressing it and try a comfortable distance. Measure the gap and your eye distance. Use Take 2 to match that distance. Stop if uncomfortable. The effect varies. The model works either way.|Paper par a cross and dot 8 cm apart banao. Cover one eye gently, try a comfortable distance. Measure the gap and eye distance. Stop if uncomfortable. You can always use the model.',
     'Use a gap of 0.27 × your eye distance as a rough starting point. The screen gap is adjustable and has no physical calibration.|Start with gap ≈ 0.27 × eye distance. Screen scale calibrated nahi hai.',
     'At an eye clinic a visual field test maps what you can see while looking straight ahead. This demonstration cannot test eye health.|Visual field tests map side vision while you look straight ahead. Ye demo eye health test nahi hai.',
     'The side sketch uses a typical centre of 15° and a small target zone of ±1.25°. Real blind spots vary. The sketch is schematic. The screen never erases the mark.|Model mein centre 15° and target zone ±1.25° hai. Real blind spots vary. The mark stays on screen.'],
    ['The coin behind','the wall','Light','Hidden coin','A coin appears at the bottom of a cup. Nobody moved the coin or the camera.|Cup mein coin suddenly dikha. Coin aur camera dono fixed the.',
     'Drag the waterline. The eye is above and to the right. Open the ray trace and check the rim.|Waterline drag karo. Eye upper right par hai. Trace the ray past the rim.',
     'Light bends away from the normal as it leaves water. The ray can clear the rim even though the straight path is blocked. Your brain traces it back in a straight line, so the coin looks higher.|Water se air mein light bends away from the normal. Ray rim ke upar se ja sakti hai, so the coin looks higher.',
     'Put a coin in an opaque mug, away from electronics. Sit where its centre is just hidden. Have someone pour cool water slowly. Keep your head still. Measure the depth when the centre appears.|Opaque mug mein coin rakho, away from electronics. Centre just hide ho tab stop. Have someone add cool water. Keep still and measure when it appears.',
     'Compare the first visible depth to the predicted one for this eye position. Cup size, rim thickness and the position of your eye can move the threshold.|Water depth compare karo. Rim thickness, eye position and cup size matter.',
     'A pool often looks shallower from above. A ruler halfway in water can appear bent for the same reason.|Pool upar se shallow dikhta hai. Try a ruler halfway in water.',
     'A vertical 8 cm deep cup has a 4 cm inner radius. The eye is 48 cm above the base. Snell’s law uses a water index of 1.333 and air index of 1. The star is a point at the centre. The eye inset reports visibility, not apparent size.|Cup depth 8 cm, radius 4 cm. Eye base se 48 cm above hai. Refraction indices are 1.333 and 1. The inset tracks the centre point only.'],
    ['The backwards','bicycle','Sampling','Bicycle','The rider goes forward. The wheel goes backwards. Which view would you trust?|Rider forward ja raha hai. Wheel backwards dikhta hai. Which view do you trust?',
     'Play the shot. Pause and step one frame at a time. Compare the spokes at the top.|Play karo. Pause and step one frame. Top spokes compare karo.',
     'Six identical spokes give six matching views every turn. If the camera just misses a whole spoke gap, the next spoke looks a little farther back. A painted spoke lets you follow the same one.|Six spokes, six matching views per turn. Ek spoke gap se thoda kam rotation looks like a backward step. Follow a painted spoke.',
     'Draw six evenly spaced spokes on two paper circles. Mark one spoke in pencil. Rotate the second drawing by 360° × spin ÷ fps. For example, 1.75 turns/s at 12 fps gives 52.5°. Cover the mark and compare the nearest spokes.|Two circles par six spokes draw karo. Mark one. Rotate the second by 360° × spin ÷ fps. Cover the mark. Which spokes look closest?',
     'Compare the nearest visible step in degrees. Count backwards as negative. Halfway between spokes, either direction fits.|Nearest step degrees mein compare karo. Backwards is negative. Halfway par both directions fit.',
     'Movie cameras and phone videos can make a rotating wheel seem to stop. A single still cannot tell you the direction.|Video mein moving wheel still lag sakta hai. One frame cannot tell direction.',
     'The prediction tracks the nearest identical spoke between frames, even when you tag one for comparison. The trace runs at 34% speed. The camera has an ideal shutter and no blur.|Model nearest matching spoke track karta hai. Tag is a reference. Playback is 34% speed with no blur.'],
    ['A giant in','my bedroom','Shadows','A giant','The creature in the film is taller than the door. The actor fits on a chair.|Film mein creature door se tall hai. Actor fits on a chair.',
     'Drag the puppet along the beam. The thin red lines mark the edges of the projection.|Puppet ko beam mein drag karo. Red lines show the edges of the projection.',
     'Light spreads out from the lamp. Put the puppet halfway to the wall and its shadow doubles in height. Double both distances and the same triangle is stretched, with the same magnification.|Light lamp se spread hoti hai. Halfway par shadow is twice as tall. Double both distances and the size ratio stays the same.',
     'Use a small paper cutout and an ordinary torch pointed at a wall, away from eyes. Measure all three lengths. Make the lamp-to-wall distance the same multiple of lamp-to-cutout distance as it is here.|Paper cutout aur torch use karo, away from eyes. Measure lamp to wall, lamp to cutout and shadow height.',
     'Divide your shadow height by cutout height. Enter that ratio here. A wide bulb can blur the edges.|Shadow height ko cutout height se divide karo. Wide bulb can blur the edges.',
     'Shadow puppeteers change an actor’s size during a scene simply by moving it between lamp and screen.|Shadow shows mein actor ki size changes as the puppet moves between light and screen.',
     'Point source and parallel cutout and screen. Shadow height = 0.5 m × wall distance ÷ puppet distance. The print sits in a half-metre frame. Compare its projected height with the 2 m door. The view zooms to fit.|Point lamp hai. Shadow height = 0.5 m × wall distance ÷ puppet distance. Door 2 m hai. The view zooms to fit.'],
    ['The room','that lies','Sound','Echo room','The room is pitch black. A single clap can tell you how far the wall is.|Room mein light nahi hai. Can one clap tell the distance to a wall?',
     'Tap Ping. One mark is the outgoing pulse. The others are returns. Drag a wall and try again.|Ping dabao. First mark is the pulse. Baaki are returns. Drag a wall and repeat.',
     'The sound crosses the same gap twice. Multiply the return time in seconds by the speed of sound and halve it. Warm air carries a sound pulse faster.|Sound gap ko twice cross karti hai. Speed × time in seconds ko half karo. Warm air carries sound faster.',
     'On paper, draw a path out to a wall and back. Measure both legs. Use a walking finger as the pulse. How much path would you miss if you counted only one leg?|Paper par wall tak line draw karo, then back. Measure both legs. What would you miss counting only one?',
     'Divide total path length by the one-way distance. You can scale a whole room down to paper.|Total path ko one-way distance se divide karo. Room ko paper par scale down kar sakte ho.',
     'Bats judge distance from returning calls. Sonar does the same underwater, where sound travels much faster.|Bats returning calls se distance judge karte hain. Underwater sonar does the same.',
     'A pulse travels in still dry air with one reflection from each active wall. The time plot shows ideal readings. Playback slows the wave 12 times. Very close echoes can blend to a human ear.|Still dry air mein one reflection per wall. Playback 12× slower hai. Close echoes may sound like one.'],
    ['The unsinkable','parcel','Buoyancy','Cargo boat','The cargo weighs the same. I can sink it by folding the sides in.|Cargo same hai. Can folding the sides sink the boat?',
     'Change the base area. Add or remove the 10 g blocks. Watch the gap between rim and water.|Base area change karo. Add or remove 10 g blocks. Rim aur water ka gap dekho.',
     'A floating hull pushes aside water equal in mass to the boat plus cargo. Widening the hull lets it displace more water before its rim goes under. Brine is denser, so less volume has to move.|Floating boat apne total mass jitna water displace karti hai. Wider hull moves more water before flooding. Brine is denser.',
     'Which boat will hold more coins before water reaches the rim? Make a prediction first. Fold equal pieces of foil into two boats with the same rim height. Give one a wider base. Float them in a tray of cool water away from electronics. Add matching coins one at a time, spreading them evenly. Count how many each boat holds before water enters.|Pehle predict karo kaunsi boat mein paani aane se pehle zyada coins tikenge. Same size ki foil se do boats banao. Rim ki height same rakho aur ek ka base chauda rakho. Electronics se door, cool water ki tray mein float karo. Same coins ek-ek karke barabar phailao. Paani andar aane se pehle kitne coins the, count karo.',
     'For the comparison below, measure the dry rim in centimetres before the boat floods. Match the base area and cargo mass in the model as closely as you can. Note any tilt or leaks.|Neeche compare karne ke liye, boat mein paani aane se pehle rim ka sukha hissa cm mein naapo. Model ka base area aur cargo mass jitna ho sake match karo. Boat tilt hui ya leak hui toh note karo.',
     'A ship rises slightly when it sails from a river into salt water. Look for the painted load lines on its hull.|Ship river se sea mein jaaye toh it rises a little. Look for painted load lines.',
     'An open rectangular hull is 3 cm deep with a constant mass of 40 g. Water is 1 g/cm³ and strong brine 1.2 g/cm³. A wet rim floods instantly. The cargo is shown as a tally. Hull width is schematic.|3 cm depth, mass 40 g. Water density 1, brine 1.2 g/cm³. Rim wet hua toh the open hull floods. Width is schematic.'],
    ['One finger,','one car','Levers','Car lift','Could a fingertip lift a car if it had enough room to move?|Agar space mile, could one finger lift a car?',
     'Move the pivot or change your push. Watch which end tips down. Arm length is measured from the pivot.|Push ya arm length change karo. Watch the tilt. Measure from the pivot.',
     'A small force far from the pivot can turn as strongly as a large force nearby. The trade is distance. If your end travels 1,000 times farther, the load needs 1,000 times as much force to balance.|Pivot se far, a small force can give a big turn. Trade-off distance hai. A 1,000× longer arm moves 1,000× farther.',
     'Use a ruler on a pencil at a table. Balance one coin against two matching coins stacked on the other side. Measure both arms. Use light objects only.|Ruler ko pencil par balance karo. Use one coin on one side and two on the other. Measure both arms. Light objects only.',
     'Divide the long arm by the short one. The coin model predicts 2×. A ruler’s own weight can affect balance.|Long arm ko short arm se divide karo. Coin test predicts 2. Ruler weight also matters.',
     'A long spanner makes it easier to turn a stubborn nut. A door opens more easily when you push near the handle.|Handle ke paas door push karna easier hai. A long spanner uses the same idea.',
     'Ideal rigid, weightless beam with no friction. Turning effect = force × perpendicular distance. The box weighs 8 N at 0.1 m. The car weighs 9,810 N at 0.01 m. Tilt shows direction only. A real beam would flex.|Ideal beam, no friction. Turning effect = force × distance. Box 8 N at 0.1 m, car 9,810 N at 0.01 m. Tilt shows direction only.'],
    ['The invisible','planet','Astronomy','A planet','There is a planet in this recording. All the telescope caught was light.|Recording mein a planet is hiding. The telescope only measured light.',
     'Match the lower trace to the recorded dips. Drag along the chart to find each crossing.|Lower trace ko recorded dips se match karo. Drag along the chart to inspect crossings.',
     'The time between dips gives a possible orbital period. Twice the planet radius covers four times the area. Timing alone cannot tell you size, and the dip alone cannot tell you mass.|Dips ka gap gives a possible period. Double radius means 4× area. Sirf dips se mass nahi milta.',
     'Draw a star of radius 5 cm. For the planet, use the selected percentage of 5 cm. A 10% planet has radius 0.5 cm. Imagine the small one crossing the big one. Count covered grid squares or compare their areas. Never look at the Sun.|Paper par 5 cm radius star banao. For planet use the selected percentage of 5 cm. Compare areas or count squares. Never look at the Sun.',
     'Multiply the covered fraction by 100 for the percentage. At 10% radius the small disk blocks 1%.|Covered fraction × 100 gives percent. 10% radius par 1% light blocked hai.',
     'NASA’s Kepler telescope searched for repeating dips. Astronomers check other explanations too, including pairs of stars passing in front of one another.|Kepler repeated dips search karta tha. A pair of stars can mimic a planet, so astronomers check other evidence.',
     'Simulated data for one opaque planet on a central transit. The star has uniform brightness. The two curves share a vertical scale that zooms to the deeper dip. The model uses overlapping disk areas. Crossing speed is held fixed to isolate size and spacing. Actual orbits have other constraints.|One opaque planet, uniform star. Both traces zoom together. Overlapping areas se dip calculate hoti hai. Crossing speed fixed hai to isolate size and spacing.']
  ];
  const next=[
    ['If the page erased the dot, why could opening your other eye bring it back?|Page ne dot erase kiya hota toh other eye open karne par kaise dikhta?',
     'If you double the gap, how far away should the eye move?|Double gap ke liye eye distance kitna hoga?',
     'Does the missing patch look black, or does your brain continue the line?|Gap black lagta hai, or does your brain continue the line?'],
    ['Could you hide it again without draining any water?|Water drain kiye bina can you hide it again?',
     'Can the coin disappear even in a full cup? What blocks the light?|Full cup mein bhi coin hide ho sakta hai. What blocks the light?',
     'What changes if you look straight down instead of across the rim?|Seedha down dekho toh light path kaise change hoga?'],
    ['Can a moving wheel look completely still?|Moving wheel still dikh sakta hai?',
     'What would a single red spoke give away?|Ek red spoke kya reveal karega?',
     'Would you trust one frame as evidence that a wheel has stopped?|Sirf one frame se can you prove the wheel stopped?'],
    ['Could a different room produce exactly the same giant?|Different room mein same giant banega?',
     'What happens if the wall and actor move together?|Wall aur actor dono move karein toh kya hoga?',
     'Could you work out the room size using only its shadow?|Sirf shadow dekh ke can you tell the room size?'],
    ['Could the echo arrive sooner without moving the wall?|Wall fixed ho toh bhi echo jaldi aa sakta hai?',
     'Could warm air fool you into reporting a smaller room?|Warm air mein room smaller lag sakta hai?',
     'Two returns arrive together. How many walls could be there?|Dono returns same time par aaye. How many walls could be there?'],
    ['Can a heavier boat float while a lighter one sinks?|Heavy boat float kare aur lighter one sink ho, possible?',
     'Why would a ship ride a little lower in a river than at sea?|River mein ship sea se lower kyun float karegi?',
     'Is one more block safe if a wave reaches the rim?|Ek wave rim tak aaye toh is another block safe?'],
    ['What did your hand spend instead of force?|Force kam hua. What did your hand spend instead?',
     'What might bend before a real car began to move?|Real car lift karne se pehle kya bend ho sakta hai?',
     'Would a longer lever let you get more work out than you put in?|Longer lever se extra work milega, or just a smaller push?'],
    ['What could double while the dip stays just as deep?|Kya double ho sakta hai while the dip stays just as deep?',
     'Would two equally wide planets with different masses block different amounts of light?|Same radius, different mass. Kya light dip different hoga?',
     'What could you learn from just one dip? Which measurement needs a second one?|One dip se kya pata chalega? What needs a second dip?']
  ];
  const unavailable={
    1:'The star stays hidden even at the brim. Try moving the eye closer in Take 2.|Star full cup mein bhi hidden hai. Take 2 mein eye closer lao.',
    2:'Two directions fit this exact half-step. Change the frame rate to compare one direction.|Exactly half-step par both directions fit. Frame rate change karo.',
    5:'The rim is underwater. Float the hull first to measure dry height.|Rim underwater hai. Float the boat first.'
  };
  const challenges=[
    'Recreate the angle and target. Many combinations of gap and distance work.|Angle aur target match karo. Different gaps and distances can work.',
    'Match what the eye sees and how far the ray passes from the centre at rim height.|Eye view match karo. Rim height par centre se ray ka distance bhi match karo.',
    'I filmed a wheel that turns forwards. Can you recreate the speed and direction on film? Minus means backwards.|Real wheel forward ja raha hai. Film ki speed and direction match karo. Minus means backwards.',
    'Cast a shadow this tall. Can you find a second setup that makes the same giant?|Itni tall shadow banao. Can two setups make the same giant?',
    'Recreate both return times, right wall first in the readout, then left. Try the air temperature too.|Right and left echo times match karo. Air temperature bhi try karo.',
    'Match the mass and the height left dry. A negative height means the hull would flood.|Mass and dry height match karo. Negative means the hull floods.',
    'Match the load, the turning effect left over and the arm ratio. A negative turn means the load wins.|Load, net torque and arm ratio match karo. Negative torque means load wins.',
    'Make the telescope see this dip and the same number of days between dips.|Dip aur days between dips match karo.'
  ];
  const homeUnits=['cm','cm','°','×','×','cm','×','%'];
  function measurement(i,x){
    const m=ShowScience.readout(i,x);
    return [x[1]*Math.tan(Math.PI/12),m.threshold,m.apparent===null?null:m.apparent*360/x[1],m.mag,2,m.afloat?m.free:null,2,m.depth][i];
  }
  return {stories,next,text,measurement,homeUnits,unavailable,challenges};
})();
