# Make your own film for DORMANCE

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "a bare cherry branch that flowers in a vase". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Studio still life photograph in a nearly black room. On a dark matt table stands one tall, heavy cylinder vase of smoked gray glass, half filled with water. In it stands [YOUR PRODUCT], before flowering: no leaves and no open flower at all, only small, tight, closed buds along the wood. The vase stands at 64 percent of the width, its foot is near the bottom edge. The plant rises from it and spreads very wide in an asymmetric ikebana gesture: one long arm sweeps up and far to the left through the upper third of the picture and ends at about 30 percent of the width, a second arm rises steeply. All of it and the whole vase are visible and very sharp. The lower left third of the picture is completely empty, dark and calm. One narrow cool light from the upper right draws the edges; everything else falls into soft black, background color #0C0A0C, no visible wall. 70mm lens, small aperture, realistic, very fine detail, 16:9. No people, no text, no logo.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
Edit the attached photograph: the same [YOUR PRODUCT] in the same vase eighteen days later, in full flower. Every bud has opened, and the flowers cover all arms up to the outermost tips. The wood, the vase, the water, the table, the framing and the camera are exactly the same, in exactly the same place. The light is a little warmer and softer and shows the petals. A few single petals lie on the dark table. The background stays the same soft black, the lower left third stays empty, dark and calm. Realistic, very fine detail, 16:9. No people, no text, no logo.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
Locked-off studio time-lapse, eighteen days in fifteen seconds. It opens exactly on the start picture and ends exactly on the end picture. The camera does not move at all: no zoom, no pan, no shake. The wood and the vase stay exactly in place. First only the light changes, very slowly, from cold to slightly warm. The small buds swell and take color. Then the first flowers open near the vase, and the bloom travels like a slow wave along the wood to the outermost tips, bud after bud, each flower unfolding its petals naturally and separately, until everything is in full flower. At the very end a few single petals come loose, fall slowly and land on the dark table. Real time-lapse photography, natural growth, the dark background stays dark and even. No flicker, no cross-fade, no cut, no text, no hands.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: nearly black background, one narrow soft light from the upper right, quiet still life on a dark matt table, very fine detail. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` in the list of pictures under "What is where". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
