# Quantum+ Make-it apps (projects 16-21)

These are 5 simple tablet apps for the Quantum+ hands-on session. In each one, 2 students make something real (paper, clay or sound), and the tablet brings it to life.
They use plain HTML and JavaScript, so there is nothing to install or build.

| # | App | Students make | The tablet |
|---|-----|---------------|------------|
| 16 | `draw-game.html` | A maze on paper (black walls, red lava, blue water, green goal) | Reads the photo and turns it into a playable level |
| 17 | `code-tuktuk.html` | Code (no typing): tap blocks ▶ Forward, ↰↱ Turn, 🔁 Repeat, 📯 Honk, 🚦 Wait for green | Drives a tuk-tuk through 10 Colombo levels (passengers, a cow, traffic lights, Lotus Tower). Shows the block that failed so students can debug. Gives 1-3 stars for short code. Level progress is saved on the tablet; 🔄 New players resets it |
| 18 | `colour-life.html` | A coloured lantern sheet or Perahera elephant sheet (print `lantern-sheet.html` / `elephant-sheet.html`) | LIVE colouring-to-3D AR (like WebAR-Coloring): tracks the black border (AR.js-style square marker), unwarps the paper into a texture with white balance, and wraps the student's actual colouring and patterns onto an animated Three.js lantern standing on the real paper (it rises, glows, spins, the tails sway, sparkles float). The Quiver-style elephant character uses `elephant-shape.js`, which holds ONE shape for both the printed outline and the 3D model. The model walks, flaps its ears and swings its tail, and when tapped it raises its trunk and trumpets. Choose 🏮 / 🐘 in the app, or open `colour-life.html?sheet=elephant`. |
| 19 | `paper-app.html` | 3 phone screens sketched on paper | Uses the photos and tap areas to make a clickable app prototype |
| 20 | `beat-board.html` | A beat on the printed grid (`beat-sheet.html`): colour boxes for thammattama, rabana, bell and clap | Scans the paper (same border tracking, `ar-core.js`), reads which boxes are coloured and plays the loop live with a glowing playhead on the real paper. Tempo + Lo-fi/Baila/Hype presets; lock the beat; tap boxes on screen to fix them |
| 21 | `doodle.html` | Doodles on the tablet screen (6 words, 20 seconds each) | A small neural network (`doodle-ai.js` + `doodle-model.bin`) guesses live while they draw and says its guesses out loud. It knows 40 things and runs fully offline. At the end it shows every doodle and what the AI thought |

`index.html` is the home screen that links to all the apps.

**Spin & Make (`spin.html`):** visitors pick who they are (Kids, Students, Family, Grandparents, Teachers, Quick visit) and spin a wheel. It lands on one of the apps and shows a task written for that group, with a Go button. A finished task earns a stamp in the maker passport, and 5 stamps make a Quantum+ Master Maker. The wheel prefers apps the team has not done yet. Volunteers can close a busy station so the wheel skips it. Tasks live in `TASKS` inside `spin.html`.

## Print pack (A4)
The two ready PDFs are in `print/`:
- **`Quantum+_Make-it_STUDENT-SHEETS_Black-and-White.pdf`** (14 pages, print in black and white): every sheet students draw or colour on.
  - 16: level sheet;
  - 17: nothing (everything is on the tablet);
  - 18: lantern + 10 characters;
  - 19: phone screens;
  - 20: beat sheet.
  - No words appear inside any black frame.
- **`Quantum+_Make-it_GUIDE_Colour.pdf`** (6 pages, print in colour): a volunteer set-up page plus one station card per app.

To rebuild them, open `print-pack.html?set=sheets` or `print-pack.html?set=guide` and print (headless Chrome `--print-to-pdf` works).

## Privacy
- The camera only points at paper and clay models.
- Nothing is uploaded: photos, recordings and videos stay in the browser, and only a saved file leaves the tablet.

## Live link
**https://harisshienee.github.io/quantum-plus-make-it/** (GitHub Pages, from the `main` branch of github.com/Harisshienee/quantum-plus-make-it). Every push to `main` updates the site.

## Put it on the tablets
The camera and microphone only work over **https**, so host the folder online once:

1. **GitHub Pages:** push this folder to a repository, then go to Settings → Pages → Deploy from branch.
   **Netlify Drop:** or drag the folder onto app.netlify.com/drop.
2. On each Android tablet, open the link in **Chrome**, then choose ⋮ → **Add to Home screen**.
3. Open each app once while on WiFi. After that the files are cached (`sw.js`) and the apps work offline.

## Test on a computer
```
python -m http.server 8765
```
Then open http://localhost:8765. Browsers treat localhost as secure, so the camera works there.

## Colour-to-Life sheet marks (do not remove)
Every colouring sheet has two machine-readable marks inside the frame. They are drawn by `sheet-marks.js` and contain no words.
- **Orientation:** a black square in the top-left corner. The app turns the sheet the right way up, so the sheet can lie any way round.
- **Character ID:** 4 small squares at the bottom, a binary ID (1 = lantern, 2-11 = the characters in `characters.js`). The app switches to the right character by itself.

Each sheet also has a QR code to the app, printed outside the frame.

## Libraries
- `vendor/three.min.js`: Three.js r128 (MIT). It is kept locally so the app works offline.
- `doodle-model.bin`: trained on 14,000 drawings per word from the [Quick, Draw! dataset](https://github.com/googlecreativelab/quickdraw-dataset) by Google (CC BY 4.0). The network is our own (3 conv layers, about 100k weights) and runs in plain JS.
- `vendor/qrcode.min.js`: qrcode-generator 1.4.4 (MIT), used for the QR codes in the print pack.

## Notes
- **Draw-Your-Game:** use thick markers on white paper. The photo can be taken at an angle, sideways or upside down: the app finds the black frame (or, on plain paper, the paper itself), shows 4 corner dots to check or drag, straightens the sheet, and turns it so the grey start arrow is top-left. Uneven light and shadows are evened out. If the start is in the wrong corner, use **⟳ Turn level**; **🖼 My drawing** shows the photo under the game. The **Try a sample level** button works without a camera.
- **Colour-to-Life:** the hexagon layout in `colour-life.html` (centre 0.5, 0.45; radius 0.33) must match `lantern-sheet.html`.
- **Beat Board:** use dark or bright markers; pale yellow is hard to read. If a box is misread, tap it on the small grid to fix it (this locks the beat).
- **Saved videos:** they are .mp4 where Chrome supports it, and .webm otherwise.
