# SCANSION

A watch read like a line of verse: the camera moves along a bench, part by part, until the watch is whole.

This is a finished website for a fictional mechanical watch brand. The person you are helping wants to make it their own. They are probably not a developer: do the technical steps yourself, speak in plain words, and show results instead of describing code.

**There is no build step.** `site/` is the website: plain HTML, CSS and JavaScript. Do not add a framework, a package manager or a bundler, and do not install anything on the computer. The only optional downloads are the helpers for the tools, and they stay inside this folder.

## Show the website

1. Is Node there (`node -v`, 18 or newer)? If not, go to 3.
2. In the Claude desktop app, start the preview called `website` (it is in `.claude/launch.json`). If that preview is not in the list, because this website is in a subfolder of the open folder or you work somewhere else, run `node tools/preview.mjs` in the background and open the address it prints in the built-in browser. If the port is taken, it uses the next free one. An address that already answers may be another copy of this website: use only the one that this folder's preview printed.
3. Without Node, open `site/index.html` directly in a browser (Mac: `open site/index.html`, Windows: `start site\index.html`). The film plays from a file too. That is enough to look at the website and to change its words and colors.
4. Look at it before you say it is ready: the page loads, the film moves when you scroll down and back up, and the browser console shows no errors. The check tool is not needed for this. Show the preview panel first and give the film a few seconds after each scroll. If the panel stays hidden, the browser saves work and the film moves only a step with each scroll: that is not a fault of the website. If you cannot see it move, say that instead of guessing.

Use one preview of this website at a time. Leave it running for the owner, and tell them how to come back: open the folder this file is in, by its name, and say "Show me my website". Next time the address can end in another number, so they should ask you instead of saving the address.

**The tools need Node.** Every command below that begins with `node` (the film, pictures, the check, the upload file) needs it. If it is missing, run `sh tools/get-node.sh` (Mac) or `powershell -ExecutionPolicy Bypass -File tools\get-node.ps1` (Windows). That puts Node into `tools/node/` in this folder, about 50 MB, and nothing on the computer. Then use the Node it names in place of `node`. Tell the owner in one sentence before you do it.

## What is where

| Place | What it is |
|---|---|
| `site/index.html` | every word on the page |
| `site/js/settings.js` | name, email, phone, form address, social links, the small line at the bottom |
| `site/css/site.css` | colors and fonts at the top (`:root`), then the sections in the order of the page |
| `site/js/site.js` | what this page does with the film and its controls |
| `site/js/film.js`, `site/js/form.js` | the film player and the form. Leave these two as they are |
| `site/images/` | the pictures |
| `site/film/` | the film as numbered pictures. Made by the tool, never edited by hand |
| `media/plan.json` | what the film of this website needs, and where its chapters are |
| `media/PROMPTS.md` | prompts for making your own film |
| `media-input/` | where the owner puts their own video or photos. Never published |
| `backups/` | earlier films and pictures. Never published |

The page from top to bottom:

- `#start`: the film with five verse lines and the five bars
- `.piece`: the name of the product and why
- `#editions`: three editions with live hands
- `.thin`: the side view and the thickness
- `#back`: the engraving tool and the technical list
- `#making`: how it is made
- `#questions`: five questions
- `#viewing`: the form
- `footer`: the last line

Pictures in `site/images/` (width × height). On phones the sides are usually cut first, so keep what matters near the middle unless the list says something else:

- `day.webp` (1440×1920), `midnight.webp` (1440×1920), `sand.webp` (1440×1920): three editions, same camera, straight from above. The hands are drawn on top by the page
- `side.webp` (1600×2000): the product lying flat, from the side, in the middle of the height. A headline stands at the top left, a sentence at the bottom right: keep both dark and calm
- `back.webp` (1600×2000): the back, straight from above, the product in the middle. The engraving runs around it

## The idea, and what to keep

The five lines of the film are five lines of verse. A bar stands over every stressed syllable and lights up in time, and the same five bars are the navigation inside the film.

- A verse line has two versions: the plain sentence (screen readers, search engines) and `data-scan` (what is drawn). Change both. `^` marks a stressed syllable, `·` splits a word: `data-scan="The ^bal·ance ^swings"`. Read the line aloud to find the stresses.
- The hands of the three watches are drawn over the pictures and show the visitor’s own time. They fit these three pictures (middle of the dial at 147, 190 of 300×400). When you replace the pictures with something that is not a watch, remove the `<svg data-hands>` elements and the sentence “all showing …”.
- The engraving is real text on a circle over `back.webp`. With another picture, change the circle in the `<svg>` of the section `#back`, or remove the tool.
- The first bar starts at 0.10 of the scroll: `edges` in `site/js/site.js` belongs to `stops` above it.
- On wide windows the film is taller than its place. `tilt` in `site/js/site.js` says which part is shown at each point of the scroll (0 = top, 100 = bottom). Set it again for a new film.

## Make it theirs

Ask only for what you cannot work out: the name of the business, what it sells, and how people reach it. Suggest the rest and let them correct you.

1. **Settings first**: `site/js/settings.js`. Set `note` to `''` as soon as the brand is real, and delete the line with `data-note` at the bottom of `index.html`.
2. **Then the words** in `site/index.html`, section by section, including `<title>`, the description, the `og:` lines, `aria-label` and `alt` texts, and the choices in the form. Search the whole `site/` folder for the old name at the end; there should be none left. The icon is `site/images/icon.svg`. The demonstration product is also in smaller places: labels, units, shapes drawn in the CSS, the choices of a list, the name of the form (`data-enquiry`). Files may keep their names. As long as an old picture stays, its description says what is really in it.
3. **Write like this page writes**: short, concrete, a little dry. No "elevate", "seamless", "unleash", no exclamation marks. Keep every heading about as long as the one it replaces (up to a fifth longer is fine), because the sizes were set for that length. The same goes for the name: with more than eight letters, make the largest one (the first screen, the footer) smaller until it fits.
4. **Only true things.** Do not invent prices, sizes, materials, reviews, awards, delivery times or effects. If something is not known, ask, or leave that line out and say so.
5. **Colors**: change the variables in `:root`. Text needs a contrast of at least 4.5 to 1 with what is behind it.
6. **Do not redesign.** Keep the layout, the type, the spacing and the movement unless they ask for a change. If a section does not fit their business, remove it together with its link in the navigation. Do not fill it with something invented. If they sell one thing where this page shows several, keep one and remove the choice, instead of repeating it. The page keeps working when a part is gone. Let the parts that stay use the free space, so that no half of the page is empty, and move pictures nobody uses any more to `backups/pictures/`. If a place needs a fact you do not have, take out that place.
7. Look at the result on a wide window and on a phone (390 px), from top to bottom.
8. When the page has changed, change this file too: the list of sections and pictures, and the first lines. Also the name in `README.md`. Next time you open the folder you start from here. (`brand` in `starter.json` stays: the check uses it to find leftovers.)

## Replace the film

The film is the big scene that moves when you scroll. It is one video, cut into pictures.

**What this website needs**: Straight forward along the bench, low and even, without a cut. About 15 seconds (4 to 60 works), wide 16:9, at least 1280 pixels wide, 1920×1080 is best, no sound needed.

- It starts like this: A long bench with the separate parts in one line and the finished product small at the far end.
- It ends like this: The finished product, very close.
- Where the product stands: Everything on the centre line of the bench. On the last picture the product fills the right two thirds.
- Background: A dark, quiet workshop with light from one side.
- Chapters: the whole bench · the first part · the second · the third · the fourth · the finished product · very close.

No video yet? `media/PROMPTS.md` has the prompts for making one.

1. Their video goes into `media-input/` (.mp4, .mov, .webm). One video, or two that continue each other, named `1-…` and `2-…`.
2. `node tools/media.mjs setup` gets the two helpers (ffmpeg and sharp) into `tools/media/`. Needed once, about 100 MB.
3. `node tools/media.mjs check` tells you whether the video fits. Repeat what it says in plain words. If a point is marked ✗, stop and explain what would fix it.
4. `node tools/media.mjs build` makes the film, usually in one to five minutes. The old film moves to `backups/`. What it was made from is written to `media/film-source.json`.
5. `node tools/media.mjs sheet` makes one picture with the whole film on it and its positions from 0 to 1. **Look at that picture.** Find where each chapter really happens in the new film and set them: `node tools/media.mjs chapters 0 0.3 …` (7 numbers for this website). This keeps the words and the film together. `sheet --from 0.4 --to 0.6` looks closer at a part. The sheets are in `media-check/` and are never published.
6. On phones only about half of the width fits. The build follows the busiest part and prints where it looks. Check it with `node tools/media.mjs sheet --phone`. If the product is cut off, build again with `--focus` (0 is the left edge, 1 the right edge; `--focus "0:0.5 1:0.7"` moves during the film). If the product is wider than a phone shows, use `--zoom 0.6`. The chapters stay as you set them.
7. Now read the words that stand on the film. They were written for the old one. Rewrite the lines that no longer match what you see. A line of words belongs to a piece of the scroll: `data-cue="0.2 0.35"` on its element, and `data-cue-tall` for phones and upright windows, where the words have their own place under or above the film. On computers the words stand on the picture: if the new film is darker, brighter or busier there, change the color of those words or lay a soft gradient behind them. Do not put a box around them.
8. Show them the result. `node tools/media.mjs restore` brings the previous film back at any time, and `restore original` the one this website came with. Only the film comes back, not the words.

Where the film stands and how large it is: `.screen canvas` in `site/css/site.css`, and once more for phones under `max-aspect-ratio: 4/5`. The tool cannot see everything: it does not notice when a part of the product leaves the picture or when a number is garbled. Look yourself.

Other options (`--from`, `--to`, `--reverse`, `--background`, `--whole`, `--zoom`) are explained when you run `node tools/media.mjs` alone.

## Replace a picture

Run `node tools/media.mjs setup` once (see above). Then `node tools/media.mjs picture media-input/photo.jpg site/images/name.webp` fits a photo into the place and size of an existing picture and keeps the old one in `backups/pictures/`. It keeps the busiest part of the photo; `--position left` (right, top, bottom, center) decides it yourself, `--whole` shows all of it, and `--background "#E4E1DA"` turns a plain background into exactly that color, for a photo that should melt into the page. A new file name gets the size of the photo, up to 1600 pixels wide, or the one you give with `--size 1600x2000`.

Look at every place on a computer, a tablet and a phone afterwards: the product is whole, and no words stand on it. If a picture needs it, change `object-position` in `site.css`. Then correct its description: `alt`, or `data-alt` where a button changes the picture. For places without a photo, `media/PROMPTS.md` has a prompt. `node tools/check.mjs` lists the pictures that are still from the demonstration. Replace them, or remove their section, before the website goes online.

## The form

Without an address the form only shows a message that this is a demonstration. With `email` in the settings it opens the visitor's own email program with the message written. With `form.endpoint` (from a form service the owner has an account with) it sends the message without leaving the page. Never put a password or a secret key into `site/`: everything in there is public.

This website takes no payments. If they want to sell, link the button to the shop or payment page they already have.

## Publish

1. `node tools/check.mjs` looks for missing files, leftovers and mistakes. Fix every ✗ and read out every !.
2. `node tools/pack.mjs` makes `website.zip` with only the website in it, without videos, backups or tools.
3. The owner uploads that one file to a hosting company of their choice, into the public folder of their website (at Hostinger: Websites, Create site, PHP/HTML website, Upload website files). Everything is static, so any web hosting works.
4. When the address is known, put it into the `og:image` line of `index.html` (the picture people see when the page is shared), and pack again.

Do not publish anything, buy anything or create an account yourself.

## Take care

- Never delete or overwrite the owner's own files. Everything in `media-input/` is theirs.
- Before a large change, copy `site/index.html` to `backups/`.
- People who ask their computer for less movement see still pictures. Keep that working, and keep the page readable without JavaScript.
