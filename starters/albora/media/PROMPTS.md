# Make your own film for ALBORA

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "an espresso machine in brushed steel with an ivory side panel". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Photograph of [YOUR PRODUCT] standing on a dark stone kitchen counter before sunrise. The room is quiet and dim, in cool blue light. The product stands a little left of the centre, whole and sharp, and fills about 70 percent of the height of the picture. Behind it a plain plaster wall and a window opening at the right, out of focus. The upper right corner is empty and dark. Its lights are off and nothing is moving. Camera at the height of the product, 50mm lens. Realistic product photograph, 16:9. No people, no text, no logo.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
The exact same product as in the attached picture, on the same stone counter in the same kitchen. The camera has moved very close to its most important detail, the part that does the work, and it is working now. That detail fills the right half of the picture. Warm golden morning light comes from the window at the right. The left third is soft, warm, out of focus and empty. Realistic 100mm macro product photograph, shallow depth of field, 16:9. No people, no text, no logo.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One continuous, unbroken shot in a quiet kitchen. It opens exactly on the start picture and ends exactly on the end picture. The product stands perfectly still for the whole shot and never changes its shape. First the camera hardly moves while the light changes: the blue before sunrise turns slowly into warm golden morning light, which moves over the product from the right. In the middle the product switches on and starts to work. Then the camera glides forward, slowly and at one constant speed, until its most important detail is close and sharp at the right. Nothing else in the room moves. No cut, no zoom jump, no camera shake, no people, no text.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: a quiet plaster kitchen with a stone counter, warm low morning light from the right, soft shadows, calm warm colors. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` under "Pictures". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
