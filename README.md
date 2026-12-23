# Doodle Universe

**[Play Doodle Universe](https://harshit8138.github.io/doodle-universe/)** · **[Moon lab](https://harshit8138.github.io/doodle-universe/#moon)** · [Motion lab](https://harshit8138.github.io/doodle-universe/#motion) · [Weather drop](https://harshit8138.github.io/doodle-universe/#recovery) · [Try one live question](https://harshit8138.github.io/doodle-universe/#demo) · [Get the standalone index.html](index.html)

Draw a creature, give it wings or a parachute, and see which parts help under different laws. Start with Pip on Mars, or make a creature of your own.

Switch between **English** and **Hinglish** from the header. Hinglish uses English letters throughout. The lab saves your choice on this browser and keeps your experiment, creature, and notebook in place when you switch.

## Catch the Moon looking the same twice

In the **Moon lab**, move the Moon through a 29.5-day phase cycle. The orbit diagram shows which half the Sun lights, and the Earth view shows how much of that half we can see. Save two half-lit views and compare which side is bright in the diagram. Earth's shadow is involved in a lunar eclipse. During ordinary phases, what changes is how much of the sunlit half faces us.

The Moon lab's **Science trails** link to NASA footage and interactive PhET experiments. Try bending a light ray, follow a wave, or look for what happens to a star's brightness when a planet crosses in front of it. Each link has a question to take with you.

## Find a mass without a scale

Three carts have lost their labels. In the **Motion lab**, give an unmarked cart a known push for two seconds. Compare the slope of its velocity trace with the flat part after the push stops. Use the measured change in velocity and the force to work out the cart’s mass. Then test whether two different carts can accelerate at the same rate. The rail is level and frictionless, so the experiment isolates the push and the mass.

## Bring down a weather recorder

The bay is marked, but the wind can carry the recorder several metres past it. In **Weather drop**, start with a paper strip to find the wind direction. Test the recorder with its canopy packed and open, then use the drift you measured to choose a release point. The canopy slows the fall and can push the landing farther off target. The three sites give you different winds and bay widths. Readings and completed landings stay in your field report, so you can return later or replay the landing.

## Start with a hunch

If a spring pushes one falling ball sideways, does it hit the ground later? [Make a prediction and run both drops](https://harshit8138.github.io/doodle-universe/#demo). This one-question demo uses the same physics as the game.

The [Field quiz](https://harshit8138.github.io/doodle-universe/#quiz) deals 129 scenarios across nine topics before recycling questions. Say or write what you expect first. If you get stuck, a smaller counter-question helps you find the assumption to check. Then open the choices, compare with the live test, and revise how you would explain it to Pip. Correct predictions earn topic marks. Written explanations stay in your notebook.

Open **Journal → Start your own test** when a result raises a new question. Write down one change, one measurement, and what the result made you reconsider.

**Quick tour** is available on the first visit and in the footer. Its three stops take you to a jump with Pip, a controlled pair of drops, and a one-question experiment.

## Three things worth trying

1. **Race paper against a ball.** In the Drop bench, predict the winner of **Vacuum race**. Release both samples from 5 m and save the reading. Switch to **Add air** and repeat from the same height. What changed? Try 1 m and 8 m to see how the time gap depends on distance.
2. **Time two gravities.** Run **Change gravity** at 2 m and 8 m. Both wells are in vacuum. Divide the Moon-gravity time by the Earth-gravity time at each height. Is the ratio about the same?
3. **Catch a hidden wind.** In **Reverse the wind**, mark where you expect the left sheet to land, then look at both tracks. In **Mysteries**, use a falling object and the wind probe to work out which way an uncharted planet’s air moves.

The [Drop bench](https://harshit8138.github.io/doodle-universe/#bench) measures time to first contact, downward impact speed, and sideways drift. Its notebook keeps readings at different release heights so you can compare them later.

## Beyond the bench

- **Creature Lab** accepts mouse and touch drawings. Move and resize the body parts, then return to the field to test them.
- **Planet Lab** lets you change gravity, air density, wind, friction, temperature, and day length. Compare two planets, slow the test, or inspect the maths.
- **Missions and Mysteries** include 24 trials and eight worlds with hidden laws. The game also records 30 discoveries and your best jumps, falls, and slides. Share a mystery and let another player solve it with their own creature.

## Where the model meets the real experiment

Apollo 15 astronaut Dave Scott dropped a hammer and a feather together on the Moon. Their motion is easy to compare because the Moon has almost no atmosphere. [NASA’s Apollo 15 footage](https://science.nasa.gov/resource/the-apollo-15-hammer-feather-drop/)

In the game, drag grows with the square of speed relative to the air. Each drop sample uses a fixed ratio of effective drag area to mass. Real paper can tumble, so its drag changes as it turns. Planet Lab’s **Model notes** explain the other simplifications. [NASA Glenn’s drag equation](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/)

## Run your own copy

The repository’s `index.html` contains the game, artwork, and sounds. It can play by itself. To run the installable app locally, put `index.html`, `manifest.webmanifest`, `sw.js`, and both icon PNGs in one folder, then serve it with `python3 -m http.server 3000`. Visit `http://localhost:3000/`. The hosted app installs from the browser menu and works offline after the first successful load.

Use **Notebook & install** to set a local nickname, export a JSON save, or preview and import a notebook. Import keeps a previous copy on the device. Export a file before switching devices or clearing browser data. The app asks the browser for persistent storage only when you choose it. Mystery links carry the laws and note in the URL fragment. The nickname and quiz explanations stay out of those links.

## API decision

The game checks predictions with its simulator and runs its coaching prompts on the device. This lets a judge start immediately and keeps explanations available offline. Inception Labs documents free starter tokens with an account and API key. CodeCraft API advertises a free tier alongside paid plans and asks users to sign up and create a key. Public API documentation for the exact names NaraRouter and BluesMind could not be verified. A hosted coach would need a server to protect its key and a decision about where learner text goes. [Inception Labs quick start](https://docs.inceptionlabs.ai/get-started) · [CodeCraft API](https://codecraftapi.com/)
