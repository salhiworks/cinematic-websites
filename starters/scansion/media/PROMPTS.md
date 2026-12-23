# Make your own film for SCANSION

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "a mechanical wristwatch with a folded silver dial, blue hands and a grey strap". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Photograph along a long, narrow workbench covered in charcoal-gray wool felt, seen from low height straight down its centre line. On the bench lie the parts of [YOUR PRODUCT] in one straight row, evenly spaced from near to far: first one large base part, then a row of small loose parts, then the most complex inner part, then the empty outer shell, and at the far end, small, the finished product on a pale grey stand. A dim workshop, soft daylight from tall windows on the right that crosses the bench in separate bars with deep shadow between them. Neutral colors, realistic macro product photograph, 16:9. No people, no tools, no text, no logo.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
The finished product from the far end of the bench in the attached picture, exactly the same product, in the same dim workshop with the same soft daylight from the right. The camera is very close now. The product fills the right two thirds of the picture, seen straight on, extremely sharp. The left third is the dark room, empty and out of focus. A narrow band of daylight crosses the product. Realistic macro product photograph, 16:9. No people, no text, no logo.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One continuous, unbroken shot. It opens exactly on the start picture and ends exactly on the end picture. The camera glides slowly straight forward along the centre line of a workbench, low above the felt, at one constant speed. The parts come closer one after another, slide down the picture and leave it at the bottom edge as the camera passes over them. At the end only the finished product remains ahead; it grows until it fills the right side of the picture, and the camera comes gently to rest. Every part is rigid, lies still and keeps its exact shape, and there is only one of each. The bars of daylight stay fixed on the felt. No cut, no zoom, no camera shake, no people, no text.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: charcoal gray wool felt in a dim workshop, soft daylight from the side, neutral colors, realistic macro photograph. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` under "Pictures". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
