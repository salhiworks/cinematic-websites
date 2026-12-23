# Make your own film for OBVERSE

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "over-ear headphones with brushed aluminium cups, a steel headband and an orange screw". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Studio product photograph of [YOUR PRODUCT], floating perfectly level in empty space, seen in a front three-quarter view turned 25 degrees. The whole product is visible, stands in the middle and fills about 60 percent of the height of the picture. Background: one completely flat uniform warm bone grey, hex #E4E1DA, from edge to edge, with no floor, no shadow and no gradient. Large soft light from above, 100mm lens, everything sharp. Realistic, 16:9. No text, no logo, no hands.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
Exploded view of the exact product in the attached picture. Its main body stays in the upper middle. Ten to twelve of its other parts float on one perfectly straight horizontal line below it, spread to the left and to the right with even gaps, the inner parts near the middle and the outer parts at the ends. Show only large parts that this product really has, clean and complete, one beside the other and never stacked, with no tiny screws or springs. Each part keeps the same material and color as in the attached picture. The camera is almost frontal. The spread fills 90 percent of the width. Background: the same completely flat warm bone grey, hex #E4E1DA, from edge to edge, no floor, no shadow, no gradient. Large soft light from above, everything sharp. Realistic, 16:9. No text, no lines, no logo.
```

## 3. The film

Wide (16:9), 1080p, 12 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One continuous, unbroken studio shot of one product floating on a completely flat, empty, warm bone grey background. It opens exactly on the start picture and ends exactly on the end picture. In the first third the complete product turns slowly and smoothly from the three-quarter view to the front view. Then it opens with mechanical precision: its parts slide straight outward along one horizontal line and separate one after another with even gaps, while the main body stays in the upper middle. Every part is rigid, keeps its exact shape and size, moves slowly in a straight line and then comes to rest. The light and the background never change. No cut, no camera shake, no motion blur, no text, no hands, no other object.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: one completely flat, uniform warm bone gray background, hex #E4E1DA, without floor, shadow or gradient, large soft light from above, 100mm lens, everything sharp. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` under "Pictures". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
