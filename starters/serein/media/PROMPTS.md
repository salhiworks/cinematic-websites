# Make your own film for SEREIN

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "a clear glass bottle with a very thick base, pale aqua serum and a frosted round stopper". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Extreme macro photograph taken inside the liquid or material of [YOUR PRODUCT]. The whole picture is filled with it, luminous and translucent, with a handful of tiny perfect air bubbles at different depths, soft wide bands of light refracted through thick curved glass, and one slow smooth fold of light from the lower left to the upper right. The light is pale aqua at the left and warm blush at the right. The left half is calmer and paler. Very bright, clean and airy, very shallow depth of field, no edge of the container visible. Realistic, 100mm macro lens, 16:9. No text.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
[YOUR PRODUCT], standing upright in a shallow sheet of perfectly still clear water. Its liquid or material has the same color as in the attached picture. Straight-on camera slightly above the water. The product stands at two thirds of the width, to the right, whole and sharp, and fills about 62 percent of the height, with its reflection below it. Two soft round ripples only. Airy, very bright background, pale aqua at the left melting into warm blush at the right. The left half is calm empty light. Realistic, 100mm lens, crisp edges, 16:9. No label, no text.
```

## 3. The film

Wide (16:9), 1080p, 10 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One continuous, unbroken, very smooth camera move backwards. It opens exactly on the start picture and ends exactly on the end picture. It begins deep inside the luminous liquid, among tiny air bubbles and soft folds of light. The camera glides slowly straight back, out through the thick curved wall of the container, and keeps pulling back at one constant slow speed until the whole product stands upright at the right side of the picture in a shallow sheet of still water. The bubbles drift upward very slowly. When the product is fully visible, two soft ripples spread around its base and fade. The product is rigid and never changes its shape. Bright, clean, airy light that never flickers. No cut, no dissolve, no shake, no text, no label, no hands.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: airy and very bright, pale aqua at the left melting into warm cream and soft blush at the right, soft daylight from the left, no hard shadows, 100mm lens. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` under "Pictures". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
