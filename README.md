# Fayyaz & Mahreen · A Kantha

A wedding invitation for **S.M. Fayyaz Amin** and **Mahreen Fatima Islam**, told as a nakshi kantha that is stitched in front of you.

**Live:** [fayaazwedsmahreen.fahadmahmud.com](https://fayaazwedsmahreen.fahadmahmud.com)

In Bengali homes, the stories that matter are stitched into a kantha. This invitation follows one red thread across a single piece of cloth, with one continuous camera and no cuts: from the guest's name, to the groom in London, across the river to the bride in Dhaka, to the knot that ties them, and on to every celebration.

## What happens on the page

- **Opening.** Velvet doors open on a gold medallion that is stitched as the page loads. A needle then stitches *Bismillah* and the guest's own name in satin stitch.
- **The couple.** Each portrait is first embroidered line by line, then dissolves from thread into a living painting that breathes, blinks, shifts its weight and turns to look at the other.
- **The celebrations.** Each event has its own scene before its card is laid on the cloth like an appliqué patch:
  - **Mehndi:** the needle becomes a henna cone and pipes a design onto a hand.
  - **Gaye Holud:** turmeric is ground on a shil-pata and smeared across the cloth.
  - **Wedding:** the first look in the mirror, *mukh dekha*.
  - **Reception:** night falls and strings of lights come on one by one.
- **Touch.** Tap the cloth to draw mehndi, throw turmeric and marigolds, shower rose petals or light up the evening.
- **Last page.** The couple stand together inside a stitched heart, with a countdown whose digits are re-stitched by the needle as they change.
- **Keepsake.** Guests can save a finished invitation card as an image.

## Personal invitations

Every link can carry the guest's name and the celebrations they are invited to:

```
https://fayaazwedsmahreen.fahadmahmud.com/?to=Karim-Chacha&e=hwr
```

| Code | Celebration |
| --- | --- |
| `m` | Mehndi, 7 January 2027 |
| `h` | Gaye Holud, 8 January 2027 |
| `w` | Wedding, 11 January 2027 |
| `r` | Reception (Boubhat), 14 January 2027 |

Leaving out `e` invites the guest to everything. The **Share** button on the page builds these links without typing them by hand.

## How it is built

No framework and no build step. Plain HTML, CSS and JavaScript modules:

| File | Role |
| --- | --- |
| `js/kantha.js` | Woven cotton, running stitches, satin-stitch lettering and motifs, the needle and its thread |
| `js/portrait.js` | WebGL shader that brings the painted portraits to life |
| `js/scenes.js` | The four celebration scenes |
| `js/main.js` | The story, the camera, the event cards, sharing and the keepsake card |

Smooth scrolling uses [Lenis](https://github.com/darkroomengineering/lenis). Fonts are Cormorant Garamond, Pinyon Script and Amiri from Google Fonts.

## Run it locally

```bash
python3 -m http.server 5173
```

Then open `http://localhost:5173/?to=Your-Name`.

## Deploy

Hosted on Cloudflare Pages. `deploy.sh` copies the site into `dist/`, stamps a version on every script and stylesheet, and uploads it:

```bash
./deploy.sh
```

---

Designed and built by [Fahad Mahmud](https://fahadmahmud.com).
