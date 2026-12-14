# Zian & Tahseen · The Akdh

An interactive, animated wedding invitation in blush, ivory and silver. Its look follows the reference photos: a cherry-blossom hall with crystal strands, a silver-foil card with roses, satin, pearls, a glass ginkgo leaf and a floral arch. It's a single static page with no build step, hosted on GitHub Pages. All artwork is drawn in code, so there are no image files to manage.

## What guests see

1. **Envelope page.** A pearl-blush envelope sealed with a rose-gold Z & T wax seal on satin ribbon, set in a soft-focus cherry-blossom hall with crystal strands, sheer drapes and twinkling lights. Tapping the seal makes it fade away, the flap opens, the letter rises, and the music begins.
2. **Card page.** A die-cut card with a silver double border, a filigree crest and embossed roses rises in on satin, beside pearls and a glass ginkgo leaf. The names write themselves in dusty-rose calligraphy. Scrolling down shows:
   - **Countdown.** A live countdown on a small foil-edged card.
   - **Venue.** Venue details inside a floral arch with a sheer swag, with Maps, Directions and Add to Calendar buttons, then a closing line from the families.

There's an English / বাংলা toggle at the top right. A link can also open in Bangla directly: `.../?lang=bn`.

## Files

```
index.html          page structure
css/style.css       all styling
js/content.js       ← ALL TEXT (English + Bangla), date/time, venue
js/art.js           every illustration, generated as SVG
js/fx.js            falling petals and drifting fairy lights (canvas)
js/main.js          envelope, card animation, language, countdown, music
assets/audio/       put the music file here
assets/og-image.jpg the preview image shown when the link is shared
```

## Add the music

Save your track as **`assets/audio/music.mp3`**. It starts when the seal is tapped, and guests can pause it with the round button at the bottom right. Until the file is there, the music button simply stays hidden.

Keep it under ~5 MB, so it starts quickly on mobile data. A 128 kbps MP3 is plenty.

## Change any text

Edit `js/content.js`. Each line has an English (`en`) and a Bangla (`bn`) version, and `<br>` forces a line break. The date, time and venue used by the countdown and calendar buttons are in `window.EVENT` at the top of that file.

## Put it online (GitHub Pages)

1. Create a new **public** repository on GitHub (e.g. `zian-tahseen`).
2. Upload everything in this folder **except** `ref-images/` and `reference.txt` (you can delete those). Keep `.nojekyll`.
3. In the repository, open **Settings → Pages → Build and deployment**. Choose **Deploy from a branch**, set it to `main` and `/ (root)`, and save.
4. After a minute the card is live at `https://<your-username>.github.io/zian-tahseen/`.

**Link preview (WhatsApp etc.):** after it's live, open `index.html` and change
`<meta property="og:image" content="assets/og-image.jpg">` to the full address, e.g.
`https://<your-username>.github.io/zian-tahseen/assets/og-image.jpg`.
WhatsApp only shows the preview image when the link is a full one.

## Preview locally

Double-click `index.html`. It opens in your browser and works as-is. You'll need an internet connection, because fonts and the animation library load from CDNs.

## Notes

- It's built mobile-first and tested at phone (390×844) and desktop (1440×900) sizes.
- It respects "reduce motion" settings: the content is the same, with calmer motion.
- If the animation library ever fails to load, every section still shows, without the animation.
