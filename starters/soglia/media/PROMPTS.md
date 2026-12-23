# Make your own film for SOGLIA

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "three pieces of furniture: a walnut and leather chair, a round travertine table and a cream sofa". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Photograph through three rooms of a house, one behind the other, joined by two tall, plain rectangular openings exactly in the middle of the picture. Perfectly symmetrical one-point perspective. The first room has ochre lime-washed walls, the second dusty terracotta pink walls, the third ultramarine blue walls. Hard sunlight from the left draws sharp geometric shapes on the walls and on the pale polished plaster floor. The rooms show [YOUR PRODUCT]: one piece at the right in the first room, one at the left in the second room, and one in the middle of the last room against its plain blue back wall. Nothing else in the rooms. Camera at 1.3 metres height, 28mm lens, straight verticals. Realistic architectural photograph, 16:9. No people, no art, no text.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
The camera has walked straight forward through the house in the attached picture and now stands in the last, ultramarine blue room. The exact piece that stood in that room now stands in the middle of the picture, complete and sharp, in front of the plain solid blue back wall. Daylight falls from the left and draws one sharp shape on the wall. The same pale polished plaster floor. Perfectly symmetrical, camera at 1.3 metres height, 28mm lens, straight verticals. Realistic architectural photograph, 16:9. No people, no art, no text.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One continuous, unbroken forward move along the middle axis of a house. It opens exactly on the start picture and ends exactly on the end picture. The camera moves straight ahead at walking height at one constant slow speed, perfectly level and perfectly centred, like a slider on rails. It starts in the ochre room, passes through the tall opening into the terracotta pink room, passes through the second opening and ends in the ultramarine blue room, facing the piece in the middle. The walls, the openings and everything in the rooms are solid and never bend, change or move. The patches of hard sunlight stay fixed on the walls and the floor. No cut, no zoom, no camera shake, no people, no text.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: a room with one strong matte wall color (ochre, terracotta pink or ultramarine blue), polished concrete floor, soft daylight from the side, straight-on camera, realistic interior photograph. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` under "Pictures". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
