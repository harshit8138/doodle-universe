'use strict';

(() => {
  function entries(text) {
    for (const line of text.trim().split('\n')) {
      const [en,hi] = line.split(' | ');
      if (en && hi) Language.pair(en,hi);
    }
  }

  entries(`
Build a creature. Change the laws. See what happens. | Build your creature. Ek rule change karo. What happens?
Try a jump, a paired drop, and one prediction. | Try a jump aur a paired drop, then make a prediction.
Start with one jump. Watch the dotted path turn back toward the ground. | Start with Jump. Dotted path dekho as gravity pulls Pip back.
Drop a ball and paper in vacuum. Keep the same height when you add air. | Vacuum mein drop a ball and paper. Add air, repeat from the same height.
Does a ball pushed sideways spend longer in the air? Pick an answer and watch both tracks. | Side push se landing time change hoga? Make a prediction and compare tracks.
Progress saved on this device | Progress is device par saved hai
Give the creature a horizontal impulse | Give the creature a side push. Direction dekho.
Drop the selected sample from 5 m | Selected sample ko 5 m se drop karo
Launch the creature from 5 m with an angled spring | Use the angled spring. Launch height 5 m hai.
Deploy or stow an attached parachute | Attached parachute open ya close karo
Jupiter uses a fictional test platform. | Jupiter par the solid platform is imaginary.
Both planets receive the same field commands. | Both planets par the same commands run together.
Land before jumping again. | Next jump ke liye pehle land karo.
Released from the spring platform at 5 m. | Spring launch 5 m se.
Released a paper square at 5 m. | Paper square dropped 5 m se.
Released a test ball at 5 m. | Ball dropped 5 m se.
Attach a parachute in Creature Lab first. | Pehle Creature Lab mein a parachute attach karo.
The listening post detected no sound in vacuum. | Vacuum mein the receiver picked up no sound.
The sample formed ice crystals. | Sample mein ice crystals formed.
The sample became water vapour. | Sample ab water vapour hai.
Press Play to see it move. | Press Play. Ab motion dekho.
The body and attached parts add up. | Body aur attached parts ka total mass.
Weight equals mass × gravity. | Weight = mass × gravity. Weight ek force hai.
¹ The slider sets density at 15 °C. Cold air is denser at equal pressure. | ¹ Density setting 15 °C par hai. Same pressure par colder air is denser.
Drag opposes motion relative to the air. | Drag acts against motion relative to air. Wind bhi check karo.
Moving air over larger wings produces more upward force. | With larger wings, airflow se more lift milti hai.
Positive moves right. Negative moves left. | Right positive hai, left negative.
Positive moves up. Negative moves down. | Up positive hai, down negative.
Sound travels as pressure waves through matter. | Sound travels as pressure waves. Iske liye a medium is needed.
Net horizontal force divided by mass. | Horizontal net force ko mass se divide karo.
Upward is positive. On the ground the surface supports the creature. | Up is positive. Ground par the surface supports your creature.
One test second advances the daylight clock by one hour. | Every test second mein the daylight clock advances one local hour.
Select a part to fit it. Drag it on the sketch to move it. | Select a part, phir drag it into place.
No saved creatures yet. | Abhi tak no saved creatures.
No saved planets yet. | Abhi tak no saved planets.
Use an existing name to replace that save. | Existing name use karoge toh that save gets replaced.
All five creature slots are in use. Replace an existing name or delete a save. | All five slots are full. Replace a save ya delete one.
Enter a name first. | Pehle name enter karo.
Larger legs give a stronger push on takeoff and add mass. | Bigger legs se a stronger push milta hai, but they add mass too.
Larger wings generate more lift as air moves past them. | With bigger wings, moving air se more lift milti hai.
Larger eyes track dropped balls and water from farther away. | Bigger eyes se Pip can track balls and water from farther away.
A larger tail steadies the creature’s rotation in moving air. | A bigger tail helps control rotation in moving air. Launch karke dekho.
Deploy it in the field. More canopy area slows a fall in air. | Use Chute in the field. Air mein a bigger parachute slows the fall.
The trial log keeps finished tests when you change planets or reset the field. | Change planets ya reset the field. Finished tests stay in your log.
Horizontal distance between takeoff and landing. | Takeoff se landing tak horizontal distance.
Average speed from the peak to touchdown after falling at least 2 m. | After a fall of 2 m or more, peak se landing tak average speed.
Distance from a ground push to a full stop. | Ground push se full stop tak distance.
Run tests, save observations, then state the six hidden laws. | Run tests and save observations. Phir figure out the six hidden laws.
Use the field tools, then save the instrument readings you collect. | Use the field tools. Instrument readings save karo.
The daylight dial is timing a two-hour advance. | The timer is measuring two local hours. Dial dekho.
The laws match your readings. | The laws match your readings. Evidence sahi tha.
All six laws match your evidence. | All six laws match. Tumhari readings confirm them.
Vacuum mysteries use zero wind. The link carries the laws and your message. The explorer brings their own creature. | Vacuum mein wind is zero. The link includes the laws and your message. Your friend brings their own creature.
The link is selected and ready to copy. | Link selected hai. Copy it now.
This mystery link is incomplete or invalid. | Mystery link incomplete hai. Check the full link.
Open the hosted game to make a link other explorers can use. | Link share karne ke liye open the online game.
What are you wondering? | Tum kya test karna chahte ho?
Would Pip jump higher if I only changed gravity? | If I only change gravity, kya Pip higher jump karega?
Predict a landing, release two samples, and read their tracks. | Predict the landing, phir release both samples and compare tracks.
Saved measurements appear here so you can compare drops from different heights. | Saved readings yahan milengi. Compare different drop heights.
Your prediction matched. | Prediction match ho gayi.
Your prediction differed. | Result alag tha. Check the tracks.
A ball and a sheet of paper leave the same height in a vacuum chamber with Earth gravity. Which touches down first? | Vacuum mein ball and paper start at the same height with Earth gravity. Which lands first?
Repeat the ball-and-paper drop in still air. Does the result from the vacuum race hold here? | Ab try the same drop in still air. Does your vacuum result hold?
Use identical balls in vacuum. One has Moon gravity, the other Earth gravity. Which timer stops first? | Same ball, same vacuum. One has Moon gravity, doosri mein Earth gravity. Which timer stops first?
A 3 m/s wind blows left in A and right in B. Which way will the paper in A miss the release line? | Wind is 3 m/s left in A, right in B. A ka paper kis side land karega?
Land a spare weather recorder in the service bay. Use your test readings to bring it in gently. | Land the weather recorder inside the bay. Readings se a safe release point choose karo.
Use the field readings to compare both canopy settings. Replay this landing or try another site. | Compare both canopy readings. Ab replay the landing or try another site.
Released. Read the speed and drift at first contact. | Released. First contact par speed and drift check karo.
Drop cancelled. The saved readings are still available. | Drop cancelled. Readings abhi bhi saved hain.
Your calibration is saved. Choose a release point for another landing. | Calibration saved. Next landing ke liye choose a release point.
Release a paper strip from the centre line. Its drift will show you which way the air is moving. | Drop a paper strip from the centre line. Drift se wind direction pata chalegi.
Drop the recorder from the centre line twice, once with the canopy packed and once with it open. Read the speed and drift at first contact. | Drop from the centre twice, once packed and once open. First contact par speed and drift note karo.
Three carts lost their mass labels. Push each one, read the instruments, and put the labels back. | Three carts ke mass labels missing hain. Push each cart, read the instruments and put the labels back.
The rail is level and frictionless. The push is the only force along it. Push left or right for 2 seconds, then watch what the cart does when the push is off. | This level rail has zero friction. Push left or right for 2 seconds. Push stop hone par cart kya karti hai?
What mass fits the reading? | Reading se how much mass do you get?
Measure how much velocity changed in 2 s to find the acceleration. Divide the push in newtons by that acceleration to get the mass in kilograms. | Find the change in velocity over 2 s. Divide by 2 for acceleration. Ab force divided by acceleration gives mass in kg.
tells how hard it is to change the cart’s motion. | tells you how hard it is to change motion. More mass, more push chahiye.
is speed with a direction. | is speed with direction. Left ya right bhi matter karta hai.
tells how much velocity changes each second. | is the change in velocity per second. Graph ki slope dekho.
Pip says, “Once the push stops, the cart should stop too.” What would you show him from the graph? | Pip thinks a cart stops when the push stops. Graph mein what would you show Pip?
Look at what changes in each half of the graph. During the push, the line slopes because velocity is changing. When the push ends, the line goes flat at the velocity the cart has reached. Zero net force means zero acceleration. | Push ke time the graph slopes as velocity changes. After the push, the graph stays flat at the new velocity. Zero net force means zero acceleration.
No push. Watch the readings for a moment. | No push. Readings dekho for a moment.
Run a test with a nonzero push first. With no net force, every cart here has zero acceleration. | Try a nonzero push. Net force zero ho toh all carts have zero acceleration.
With zero net force the cart stayed at rest. Try a nonzero push to measure its mass. | With zero net force the cart stayed at rest. Mass find karne ke liye try a nonzero push.
Make a prediction, then run the test yourself. | Predict first, phir run your own test.
One question. Make a prediction and watch the two tracks. | One question. Predict karo and watch both tracks.
What do you think will happen? Why? | Tumhara prediction kya hai? Why?
Say it aloud or put one sentence here | Say it aloud ya type one sentence
A correct prediction earns a mark for that topic. | Correct prediction se you earn a topic mark.
With the reading in front of you, try explaining the cause to Pip in one sentence. | Use the reading. Pip ko one sentence mein explain karo.
What would have to change for the lighter sample to land first? | What would you change so the lighter sample pehle land kare?
Look only at height. What part of the sideways shove changes that? | Focus on height. Side push se vertical motion change hui?
If both balls fall the same distance, what makes their clocks disagree? | Both fall the same distance. Phir timers mein difference kyun?
Would a falling ball cover the same distance in its first and second seconds? | First and second seconds mein will the ball cover equal distances?
What could actually push the paper sideways in each tube? | Tube mein what can actually push the paper sideways?
Picture the open fabric. What would it press against in each test? | Imagine the open parachute. Dono tests mein what pushes against it?
Both copies start at the same speed. What could make one stop sooner? | Starting speed same hai. What could stop one sooner?
What would pass the pressure change from Pip to the microphone? | Pip se microphone tak what carries the pressure change?
Where is each cup relative to freezing? What did the two cups have in common? | Check both cups against freezing point. Kya common tha?
What should we call you? | What should we call you? Nickname bhi chalega.
Your name appears on this device’s notebook and in the save file. | Your name stays in this notebook aur its save file.
Replace this device’s notebook with this copy. The current notebook will be saved as the previous copy first. | Replace this notebook with your file? First, current notebook ki backup copy save hogi.
This file is not valid JSON. | File valid JSON nahi hai.
Choose a Doodle Universe save file. | Doodle Universe ki save file choose karo.
This save uses a different format version. | Save format version alag hai.
This save is missing part of the notebook. | This save file mein part of the notebook is missing.
This file is too large for a notebook export. | File too large hai for a notebook export.
This browser could not write the replacement. The current notebook is still open. | Browser couldn’t save this copy. Your current notebook abhi bhi open hai.
The previous copy could not be read. | Previous copy read nahi hui.
This site is ready to reopen offline. | Offline use ke liye ready hai.
This copy is already open as an installed app. | This copy installed app mein open hai.
Open the hosted game to install it. | Install karne ke liye hosted game open karo.
Use Install app in your browser menu. On iPhone or iPad, open Share in Safari and choose Add to Home Screen. | In your browser menu, choose Install app. iPhone ya iPad par Safari mein Share, then Add to Home Screen.
The browser granted persistent storage. Export a copy before switching devices. | Persistent storage granted. Device change se pehle export a copy.
This browser did not grant persistent storage. Export a save file for a separate copy. | Browser didn’t grant persistent storage. Backup ke liye export your save.
Persistent storage is unavailable here. The export gives you a separate copy. | Persistent storage unavailable hai. Export a separate copy.
Another tab saved this notebook. Export this tab’s changes or reload for the newer copy. | Another tab saved the notebook. Export your edits ya reload the newer copy.
Device storage is unavailable. Keep this tab open to retain progress. | Storage unavailable hai. Keep this tab open to retain progress.
Move the Moon and compare the orbit with the view from Earth. | Move the Moon. Orbit aur Earth view compare karo.
The Sun lights half the Moon. Change where the Moon is and watch how much of that bright half we can see. | The Sun lights half the Moon. Moon move karo and watch how much of that half we see.
Can the Moon look half bright twice in one month? Record one view when the bright part is growing and one when it is shrinking. | Ek month mein can the Moon look half bright twice? Record one view as the bright part grows and one as it shrinks.
This shows an average 29.5-day cycle. The orbit is drawn flat and the sizes are exaggerated. Earth’s shadow causes lunar eclipses. Ordinary phases come from seeing the sunlit side at different angles. | Average cycle 29.5 days ka hai. This flat diagram enlarges objects. Earth’s shadow causes lunar eclipses. Ordinary phases change because we see the sunlit half from different angles.
Saved Moon views appear here. | Saved Moon views yahan milenge.
Both views found. Each looks half lit, and the bright side has switched. | Both views found. Dono half lit hain, but the bright side switched.
You found the growing half. Look after Full Moon for the other one. | Growing half mil gaya. Check after Full Moon for the other view.
You found the shrinking half. Look before Full Moon for the other one. | Shrinking half mil gaya. Check before Full Moon for the other view.
View saved. For a half-lit view, stop when the readout is close to 50%. | View saved. Half-lit view ke liye stop near 50%.
Why does the Moon change shape? | Moon ki shape change hoti kyun dikhti hai?
Match a shape in the lab, then see where NASA puts it in the orbit. | Match a phase here, phir compare it with NASA’s orbit diagram.
How far away is the next planet? | Next planet kitna far hai?
Zoom out until Earth and Mars fit in one view. Compare the space between them with their sizes. | Zoom out until Earth aur Mars fit. Compare their sizes with the gap.
Can a little dip in light reveal a planet? | Can a small dip in light reveal a planet? Kaise?
Look up a transit. Ask what you could learn if the planet crossed its star again. | Look up a transit. What if the planet crosses its star phir se?
Why does a straw look bent in water? | Water mein a straw bent kyun dikhta hai?
Change the water to glass in the simulation. Which way does the ray bend? | Switch from water to glass. Ab which way does the ray bend?
Can a wave move without carrying the water along? | Can a wave travel while water stays in place? Try karke dekho.
Follow one spot in the ripple tank while the wave travels across it. | Follow one spot in the ripple tank. What happens jab wave passes?
Would a feather land with a hammer? | Hammer aur feather, can they land together?
Predict before pressing play, then compare the footage with the vacuum race in Drop bench. | Predict before Play. Phir compare with the Drop bench vacuum race.
I hid a code in a drawing you haven’t made yet. | I hid a code in your drawing. Aur tumne abhi draw bhi nahi kiya.
Draw here or launch my rocket. | Draw karo or launch my rocket.
Your ink is ready. | Ink ready hai.
Draw something to start. | Start ke liye kuch draw karo.
Two pictures are hiding in one flight. Rewind the ink until you can read four letters. | One flight mein two pictures hain. Rewind to find four letters.
Slide the ruler. Look for a word after your drawing. | Ruler slide karo. Find the word after your drawing.
That word didn’t open it. Find the four letters after your drawing. | Code match nahi hua. Look for four letters after your drawing.
The first picture forms at 1 s. Look one second later. | First picture 1 s par hai. Look one second later.
Read the four letters at 2 s. They spell the number before one. | 2 s par letters dekho. They spell the number before one.
At 2 s, turning gravity off lifts the word by 19.62 m. Why do all four letters still line up? | Gravity off karo. At 2 s the word is 19.62 m higher. Letters abhi bhi line up kaise karte hain?
Pick a dot at 1 s. It has one second to reach its spot in the next picture. To allow for gravity, it aims 4.905 m above that spot. Try Follow a dot and rewind. | At 1 s ek dot pick karo. It has one second to reach its next spot. Gravity ke liye it aims 4.905 m above that spot. Try Follow a dot and rewind.
Tap a dot. Positive means right or up. | Dot tap karo. Positive means right or up.
Save unavailable · Export your work | Save nahi hua · Export your work
Each dot has its own starting point and velocity. Compare the two flights at the same instant. Gravity pulls every dot down by the same distance, so the gaps match. | Each dot has its own starting point and velocity. Same time par compare karo. Gravity pulls all dots down the same distance, so the gaps match.
In this vacuum model the dots pass through each other. Gravity is uniform. Switching it off for the whole flight moves every dot up by ½ × 9.81 × time² metres. | Model mein vacuum hai and dots can cross. Gravity is uniform. Switch it off from the start and each dot appears ½ × 9.81 × time² metres higher.
One dot got a sideways push. Pick it, then rewind to the moment its path bent. | One dot ko side push mila. Pick that dot, phir rewind to the bend.
Marks are 0.2 s apart. Horizontal motion is enlarged. | Marks 0.2 s apart hain. Sideways motion is enlarged.
Right is positive. Compare with the start. | Right is positive. Starting speed se compare karo.
Pick a letter first. | Pehle ek letter pick karo.
This dot keeps its sideways speed. Look for a change in the spacing of the marks. | Is dot ki sideways speed stays the same. Check the spacing between marks.
Right dot. The push was earlier. Rewind to the bend. | Correct dot. Push pehle tha. Rewind to the bend.
Right dot. The push comes later. Slide forward to the bend. | Correct dot. Push baad mein hai. Slide forward to the bend.
You caught it. Gravity changes vertical speed. The kink shows a sideways force. | Correct timing. Gravity changes vertical speed. Bend se sideways force ka clue mila.
Scale the launch from 20 cm to 20 m. How much faster must the big dots start to draw the same picture? | 20 cm se 20 m tak scale up karo. Same picture ke liye how much faster must the big dots start?
Left clock runs at one tenth speed. Both use Earth gravity. | Left clock 10× slower hai. Both use Earth gravity.
A fall lasts 10 times as long on the right. For 100 times the distance, what speed multiplier would you need? | Right side par time 10× hai. For 100× distance, what speed multiplier do you need?
Both pictures match. With 10× the time and 10× the speed, the dots travel 100× as far. Gravity also moves them 100× as far because fall distance grows with time squared. | Pictures match ho gayi. 10× speed and 10× time give 100× distance. Gravity ka effect bhi 100× hai because fall distance grows with time squared.
Too slow. The big dots are still below the picture. Increase launch speed. | Too slow. Big dots abhi bhi neeche hain. Increase launch speed.
Too fast. The big dots overshoot. Try a smaller multiplier. | Too fast. Dots overshoot kar gaye. Try a smaller multiplier.
Draw a symbol or an inside joke. Someone else will have to find it in a cloud of ink. | Draw a symbol ya an inside joke. Your friend has to find it in a cloud of ink.
Hand the screen to someone. They’ll draw the first picture and search for yours. | Ab phone pass karo. They’ll draw the first picture and look for yours.
Pass the device to keep it local. A link includes a small, single-colour copy anyone with the link can see. | Local play ke liye phone pass karo. A link includes a small single-colour copy that anyone with the link can see.
Someone left you a hidden picture. Draw something of your own, then launch it. | Someone hid a picture for you. Apni drawing banao, then launch it.
Pause on the other drawing. Use the time ruler to get the whole picture in focus. | Second picture par pause karo. Move the time ruler to bring it into focus.
Pause on the hidden picture. | Hidden picture par pause karo.
A little later. Slide the ruler to the right. | Thoda later. Slide right.
You passed it. Move the ruler back a little. | Picture miss ho gayi. Slide back a little.
You found their drawing. Now hide one for them. | Drawing mil gayi. Now hide one for them.
You found the time. Catch this frame to open your drawing. | Timing mil gayi. Catch this frame to open the drawing.
This drawing link is incomplete. Try sending it again. | Drawing link incomplete hai. Try sharing again.
One flight, two pictures. Can you hide one for me? | One flight, two pictures. Ab mere liye ek hide karoge?
What’s hidden in my ink? | Ink mein kya hidden hai?
Which dot got a push? | Kis dot ko push mila?
Can I scale up a launch? | Launch ko 100× scale kar sakte hain?
Can someone find my picture? | Meri drawing kaun find karega?
What if I could change the rules? | Rules change karoon toh kya hoga?
What can my creature do? | Mera creature kya kar sakta hai?
Does paper always fall slower? | Paper hamesha slow girta hai?
Can I land in a crosswind? | Crosswind mein land kar sakte hain?
Can I weigh a cart without a scale? | Scale ke bina mass kaise niklega?
What do I think will happen? | Tumhara prediction kya hai?
Sketch limit reached. Undo a stroke or clear the body to keep drawing. | Sketch full hai. Use Undo or Clear to draw more.
The browser accepted the install. | Browser ne install accept kar liya.
You can install from the browser menu later. | Browser menu se later install kar sakte ho.
Open the hosted game and use the browser menu to install it. | Online game open karo and install from the browser menu.
`);
  const translate = Language.t;
  const rule = Language.rule;
  rule(/^Notebook of (.+)$/, '$1 ki notebook');
  rule(/^(\d+)% of the visible disk lit$/, 'Earth se $1% lit dikhta hai');
  rule(/^(.+) saved on this device\.$/, '$1 is device par saved hai.');
  rule(/^(\d+) \/ 6 readings saved$/, '$1 / 6 readings save ho gayi');
  rule(/^Mission complete · (.+)$/, 'Mission complete ho gaya · $1');
  rule(/^Journal added (.+)\.$/, 'Journal mein added · $1');
  rule(/^Sound crossed 2 m in ([\d.]+) ms\. The visible ripple is slowed\.$/, 'Sound covered 2 m in $1 ms. Ripple slow motion mein hai.');
  rule(/^(.+) Press Play to see it move\.$/, (_,message)=>translate(message)+' Motion ke liye press Play.');
  rule(/^Flight: ([\d.]+) m along, ([\d.]+) m peak, ([\d.]+) m\/s at touchdown\.(.*)$/, 'Flight · $1 m across, $2 m peak, landing par $3 m/s.$4');
  rule(/^(Ball|Paper): ([\d.]+) s to impact, ([\d.]+) m\/s, drift ([-\d.]+) m\.$/, '$1 · $2 s mein impact at $3 m/s, drift $4 m.');
  rule(/^Stopped after ([\d.]+) m in ([\d.]+) s\.$/, '$1 m slide karke $2 s mein stop.');
  rule(/^After 2 s, the (ball|paper) is still at 5 m\.$/, '2 s baad bhi the $1 is at 5 m.');
  rule(/^Eyes picked up a sample ([\d.]+) m away\.$/, 'Eyes detected the sample $1 m door se.');
  rule(/^([AB]) · (.+?)  \|  ([AB]) · (.+)$/, (_,a,f,b,s)=>a+' · '+translate(f)+'  |  '+b+' · '+translate(s));
  rule(/^([AB]) · (.+)$/, (_,lane,reading)=>lane+' · '+translate(reading));
  rule(/^The ball and paper reach the floor together\..+?ideal fall time from ([\d.]+) m is ([\d.]+) s\..+$/,
    'Vacuum mein both land together. Acceleration is 9.81 m/s². From $1 m the ideal time is $2 s. Height double karo. Does time double too?');
  rule(/^The paper takes ([\d.]+) s longer\..+$/, 'Paper ko $1 s extra lage. It has more drag per kg. Compare the gap at 1 m and 8 m.');
  rule(/^Both balls accelerate all the way down\..+?takes ([\d.]+) times as long\..+$/, 'Both speed up. Moon gravity mein it takes $1 times as long. Height change karo. Does the ratio change?');
  rule(/^The papers land (.+?) and (.+?) of the release line\..+$/, 'Paper A landed $1, B landed $2. Wind reverse hui, so drift reversed. Same wind speed, same fall time.');
  rule(/^(Your prediction matched|Your prediction differed)\. (.+)$/, (_,label,body)=>translate(label+'.')+' '+translate(body));
  rule(/^Land within ([\d.]+) m of the bay centre at ([\d.]+) m\/s down or slower\..+$/, 'Aim within $1 m of centre at $2 m/s down or slower. Drift reading se release point choose karo.');
  rule(/^The paper drifted (.+?)\. The wind pushes in that direction\.$/, 'Paper drifted $1. Wind bhi usi direction mein hai.');
  rule(/^The last push was ([-\d.]+) N\. Velocity changed by ([-\d.]+) m\/s in 2 s\..+$/, 'Push was $1 N, velocity change $2 m/s in 2 s. Change ko 2 se divide karo, then divide force by that acceleration.');
  rule(/^Cart ([ABC]) has a mass of ([\d.]+) kg\. ([-\d.]+) N ÷ ([-\d.]+) m\/s² gives ([\d.]+) kg\.$/, 'Cart $1 ka mass $2 kg hai. $3 N ÷ $4 m/s² = $5 kg.');
  rule(/^([-\d.]+) N changed velocity by ([-\d.]+) m\/s in 2 s\..+$/, '$1 N se velocity changed by $2 m/s in 2 s. Then acceleration went to zero. Find mass using the push.');
  rule(/^Rack code (\d+)\. Try another test\..+$/, 'Rack code $1. Ab try matching the slopes of two different carts. Can they accelerate at the same rate?');
})();
