# Make your own film for VEYRAC

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "a two-door electric grand tourer in dark oxblood red". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Photograph of [YOUR PRODUCT] standing perfectly still in a large, empty, pale fog-grey wind tunnel. Low camera, front three-quarter view: the front of the product points to the lower left and comes toward the camera, the rest leads back to the upper right. The product fills about 80 percent of the width and stands in the lower two thirds. The air is still. Soft light from a wide ceiling, pale polished floor with a faint reflection, a calm empty wall above. Realistic, 50mm lens, 16:9. No people, no text, no logo, no number plate.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
The exact same product as in the attached picture, in the exact same pale grey wind tunnel with the same light. New camera position: low, rear three-quarter view, the back of the product points to the lower right and comes toward the camera, its front faces away to the upper left. Fine white lines of vapour leave its top and its back and close into one long, calm, perfectly smooth line that drifts to the right edge. Pale polished floor with a faint reflection, a generous empty wall above. Realistic, 50mm lens, 16:9. No people, no text, no logo.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One continuous, unbroken camera move in a pale grey wind tunnel. It opens exactly on the start picture and ends exactly on the end picture. The product stands perfectly still for the whole shot; none of its parts turn and its shape never changes. The camera travels on a low, level, perfectly smooth half circle around it at one constant slow speed: it starts at the front three-quarter view, passes the exact side view in the middle of the shot and ends at the rear three-quarter view. The distance stays the same and the horizon stays level. At the start the air is clear. After the first quarter, thin white lines of vapour enter from the left edge, reach the front and flow in smooth parallel lines over the product, staying close to its surface. At the end they close behind it into one long calm line. Reflections of the ceiling light slide slowly over the surface. No cut, no zoom, no camera shake, no people, no text.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: a pale gray, empty hall with a concrete floor and cool, even light, low camera, realistic photograph. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` under "Pictures". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
