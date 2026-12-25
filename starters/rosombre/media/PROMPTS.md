# Make your own film for ROSOMBRE

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "a heavy clear glass bottle of dark red rose perfume with a black thorn as its stopper". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Dark cinematic studio photograph, 16:9, in a pure black room. In the exact middle of the picture stands [YOUR PRODUCT] on perfectly still black water that mirrors it, but at this moment it is still open, completely empty and clean: no lid or stopper on it, nothing inside, no label. It fills about 50 percent of the height of the picture, and its foot is at 80 percent of the height. A narrow, dim, warm light behind it draws thin amber lines along its edges. In the air around it flies a storm of about sixty separate pieces of the natural ingredient this product is made from (petals, leaves, berries, blossoms or thin slices, whatever is right for it), all of one kind. Some are small and far behind, many are at the height of the container at its left and right, and five or six are very close to the camera, large and softly out of focus, at the left and right edges and in the upper corners. The middle stays free, so that the empty container is clearly visible. All around deep, clean black. Realistic high-speed photograph, extremely fine detail. No people, no text, no logo.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
Edit the attached photograph: the same container in exactly the same place, with the same camera, the same black room and the same black water. Now it is full and closed, and you see [YOUR PRODUCT] as it is sold: filled almost to the top, glowing from the inside in its real color, because the warm light behind it is stronger, with its own lid or stopper firmly in place. The storm is over, nothing flies in the air anymore. Only a few single pieces of the ingredient lie on the black water around the foot, with fine rings around them. The water reaches to all edges of the picture, without a rim. Everything else is deep, clean black. Realistic studio photograph, 85mm lens, extremely fine detail, 16:9. No people, no text, no label, no logo.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One single continuous, uncut slow motion shot with a locked camera. It opens exactly on the start picture and ends exactly on the end picture. The container stands perfectly still on the black water in exactly the same place from beginning to end and never changes its shape. At the beginning the pieces whirl slowly around the open, empty container, and large soft ones drift past very close to the camera. Then the storm draws together above the container into a loose funnel of tumbling pieces, wide at the top and narrow at the opening, and they drop in one after another. Every piece is single and free, with dark air around it: nothing connects them, no branch, no stem, no string. In the opening they dissolve and become the finished product, which rises slowly from the bottom to the top. The pieces in the air become fewer and fewer, the last five or six fall in one by one, and the air is empty and black. Then the lid sinks slowly from the darkness above, straight down, and closes the container. A few single pieces fall softly onto the black water and make fine rings. The background stays deep black. Realistic high-speed studio photography. No cut, no fade, no zoom, no people, no text.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: pure black room, one narrow warm light from behind, still black water with a mirror image, deep crimson and amber, extremely fine detail. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` in the list of pictures under "What is where". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
