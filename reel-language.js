'use strict';

(() => {
  const {tapes, files, original} = ReelExperiments;
  const {add, pair, rule, t} = Language;

  add({
    'Experiments': 'Science experiments',
    'Science show': 'Science Show',
    'Start with these 8': 'In 8 se shuru karo',
    'Explore all 28': 'Saari 28 dekho',
    'Find one clue in each film to unlock the finale.': 'Finale kholne ke liye har film mein ek clue dhoondo.',
    'More show tools': 'Show ke aur tools',
    'More experiment tools': 'Experiment ke aur tools',
    'Other takes': 'Doosre takes',
    'More ways to play': 'Khelne ke aur tareeqe',
    'Try the foil-boat experiment': 'Foil waali naav ka test karo',
    'The foil-boat experiment': 'Foil waali naav ka experiment',
    'Try it off-screen': 'Screen ke bahar try karo',
    'Ink puzzles': 'Ink ki puzzles',
    'Notebook index': 'Notebook ki list',
    'Notebook & install': 'Notebook aur install',
    'Quick tour': 'Chhota tour',
    'Model notes': 'Model ke notes',
    'Review this notebook': 'Notebook check karo',
    'Close': 'Band karo',
    'The reel library': 'Science reels ki library',
    'Reel library': 'Reels ki library',
    '← Reel library': '← Reels ki library',
    'Twenty-eight science experiments. Pick a reel, change one thing and look for the evidence.':
      '28 science experiments. Ek reel chuno, ek setting badlo aur dekho evidence kya kehta hai.',
    'reels tested': 'reels test ho gayin',
    'Open case files →': 'Case files kholo →',
    'Filter reels': 'Topic se reels chhanto',
    'Find a reel': 'Reel dhoondo',
    'e.g. light or Moon': 'Jaise roshni ya chaand',
    'All': 'Sab',
    'Light': 'Roshni',
    'Motion': 'Chaal',
    'Waves': 'Waves',
    'Space': 'Antariksh',
    'Matter': 'Padarth',
    'Hidden': 'Chhupe hue',
    'Tested': 'Test ho gaya',
    'No matching reels. Try a different word or topic.': 'Koi reel nahi mili. Doosra word ya topic try karo.',
    'Collect the two evidence readings listed in this case.': 'Case mein di hui dono readings jama karo.',
    'The missing reel': 'Gum hui reel',
    'Reconstruct one last shot using three of the original tricks.': 'Pehli reels ki teen tricks mila kar aakhri shot banao.',
    'Case files': 'Raaz ki files',
    'Compare readings in the marked experiments. Then use those results to decide what happened in each case.':
      'Diye gaye experiments ki readings compare karo. Phir results ke basis par batao ki har case mein kya hua.',
    'Reel open': 'Reel khul gayi',
    'Hidden case': 'Chhupa hua case',
    'Evidence to collect': 'Kaun si readings chahiye?',
    'Reading recorded': 'Reading save ho gayi',
    'Test still open': 'Test abhi baaki hai',
    'Open the reel': 'Reel kholo',
    'Check the evidence': 'Evidence check karo',
    'Finish a controlled pair of readings in both linked reels to reopen this case.':
      'Case kholne ke liye, dono linked reels mein ek-ek setting badal kar A aur B ki readings record karo.',
    'Your shot': 'Tumhara target',
    'Save the starting setup as A. Change one control and save B. One reading must hit the target.':
      'Pehla setup A mein save karo. Sirf ek setting badal kar B save karo. Dono mein se kisi ek reading ko target match karna hai.',
    'Need a clue?': 'Clue chahiye?',
    'Experiment controls': 'Experiment ki settings',
    'Play diagram': 'Diagram chalao',
    'Pause diagram': 'Diagram roko',
    'Replay position': 'Replay ka point',
    'Reset controls': 'Settings reset karo',
    'Save as A': 'A mein save karo',
    'Save as B': 'B mein save karo',
    'Evidence table': 'Readings ki table',
    'Trial': 'Test',
    'Settings': 'Setup',
    'Reading': 'Reading',
    'Target': 'Target',
    'Hit': 'Match hua',
    'Miss': 'Match nahi hua',
    'Field notes and sources': 'Field notes aur sources',
    'Why it happens': 'Aisa kyun hota hai?',
    'What the model assumes': 'Model mein kya maan kar chale?',
    'Try another test': 'Ek aur test try karo',
    'Your field note': 'Apna note likho',
    'What changed? What would you test next?': 'Kya badla? Agli baar kya test karoge?',
    'See the case files →': 'Raaz ki files dekho →',
    'Reading A saved. Now change one control and save B.': 'Reading A save ho gayi. Ab sirf ek setting badlo aur B save karo.',
    'Save a starting reading as A first.': 'Pehle shuru ki reading A mein save karo.',
    'Both setups are identical. Change one control to test its effect.':
      'Dono setups ek jaise hain. Ek setting badlo aur uska asar dekho.',
    'More than one control changed. Keep the other settings from A fixed and try B again.':
      'Ek se zyada settings badli hain. A ki baaki settings same rakho aur B phir se try karo.',
    'Fair comparison. Neither trial hits the target yet. Try another setting on that same control.':
      'Comparison sahi hai. Abhi koi reading target tak nahi pahunchi. Usi control ki doosri value try karo.',
    'Reel tested. Compare the two readings and see whether another setting can hit the same target.':
      'Reel test ho gayi. Dono readings compare karo. Kya ek aur setting se wahi target milega?',
    'This reel is already tested. Your verified pair stays in the notebook.':
      'Yeh reel pehle hi test ho gayi. Tumhari checked readings notebook mein saved hain.',
    'Can I prove what happened with two readings?': 'Kya do readings se pata chal sakta hai ki kya hua?',
    'Test a reel': 'Reel ka test karo',
    'Record a starting reading.': 'Pehli reading record karo.',
    'Save the first instrument setting as A.': 'Instrument ka pehla setup A mein save karo.',
    'Change one control.': 'Sirf ek setting badlo.',
    'Save the new result as B. Compare the readings in the evidence table.':
      'Naya result B mein save karo. Table mein dono readings compare karo.',
    'Open a case file.': 'Ek case file kholo.',
    'Use a tested pair of readings from each of the two linked reels to explain what happened.':
      'Dono linked reels ki test readings se batao ki kya hua.',
    'Out': 'Bahar', 'In': 'Andar', 'Off': 'Band', 'On': 'Chalu',
    'Wood': 'Lakdi', 'Glass': 'Kaanch', 'Aluminium': 'Aluminium',
    'Mirror': 'Aaina', 'Outside': 'Bahar', 'Glass  n = 1.50': 'Kaanch  n = 1.50',
    'Normal': 'Normal line', 'Slot empty': 'Slot khaali',
    'Light travels from left to right': 'Roshni left se right jaati hai',
    'Left': 'Baaya', 'Centre': 'Beech', 'Right': 'Daaya',
    'Gravity': 'Gravity', 'Floor push': 'Floor ka push', 'Lift': 'Lift',
    'Reference': 'Fixed clock', 'Adjustable': 'Adjust hone wali clock', '2 kg in': '2 kg wali cart',
    'Ring': 'Ring', 'Disk': 'Disk', 'Two slits': 'Do slits', 'Screen': 'Screen',
    'Sun centre': 'Suraj ka centre', 'Moon position': 'Chaand ki position',
    'Sideways and vertical miss shown at different scales': 'Horizontal aur vertical gaps ki scale alag hai',
    'Moon': 'Chaand', 'Direction to Sun': 'Suraj ki taraf',
    'Exaggerated tide shape': 'Tide ka shape bada karke', 'Hand: 33 °C': 'Haath: 33 °C',
    'Piston': 'Piston', 'Same number of particles': 'Particles ki ginti same hai',
    'Typical spread from centre': 'Centre se aam phailav', 'Sealed box': 'Band dibba',
    'All light reflects back': 'Saari roshni wapas reflect hoti hai',
    'Some light can leave': 'Kuch roshni bahar jaa sakti hai',
    'Escapes': 'Escape ho gaya', 'Hits the planet': 'Planet se takrata hai', 'Bound orbit': 'Band orbit'
  });

  const readings = {
    '° reflected from the leftward axis': '$1° baayi axis se reflected ray',
    '° critical angle': '$1° critical angle hai',
    '% hits the screen': '$1% roshni screen tak pahunchi',
    ' N scale reading': 'Scale par $1 N',
    ' N gravity': 'Gravity ka pull $1 N',
    ' s per swing': 'Har poore swing mein $1 s',
    '× the reference period': 'Fixed clock ke period ka $1×',
    ' m/s first cart': 'Pehli cart: $1 m/s',
    ' m/s second cart': 'Doosri cart: $1 m/s',
    ' s disk': 'Disk ko $1 s lage',
    ' s ring': 'Ring ko $1 s lage',
    ' s gap': 'Dono mein $1 s ka farq',
    '% combined amplitude': 'Dono ki mili amplitude $1%',
    ' m wavelength': 'Wavelength $1 m',
    ' swells per second': 'Har second $1 baar signal tez hua',
    ' Hz fundamental': 'Sabse neeche ki frequency $1 Hz',
    '× reference': 'Reference frequency ka $1×',
    ' mm bright-to-bright': 'Do bright bands mein $1 mm ka gap',
    ' mm to first dark band': 'Pehla dark band $1 mm door',
    '° centre separation': 'Centres ke beech $1°',
    '° from the Earth–Sun plane': 'Earth–Sun plane se $1°',
    ' energy in local gravity units': 'Local gravity units mein energy $1',
    ' combined amplitude': 'Mili hui tide amplitude $1',
    ' lunar contribution': 'Chaand ka hissa $1',
    ' °C thermometer': 'Thermometer par $1 °C',
    ' °C estimated at contact': 'Chhoote hi lagbhag $1 °C',
    ' kPa pressure': 'Pressure $1 kPa',
    ' mm typical sideways spread': 'Sideways phailav lagbhag $1 mm',
    ' s elapsed': '$1 s beet gaye',
    ' A current': 'Current $1 A',
    ' W power': 'Power $1 W',
    '° axis': 'Axis $1° par',
    ' m between clamps': 'Clamps ke beech $1 m'
  };
  const number = '([-+]?\\d+(?:\\.\\d+)?)';
  const literal = text => text.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
  for (const [suffix, copy] of Object.entries(readings)) rule(new RegExp('^' + number + literal(suffix) + '$'), copy);
  rule(/^Average frequency: (.+) Hz$/, 'Average frequency $1 Hz hai');
  rule(/^Waiting: (.+) kg$/, 'Ruki cart: $1 kg');
  rule(/^Same thermometer: (.+) °C$/, 'Wahi thermometer: $1 °C');
  rule(/^Open wall: (.+)$/, (_, colour) => 'Khuli deewar: ' + t(colour));
  rule(/^Left shadow: (.+)$/, (_, colour) => 'Baaya shadow: ' + t(colour));
  add({black:'kaala', blue:'neela', green:'hara', cyan:'cyan', red:'laal', magenta:'magenta', yellow:'peela', white:'safed'});
  rule(/^1 reel$/, '1 reel mili');
  rule(/^(\d+) reels$/, '$1 reels mili');
  rule(/^(\d+) \/ 2 readings$/, '$1 / 2 readings mili');
  rule(/^(\d+) \/ 8 original frames$/, '$1 / 8 pehle waale frames mile');
  rule(/^(.+) · Reel (\d+)$/, (_, topic, index) => t(topic) + ' · Reel ' + index);
  rule(/^(.+) diagram. The numerical readings have the same evidence\.$/, (_, title) =>
    t(title) + ' ka diagram. Wahi evidence numbers mein bhi diya hai.');
  rule(/^Controlled pair verified\. You have both readings for (.+)\.$/, (_, name) =>
    'Dono readings check ho gayin. Ab yeh case try karo: ' + t(name) + '.');
  rule(/^(.+) · (\d+) saved creatures · (\d+) saved planets · (\d+) \/ (\d+) reels tested$/,
    '$1 · $2 creatures aur $3 planets saved · $4 / $5 reels test ho gayin');

  const translated = {
    mirror: {
      title: 'Aaine ka light signal',
      lead: 'Ek aaina hai. Beam doosri direction mein laut rahi hai.',
      mission: 'Reflected ray ko +30° ke nishaan tak bhejo.',
      controls: ['Aati ray ki direction', 'Aaine ka tilt'],
      explain: 'Aaine ki normal line se dono angles naapoge toh woh barabar honge. Aaina 5° ghumao toh normal line bhi ghoomti hai aur reflected ray 10° mudti hai.',
      limits: 'Aaina flat aur ideal hai. Saari rays uske centre par milti hain.',
      next: 'Aaina 10° tilt karo. Kya emitter ki direction badal kar reflected angle phir se zero kar sakte ho?',
      source: 'OpenStax · Reflection ka rule'
    },
    fiber: {
      title: 'Mod par mudti roshni',
      lead: 'Beam kaanch ke andar atki lagti hai. Pata karo use andar kya rakhta hai.',
      mission: 'Incoming angle 45° rakh kar beam ko kaanch mein roko.',
      controls: ['Normal line se angle', 'Baahar ka refractive index'],
      explain: 'High index se low index mein jaate waqt ray normal se door mudti hai. Critical angle ke aage ray bahar nikal hi nahi paati. Optical fibre isi tarah roshni ko halke mod par guide karta hai.',
      limits: 'Sirf ek flat glass boundary hai. Total internal reflection se pehle, diagram mein bahar jaane wali ray dikhayi hai. Halki reflected ray nahi dikhayi.',
      next: 'Outside index 1.33 rakho. Sabse bada poora angle note karo jahan ray bahar jaati hai aur pehla angle jahan woh andar rehti hai.',
      source: 'OpenStax · Roshni ka poora reflection'
    },
    filters: {
      title: 'Teesra filter',
      lead: 'Do crossed filters se screen dark ho gayi. Kya ek aur filter se roshni badhegi?',
      mission: 'Pehle filter se nikli roshni ka kam se kam 24% screen tak pahunchao.',
      controls: ['Beech ka filter', 'Beech wale filter ki axis'],
      explain: 'Polarizer sirf apni axis ke along wala hissa jaane deta hai. Beech ka filter bachi hui roshni ko aakhri filter ki taraf align karta hai. Seedhe 90° cross hone ke bajaye, roshni do baar thodi-thodi kam hoti hai.',
      limits: 'Filters ideal hain. Brightness pehle filter se nikli roshni ke comparison mein di gayi hai.',
      next: 'Beech ka filter andar rakho aur 30° aur 60° compare karo. Dono readings barabar kyun hain?',
      source: 'OpenStax · Polarization aur teen filters ki photo'
    },
    shadows: {
      title: 'Neela padta shadow',
      lead: 'Ek kaala cutout safed deewar par rang-biranga nishaan chhodta hai.',
      mission: 'Baaya shadow neela banao aur khuli deewar ko magenta rakho.',
      controls: ['Laal lamp', 'Hara lamp', 'Neela lamp'],
      explain: 'Safed screen par alag-alag lights jud jaati hain. Cutout ek lamp ki roshni rok sakta hai, jabki baaki lamps ki roshni usi jagah tak pahunchti hai. Laal aur neeli roshni milkar magenta banati hain.',
      limits: 'Shadow patches overlap nahi karte. Lamps ki strength barabar hai aur display colours ideal hain. Rang ke naam se bhi wahi evidence milta hai.',
      next: 'Saare lamps phir se chalu karo. Ab batao baaki do patches mein kaunsa lamp block hua hai.',
      source: 'Exploratorium · Rang-birange shadows'
    },
    lift: {
      title: 'Lift mein gaya weight',
      lead: 'Pip scale par khada hai. Achanak uska weight lagbhag gayab lagta hai.',
      mission: 'Scale ki reading 6 N se neeche lao. Pip ka mass 60 kg ya usse zyada rehna chahiye.',
      controls: ['Pip ka mass', 'Lift ka acceleration'],
      explain: 'Scale floor ka upar wala push naapta hai. Jab Pip aur floor dono free fall ke kareeb neeche accelerate karte hain, floor ko Pip par lagbhag koi push nahi dena padta.',
      limits: 'Ek pal ka acceleration dikhaya hai. Upar ki direction positive hai. Model free fall tak jaata hai aur gravity fixed hai.',
      next: 'Mass same rakh kar kya scale par Pip ki normal reading ka bilkul double la sakte ho?',
      source: 'OpenStax · Normal force aur apparent weight'
    },
    clocks: {
      title: 'Wazan se befikr ghadi',
      lead: 'Ek bhaari bob aur ek halka bob time rakhte hain. Parts badal kar ek ghadi slow karo.',
      mission: 'Adjustable pendulum ka ek swing, 25 cm wale pendulum se teen guna lamba karo.',
      controls: ['Badalne wali length', 'Bob ka mass'],
      explain: 'Bhaari bob par gravity ka pull zyada hota hai, lekin usse accelerate karna bhi utna hi mushkil hota hai. Chhote swing ke liye period length ke square root ke saath badhta hai.',
      limits: 'Dono bobs point masses hain, strings halki hain aur swing 12° se shuru hota hai. Air drag nahi liya hai.',
      next: 'Same length par do aise masses dhoondo jinki time readings barabar hon.',
      source: 'OpenStax · Pendulum ka swing'
    },
    collision: {
      title: 'Cart ka chori hua push',
      lead: 'Ek cart achanak rukti hai aur usi pal doosri cart aage nikal jaati hai.',
      mission: 'Pehli cart ki speed dono directions mein 0.2 m/s se kam rakho. Doosri ko kam se kam 3.8 m/s se aage bhejo.',
      controls: ['Ruki cart ka mass', 'Bounce ki matra'],
      explain: 'Same mass wali carts ki seedhi, perfect bounce wali takkar mein velocities exchange hoti hain. Kam bounce mein bhi momentum conserve hota hai, lekin kuch kinetic energy motion se bahar chali jaati hai.',
      limits: 'Track seedha hai aur friction nahi hai. Pehli cart ka mass 2 kg aur aane ki speed 4 m/s hai.',
      next: 'Masses barabar rakho aur bounce zero karo. Ab dono carts ki relative speed kya hai?',
      source: 'OpenStax · Takkar ke types'
    },
    roll: {
      title: 'Ring aakhir kyun haari?',
      lead: 'Same mass ke do objects ek ramp par roll karte hain. Shape faisla karti hai.',
      mission: 'Ring ko solid disk ke kam se kam 0.27 s baad finish karao.',
      controls: ['Ramp ki dhalan', 'Track ki lambai'],
      explain: 'Ring ka zyada mass axis se door hai. Isliye uski energy ka zyada hissa ghoomne mein jaata hai aur ramp ke neeche badhne mein kam.',
      limits: 'Objects bina slip kiye roll karte hain. Dono ka mass aur radius same hai. Patli ring ka saara mass edge par maana hai.',
      next: 'Kaunsa object har baar pehle pahunchta hai? Track ki length fixed rakh kar sabse kam aur sabse zyada dhalan try karo.',
      source: 'OpenStax · Roll karne ki physics'
    },
    quiet: {
      title: 'Do speakers ke beech sannata',
      lead: 'Dono speakers chalu hain, phir bhi kamre ka ek spot shaant hai.',
      mission: 'Dono speakers chalu rakh kar combined amplitude 7% se kam karo.',
      controls: ['Speaker B se extra distance', 'Dono ki frequency'],
      explain: 'Dono waves ek doosre mein add hoti hain. Aadhi wavelength ki extra distance par ek wave ka peak doosri ke trough par aata hai. Barabar signals us spot par cancel ho jaate hain, baaki jagah strong reh sakte hain.',
      limits: 'Dono sources ka phase taal mein hai aur listener tak equal amplitude pahunchti hai. Reflections nahi hain. Teen traces ek cycle ka phase compare karti hain.',
      next: 'Extra distance 1½ wavelength rakho. Kya ek aur shaant spot milta hai?',
      source: 'PhET · Waves ka interference'
    },
    beats: {
      title: 'Teesri dhadkan',
      lead: 'Do steady signals milkar ek pulse banate hain jo alag se kisi mein nahi hai.',
      mission: 'Mili hui trace ko har second bilkul teen baar tez karao.',
      controls: ['Signal A', 'Signal B'],
      explain: 'Tez wave dheemi wave ko dheere-dheere pichhe chhodti hai. Jab peaks phir milti hain toh sound strong hoti hai. Dono frequencies ka farq batata hai yeh har second kitni baar hoga.',
      limits: 'Dono waves ki amplitude equal hai. Trace ek second ka envelope dikhati hai. Andar ki tez wave ko padhne layak banane ke liye uski drawing mein kam cycles hain.',
      next: 'Signal B ko A se neeche rakho. Wahi teen pulses per second la sakte ho?',
      source: 'OpenStax · Beats kaise banti hain'
    },
    string: {
      title: 'String ki ek octave ki chhalaang',
      lead: 'Ek hi string, same motai. Frequency double karne ke do tareeqe.',
      mission: 'Reference frequency ke double tak pahucho. 3% tak ka farq chalega.',
      controls: ['Vibrate karti string ki length', 'Tension'],
      explain: 'Sabse low mode mein clamps ke beech aadhi wavelength fit hoti hai. Length aadhi karne se frequency double hoti hai. Length same rakho toh chaar guna tension chahiye, kyunki wave speed tension ke square root ke saath badhti hai.',
      limits: 'String ideal aur tani hui hai. Har metre mein mass fixed hai. Diagram slow hai aur bina sound ke chalta hai.',
      next: 'Reset karo aur sirf tension badal kar wahi reading lao.',
      source: 'OpenStax · Standing waves aur resonance'
    },
    slits: {
      title: 'Do slits ke peechhe kaali lakeerein',
      lead: 'Do khuli slits stripes banati hain. Zyada roshni aane se kuch stripes aur dark kyun hoti hain?',
      mission: 'Paas wali bright stripes ko 10 mm door karo. 0.35 mm tak ka farq chalega.',
      controls: ['Wavelength', 'Slits ke beech ka gap'],
      explain: 'Har bright stripe par dono paths ka farq poori wavelengths mein aata hai. Beech mein ek peak doosri wave ke trough se milti hai aur intensity girti hai.',
      limits: 'Dono slits patli hain, un par barabar roshni padti hai aur screen 2 m door hai. Formula centre ke aas-paas kaam karta hai. Ek slit ka alag envelope diagram mein nahi hai.',
      next: 'Gap same rakh kar 450 nm se 650 nm par jao. Kaunsa rang zyada phailta hai?',
      source: 'OpenStax · Interference ka hisaab'
    },
    eclipse: {
      title: 'Dopahar jo dark hote-hote bachi',
      lead: 'Calendar mein new moon hai. Phir bhi aasmaan bright hai.',
      mission: 'Virtual observer ko Suraj aur Chaand ke centres ka gap 0.22° ya usse kam dikhao.',
      controls: ['New moon se Chaand ka angle', 'Orbital node se new moon ka offset'],
      explain: 'New moon par Chaand longitude mein Suraj ke line mein hota hai. Uski orbit tilted hai, toh woh aasmaan mein Suraj ke upar ya neeche se ja sakta hai. Eclipse season mein new moon us crossing ke kareeb aata hai.',
      limits: 'Earth ke centre se simplified view hai. Dono discs ka apparent size fixed hai. Parallax aur eclipse ke exact timing ko nahi liya hai.',
      next: '180° par doosra node try karo. New moon se zara hat kar dekho alignment kitni jaldi toot jaata hai.',
      source: 'NASA · Eclipse kyun hota hai?'
    },
    orbit: {
      title: 'Sideways gira, par kabhi takraya nahi',
      lead: 'Spacecraft lagataar gir sakta hai, bina planet ke kareeb aaye.',
      mission: 'Escape speed ke paas pehli setting dhoondo jahan spacecraft wapas na aaye.',
      controls: ['Speed / local circular speed', 'Launch ki doori'],
      explain: 'Circular orbit mein craft jab girta hai, planet ka surface bhi utni hi tezi se usse door curve hota hai. Thodi zyada speed mein bhi craft wapas aa sakta hai. Circular speed ke √2 guna par uske paas escape hone ki energy hoti hai.',
      limits: 'Akela spherical planet aur sideways launch. Launch ke baad atmosphere ya thrust nahi hai. Path screen ke edge par cut hota hai. Replay se time mat naapo.',
      next: 'Launch ki doori badlo. Kya escape ke liye speed ka ratio bhi badalta hai?',
      source: 'OpenStax · Satellite ki orbit aur energy'
    },
    tides: {
      title: 'Doosri taraf bhi high tide',
      lead: 'Chaand Earth ki ek taraf hai. Ideal ocean dono taraf ubharta hai.',
      mission: 'Chaand ko move kiye bina combined tide amplitude 0.60 se kam karo.',
      controls: ['Chaand ki doori', 'Chaand se Suraj ka angle'],
      explain: 'Chaand ka pull Earth ki paas wali side par zyada aur door wali side par centre se kam hai. Centre se compare karo toh dono taraf ka farq bahar ki taraf point karta hai. Suraj aur Chaand ke tide patterns right angle par kuch had tak cancel hote hain.',
      limits: 'Gehre global ocean ka equilibrium model hai. Bulges bade dikhaye hain. Asli tides ka time aur height coastline, basin ki depth aur Earth ki rotation par bhi depend karte hain.',
      next: 'Suraj ka angle fixed rakho aur Chaand ko 10% paas lao. Kya amplitude bhi sirf 10% badalti hai?',
      source: 'NOAA · Gravity aur tide ke do bulges'
    },
    touch: {
      title: 'Ek table, do temperatures?',
      lead: 'Thermometer par metal aur lakdi same hain. Garam haath ko dono alag lagte hain.',
      mission: 'Sample ko 22 °C par rakh kar chhoone ki estimated temperature ko 23 °C ya usse neeche lao.',
      controls: ['Sample ka material', 'Sample ka temperature'],
      explain: 'Haath ko apne andar se heat nikalti hui mehsoos hoti hai. Same temperature par aluminium lakdi se jaldi heat kheenchta hai, isliye woh zyada thanda lagta hai.',
      limits: 'Bade uniform objects ke first contact ka estimate hai. Coefficients example ke liye hain aur haath 33 °C par shuru hota hai. Air gaps, nami aur time se feel badal sakti hai.',
      next: 'Sample ko 3 °C garam karo. Chhoone ki temperature reading lakdi mein zyada badli ya aluminium mein?',
      source: 'Exploratorium · Thanda metal'
    },
    gas: {
      title: 'Palatkar push karta piston',
      lead: 'Band chamber khaali lagta hai. Pressure gauge kuch aur kehta hai.',
      mission: 'Gas ko garam kiye bina starting pressure double karke 200 kPa karo.',
      controls: ['Chamber ka volume', 'Gas ka temperature'],
      explain: 'Chhote chamber mein particles kam jagah mein move karte hain, toh deewar se zyada baar takrate hain. Same temperature par volume aadha karo toh pressure double hota hai.',
      limits: 'Ideal gas ki quantity fixed hai. Temperature setting slow compression dikhati hai jahan heat bahar jaa sakti hai. Moving dots sirf model samjhane ke liye hain.',
      next: 'Volume 60 mL rakho. Temperature badal kar 50 mL wala pressure la sakte ho? Pehle Kelvin reading predict karo.',
      source: 'PhET · Gas ki properties'
    },
    dye: {
      title: 'Gayab hota rang ka dhabbaa',
      lead: 'Kisi ne paani hilaya nahi. Phir bhi rang ka dhabbaa dheere-dheere phailta hai.',
      mission: 'Diffusivity same rakh kar phailav double karo, lagbhag 6.32 mm tak.',
      controls: ['Beeta hua time', 'Diffusivity'],
      explain: 'Molecules har direction mein bhatakte hain. Ek step kabhi pichhle step ka asar mita deta hai. Aam sideways distance time ke square root ke saath badhti hai. Double phailav ke liye chaar guna time chahiye.',
      limits: 'Rang ek point se chhoda hai. Liquid shaant hai, stirring, flow aur boundaries nahi hain. Curve ek line par concentration dikhati hai.',
      next: '20 s par diffusivity double karke dekho. Kya 40 s aur original diffusivity par bhi wahi phailav milta hai?',
      source: 'OpenStax · Molecules ka diffusion'
    },
    circuit: {
      title: 'Band dibbe ke andar resistor',
      lead: 'Dibba seal hai. Meters se pata laga sakte ho ki andar kya hai.',
      mission: 'Supply ko 6 V par rakh kar current bilkul 0.50 A karo.',
      controls: ['Voltage', 'Test resistance'],
      explain: 'Is resistor mein voltage aur current ka ratio same rehta hai. Isi ratio se dabba khole bina andar ka resistance naap sakte ho.',
      limits: 'Ideal DC supply aur ohmic resistor. Temperature se resistance nahi badalta. Yeh ek virtual circuit hai.',
      next: 'Jo resistance mila use same rakho. 0.75 A ke liye kitna voltage chahiye?',
      source: 'OpenStax · Ohm ka rule'
    }
  };

  for (const tape of tapes) {
    const copy = translated[tape.id];
    for (const field of ['title','lead','mission','explain','limits','next']) pair(tape[field], copy[field]);
    tape.controls.forEach((control, i) => pair(control.label, copy.controls[i]));
    pair(tape.source[1], copy.source);
    pair(...tape.hint.split('|'));
  }

  const caseCopy = {
    slits: {
      name: 'Film par khaali patti',
      scene: 'Film par dark band hai, jabki roshni do khule raaston se aayi. Ek hi raasta khula ho toh usi jagah film expose ho jaati hai.',
      question: 'Aage kaunsa idea test karna chahiye?',
      options: [
        'Dono waves aadhi cycle ke farq se pahunchti hain.',
        'Dono raaste kisi cheez ne block kar diye hain.',
        'Doosra raasta kholne se har jagah brightness double honi chahiye.'
      ],
      clue: 'Speaker ki readings yaad karo. Do waves ek doosre ko cancel kar sakti hain. Roshni bhi ek wave hai.',
      response: 'Ek slit ki peak doosri slit ke trough ke saath pahunch sakti hai. Khaali patti wali reel khul gayi.'
    },
    tides: {
      name: 'Paani ke do oonche nishaan',
      scene: 'Probe ke hisaab se Chaand ka pull Earth ki paas wali taraf zyada, aur door wali taraf kam hai. Centre ki reading un dono ke beech aati hai.',
      question: 'Centre ka pull ghata do. Chaand aur Earth ke beech ki line par kya bachta hai?',
      options: [
        'Dono arrows Chaand ki taraf point karte hain.',
        'Dono taraf arrows centre se bahar point karte hain.',
        'Earth gol hai, toh dono readings zero ho jaati hain.'
      ],
      clue: 'Har reading ko centre se compare karo, jaise tumne instrument ki readings ko jodi mein compare kiya tha.',
      response: 'Paas wali side centre se aage khinchti hai. Door wali side centre se pichhe rehti hai. Dono differences centre se bahar point karte hain.'
    },
    circuit: {
      name: 'Bina label ka dibba',
      scene: 'Technician ne same device par 6 V mein 0.50 A aur 9 V mein 0.75 A dekha. Andar ka label chhupa hai.',
      question: 'Kaunsa pattern dikhata hai ki resistance fixed hai?',
      options: [
        'Volts mein se amps ghatao. Dono answers barabar hain.',
        'Dono trials mein current same hai.',
        'Volts ko amps se divide karo. Dono trials mein 12 Ω milta hai.'
      ],
      clue: 'Ek reading ke saath doosri reading badalti hai. Check karo dono rows mein kaunsa relationship same rehta hai.',
      response: 'Dono voltage-to-current ratios barabar hain. Isi reading se chhupe resistor ko pehchaano.'
    }
  };
  for (const file of files) {
    const copy = caseCopy[file.id];
    pair(file.name, 'Case file · ' + copy.name);
    pair(file.name.replace('Case file · ', ''), copy.name);
    for (const field of ['scene','question','clue','response']) pair(file[field], copy[field]);
    file.options.forEach((option, i) => pair(option, copy.options[i]));
  }

  const originalCopy = [
    ['Gayab hota','dot','Aankh ka blind spot dhoondo aur dekho light kahan padti hai.','Gayab dot'],
    ['Deewar ke peechhe','ka sikka','Paani ka level badal kar chhupa sikka dikhao.','Chhupa sikka'],
    ['Ulti dikhne wali','cycle','Recording ko ek-ek frame aage badhao.','Ulti cycle'],
    ['Mere kamre mein','ek giant','Aadhe metre ke actor se do metre ka shadow banao.','Bada shadow'],
    ['Jhooth bolta','kamra','Claps ki madad se anjaan deewar ki doori naapo.','Echo ka kamra'],
    ['Na doobne wala','parcel','Hull ya paani badal kar cargo ko sukha rakho.','Cargo ki naav'],
    ['Ek ungli,','ek car','Lever se kam force lagao aur dekho haath ko kitna zyada chalna padta hai.','Car uthao'],
    ['Dikhayi na dene','wala planet','Brightness ki trace se anjaan planet ka pata lagao.','Chhupa planet']
  ];
  original.forEach(([, title,, description], i) => {
    const [lead, emphasis, summary, short] = originalCopy[i];
    const story = ShowNotes.stories[i];
    pair(title, lead + ' ' + emphasis);
    pair(story[0] + ' ', lead);
    pair(story[1], emphasis);
    pair(story[3], short);
    pair(description, summary);
  });

  add({
    'The missing': 'Gum hui',
    'For my little brother': 'Mere chhote bhai ke liye',
    'Join with code': 'Code se join karo',
    'Create a code': 'Code banao',
    'Surprise me': 'Random reel dikhao',
    'Final reel': 'Aakhri reel',
    'Science films': 'Science ki reels',
    'Clue found': 'Clue mil gaya',
    'Choose challenge': 'Challenge chuno',
    'Experiment diagram': 'Experiment ka diagram',
    'Reset': 'Phir se shuru karo',
    'Studio B': 'Studio B',
    'Blind spot model': 'Blind spot ka model',
    'Blind spot': 'Aankh ka blind spot',
    'Rim camera': 'Cup ke rim ka camera',
    'Six spokes': 'Chhe spokes',
    'Projection table': 'Shadow ki table',
    'Pulse recorder': 'Pulse ka recorder',
    'Flotation tank': 'Tairaane ka tank',
    'Test rig': 'Test setup',
    'Transit recorder': 'Transit ka recorder',
    'Hide ray': 'Ray chhupao',
    'Trace ray': 'Ray ka path dekho',
    'Ping': 'Ping bhejo',
    'Back': 'Wapas',
    'Make code & link': 'Code aur link banao',
    'Try again': 'Phir try karo',
    'Move the eye': 'Aankh move karo',
    'Still there': 'Abhi bhi dikh raha hai',
    'It vanished': 'Gayab ho gaya',
    'Match result': 'Result match karo',
    'Capture frame': 'Frame save karo',
    'Check replay': 'Replay check karo',
    'Check echo': 'Echo check karo',
    'Check model': 'Model check karo',
    'Test my idea': 'Apna idea test karo',
    'Replace pin': 'Naya pin lagao',
    'Pin reading': 'Reading pin karo',
    'Hint': 'Clue',
    'Draw the actor': 'Actor draw karo',
    'Field notes': 'Experiment ke notes',
    'Challenge someone': 'Kisi ko challenge bhejo',
    'Remix': 'Naya setup',
    'Play': 'Chalao',
    'Pause': 'Roko',
    'Pinned': 'Pin ki hui reading',
    'Swap': 'Swap karo',
    'Remove': 'Hatao',
    'Target matched': 'Target match ho gaya',
    'A tabletop actor': 'Table par actor',
    'A gap in your view': 'Nazar mein ek khaali jagah',
    'The dot stayed visible': 'Dot dikhta raha',
    'Evidence fits': 'Evidence match ho gaya',
    'Replay the shot': 'Shot phir se dekho',
    'Make one back': 'Jawab mein challenge banao',
    'Assemble clues': 'Clues jodo',
    'Another reel': 'Doosri reel',
    'What does it say?': 'Isme kya likha hai?',
    'Unlock': 'Kholo',
    'Reverse the strip': 'Strip ulat do',
    'Play the final reel': 'Aakhri reel chalao',
    'Try it here': 'Yahan try karo',
    'Compare your result': 'Apna result compare karo',
    'Compare': 'Compare karo',
    'Where does this happen?': 'Yeh kahan hota hai?',
    'Saved with your notebook': 'Notebook mein save hoga',
    'Guest experiment · readings are temporary': 'Guest experiment · readings temporary hain',
    'Join a friend’s experiment': 'Dost ka experiment join karo',
    'Type the code they sent. Once this game is open, joining works offline too.':
      'Dost ka code likho. Game ek baar khul jaaye toh offline bhi join kar sakte ho.',
    'Experiment code': 'Experiment ka code',
    'Nine characters after DU. Hyphens and spaces are optional.':
      'DU ke baad waale 9 characters likho. Hyphen aur space optional hain.',
    'Join experiment': 'Experiment join karo',
    'That code has a typo or is incomplete. Check all nine characters after DU.':
      'Code mein typo hai ya code adhoora hai. DU ke baad saare 9 characters check karo.',
    'Choose the experiment': 'Experiment chuno',
    'Pick a machine. You’ll set its controls and choose what your friend has to match.':
      'Machine chuno. Settings adjust karo aur decide karo dost ko kya match karna hai.',
    'Pass the challenge': 'Challenge bhejo',
    'They can join with the code, or use the link below.': 'Dost code ya neeche ke link se join kar sakta hai.',
    'Join code': 'Join karne ka code',
    'Copy code': 'Code copy karo',
    'Send code and link…': 'Code aur link bhejo…',
    'Challenge link': 'Challenge ka link',
    'Copy link': 'Link copy karo',
    'Pass this device': 'Yeh device dost ko do',
    'Ready to send.': 'Bhejne ke liye ready hai.',
    'Copy the code or link to send it.': 'Bhejne ke liye code ya link copy karo.',
    'Code copied.': 'Code copy ho gaya.',
    'Code selected. Use Copy on your device.': 'Code select ho gaya. Apne device ka Copy use karo.',
    'Link copied.': 'Link copy ho gaya.',
    'Link selected. Use Copy on your device.': 'Link select ho gaya. Apne device ka Copy use karo.',
    'Unknown film. Returning to your last take.': 'Yeh reel nahi mili. Pichhle take par wapas jaa rahe hain.',
    'THE LOST FOOTAGE': 'GUM HUI FOOTAGE',
    'DIRECTOR’S CUT': 'DIRECTOR KA CUT',
    'A CHALLENGE FOR YOU': 'TUMHARE LIYE CHALLENGE',
    'Gap': 'Doori',
    'Eye distance': 'Aankh ki doori',
    'Dot': 'Dot',
    'Broken line': 'Tooti line',
    'Open eye': 'Khuli aankh',
    'Eye position': 'Aankh ki position',
    'Spin': 'Ghoomne ki speed',
    'Camera': 'Camera',
    'Paint one spoke': 'Ek spoke rang do',
    'Lamp to puppet': 'Lamp se puppet',
    'Lamp to wall': 'Lamp se deewar',
    'Right wall': 'Daayi deewar',
    'Left wall': 'Baayi deewar',
    'Air temperature': 'Hawa ka temperature',
    'Hull base': 'Hull ka base',
    '10 g blocks': '10 g ke blocks',
    'Liquid': 'Liquid',
    'Water': 'Paani',
    'Brine': 'Namak wala paani',
    'Effort arm': 'Force waali arm',
    'Push': 'Dakka',
    'Load': 'Load',
    'Box': 'Dibba',
    'Car': 'Car',
    'Radius': 'Radius',
    'Orbit': 'Orbit',
    'Studio depth': 'Studio ki gehraai',
    'Lamp to cutout': 'Lamp se cutout',
    'Real spin': 'Asli rotation',
    'Spacing': 'Beech ki doori',
    'Model gap': 'Model ka gap',
    'FIX HERE': 'YAHAAN DEKHO',
    'Cross and target.': 'Cross aur target.',
    'Clap echo': 'Taali ki echo',
    'Shadow': 'Shadow',
    'Film': 'Film',
    'Visible': 'Dikh raha hai',
    'Half step': 'Aadha step',
    'Tagged': 'Spoke par nishaan',
    'Plain': 'Bina nishaan',
    'On target': 'Target par hai',
    'Outside blind spot': 'Blind spot ke bahar',
    'Star visible': 'Star dikh raha hai',
    'Star hidden': 'Star chhupa hai',
    'EYE MODEL': 'AANKH KA MODEL',
    'On the retina': 'Retina par',
    'CUTAWAY': 'ANDAAR KA VIEW',
    'EYE VIEW': 'AANKH SE VIEW',
    'Rim blocks star': 'Rim ke peechhe star',
    'REAL WHEEL': 'ASLI PAHIYA',
    'CAMERA': 'CAMERA',
    'SIDE VIEW': 'SIDE SE VIEW',
    'ON SCREEN': 'SCREEN PAR',
    'Afloat': 'Tair raha hai',
    'Flooded': 'Paani bhar gaya',
    'ARM LENGTHS NOT TO SCALE': 'ARM KI LAMBAI SCALE PAR NAHI HAI',
    'Record': 'Record',
    'Yours': 'Tumhara',
    'BEHIND THE SCREEN': 'SCREEN KE PEECHHE',
    'turns/s': 'chakkar/s',
    'days': 'din',
    '% of star': 'star ka %',
    'Balanced': 'Balance ho gaya',
    'Load lifts': 'Load uthta hai',
    'Load stays down': 'Load neeche rehta hai',
    '12 fps captured': '12 fps frame save hua',
    'Exploratorium · Blind Spot': 'Exploratorium · Aankh ka blind spot',
    'PhET · Bending Light': 'PhET · Mudti hui roshni',
    'TU Delft · Sampling and aliasing': 'TU Delft · Sampling aur aliasing',
    'Exploratorium · Shadow Skyline': 'Exploratorium · Shadow ki skyline',
    'OpenStax · Speed of Sound': 'OpenStax · Sound ki speed',
    'OpenStax · Archimedes’ Principle': 'OpenStax · Archimedes ka principle',
    'OpenStax · Simple Machines': 'OpenStax · Seedhi-saadi machines',
    'NASA · What’s a transit?': 'NASA · Transit kya hai?'
  });
  rule(/^(\d+) \/ 8 clues$/, '$1 / 8 clues mile');
  rule(/^(\d+) \/ 8 frames$/, '$1 / 8 frames mile');
  rule(/^Take (\d+)$/, 'Take $1');
  rule(/^Try take (\d+)$/, 'Take $1 try karo');
  rule(/^\+1 frame$/, '+1 frame aage');
  rule(/^Remix · (.+)$/, 'Naya setup · $1');
  rule(/^CLUE (\d+) · (.+)$/, 'CLUE $1 · $2');
  rule(/^Increase (.+) by (.+)$/, (_, label, step) => t(label) + ' ' + step + ' badhao');
  rule(/^Decrease (.+) by (.+)$/, (_, label, step) => t(label) + ' ' + step + ' ghatao');
  rule(/^REEL (\d+) \/ 08 {2}· {2}(.+)$/, (_, index, topic) => {
    const topics = {VISION:'NAZAR', LIGHT:'ROSHNI', SAMPLING:'SAMPLING', SHADOWS:'SHADOWS',
      SOUND:'AAWAAZ', BUOYANCY:'TAIRNA', LEVERS:'LEVERS', ASTRONOMY:'ANTARIKSH'};
    return 'REEL ' + index + ' / 08 · ' + (topics[topic] ?? topic);
  });
  rule(/^(.+) turns\/s$/, '$1 chakkar/s');
  rule(/^(.+) days$/, '$1 din');
  rule(/^Rim offset (.+) cm$/, 'Rim se offset $1 cm');
  rule(/^Nearest spoke {2}still$/, 'Sabse paas wala spoke ruka dikhta hai');
  rule(/^Nearest spoke {2}±30° per frame$/, 'Paas wala spoke har frame mein ±30°');
  rule(/^Nearest spoke {2}(.+) turns\/s backwards$/, 'Paas wala spoke peeche: $1 chakkar/s');
  rule(/^Nearest spoke {2}(.+) turns\/s forward$/, 'Paas wala spoke aage: $1 chakkar/s');
  rule(/^(.+) cm of water$/, 'Paani $1 cm gehra');
  rule(/^Model at (.+) cm$/, 'Model $1 cm par');
  rule(/^Shadow {2}(.+)$/, 'Shadow $1');
  rule(/^Prediction {2}(.+) ms$/, 'Prediction $1 ms');
  rule(/^Travelling {2}(.+) ms$/, 'Pulse raaste mein: $1 ms');
  rule(/^Return {2}(.+) ms$/, 'Echo wapas: $1 ms');
  rule(/^(.+) g on board$/, 'Naav par $1 g');
  rule(/^(.+) cm dry$/, 'Sukha rim $1 cm');
  rule(/^Floods at (.+) g$/, '$1 g par paani bharega');
  rule(/^Travel needed (.+) cm$/, 'Haath ki travel $1 cm chahiye');
  rule(/^Push (.+) vs 0\.80 N·m$/, 'Tumhara torque $1, load 0.80 N·m');
  rule(/^Recorded dip (.+)%$/, 'Record mein dip $1%');
  rule(/^Your dip (.+)%$/, 'Tumhara dip $1%');
  rule(/^Observed dips at days 1 and (\d+)\.$/, 'Din 1 aur $1 par dips dikhe.');
  rule(/^Wall at (.+) m$/, 'Deewar $1 m par');
  rule(/^Day (.+)$/, 'Din $1');
  rule(/^Reading \((.+)\)$/, 'Tumhari reading ($1)');
  rule(/^Uncertainty \(±\)$/, 'Kitna farq ho sakta hai? (±)');
})();
