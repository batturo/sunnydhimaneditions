# Sunny Dhiman Editions

Website for www.sunnydhimaneditions.com: fine-art luxury wedding photography by Sunny Dhiman.

Plain HTML, CSS and JavaScript, published with GitHub Pages from the `main` branch. No build step: edit a file, commit, and the site updates in about a minute.

## How the design works

- `styles.css` holds every style. Colours and fonts are set at the top (`--paper`, `--ink`, `--wine`, `--gold`, Playfair Display, Jost, Mrs Saint Delafield).
- `script.js` runs the 3D motion. Every effect is switched on by an HTML attribute:
  - `class="split"`: the split-screen hero at the top of each page. Two photo columns scroll in opposite directions and fold like 3D panels. Add or remove `<div class="split-tile">` photos to change them.
  - `data-ring`: the rotating 3D photo ring on the home page.
  - `data-fold`: the closing "book" call to action whose two photos open as you scroll.
  - `data-tilt`: a photo or card tilts towards the mouse with a light glare.
  - `data-reveal`: the element rises into place from depth when scrolled into view.
  - `data-depth="0.1"`: parallax; positive numbers move faster than the page, negative slower.
  - `data-lightbox="group"` with `data-full="images/…"`: opens the photo full screen, with arrows through its group.
- Visitors who turn on "reduce motion" in their system settings get the same design without the movement.

## Photos

- Full-size photos live in `images/` (2000px). Smaller copies with the same file name live in `images/thumbs/` (1000px on the long side). Add a new photo to both folders.
- In the HTML, each photo lists both sizes (`src` and `srcset`), so phones load the small copy and large screens the full one.

## Enquiry form

Paste your Formspree URL into `FORM_ENDPOINT` at the top of `script.js`. Until then the form opens the visitor's email app, addressed to info@lunaticstudio.ca.
