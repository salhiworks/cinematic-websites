# Make your own film for EPACT

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "a moon phase wristwatch with a midnight blue enamel dial and a dark gray strap". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Cinematic photograph of a very long workbench of dark blue-black slate in an old hall at night, 16:9. The camera stands low at one end of the bench and looks along it into the depth, in strong perspective. On the slate lie the parts of [YOUR PRODUCT], one behind the other on one straight line from the lower middle of the picture into the depth, with clear free space between them: in the front the most beautiful single part, behind it three or four smaller parts, then the most complex inner part on a low round steel ring, then the empty outer body. Every part lies flat and there is only one of each. At the far end stands the finished product, complete, facing the camera straight on, small, but clearly visible in its own pool of moonlight. Cold silver-blue moonlight falls through a row of tall windows at the left and lies in bars across the bench. The front of the bench is almost dark, with only thin edges of cold light on the parts. The upper left stays dark and calm. Realistic macro photograph, extremely fine detail. No people, no tools, no text, no logo, no numbers.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
The camera has moved along the long slate bench of the attached picture to its far end and now stands directly in front of the finished product, in the same old hall at night. It is exactly the finished product from the attached picture. It stands on the slate facing the camera straight on, complete and extremely sharp, its middle at 60 percent of the width of the picture, and fills about 65 percent of the height. The slate fills the whole lower part of the picture from the left edge to the right edge; no corner and no front edge of the bench is visible. The moonlight is much stronger now: bright bars of silver light from the tall windows at the left lie across the slate around the product, and its edges shine. Behind it the bench ends in the dark, softly blurred hall. The left third of the picture is calm and dark. Realistic macro photograph, 85mm lens, extremely fine detail, 16:9. No people, no other parts, no text, no logo, no numbers.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One single continuous, uncut camera move: a slow and perfectly steady dolly forward along a long slate bench at night, at constant speed from the first to the last frame. It opens exactly on the start picture and ends exactly on the end picture. The camera travels low over the bench in a straight line toward the finished product at its far end. One after the other the parts come close, pass below the camera large and sharp, and leave the picture at the bottom edge. The row of tall windows at the left passes by slowly. At the end only the finished product remains; it grows until it stands as in the end picture, and the camera comes gently to rest. All the way the moonlight becomes slowly stronger. Fine dust floats in the light. Every part is rigid, lies still and never changes its shape. Realistic macro cinematography. No cut, no fade, no zoom, no camera shake, no people, no text.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: cold silver-blue moonlight from tall windows at the left, dark blue-black slate, deep soft shadows, only gold is warm, realistic macro photograph. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` in the list of pictures under "What is where". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
