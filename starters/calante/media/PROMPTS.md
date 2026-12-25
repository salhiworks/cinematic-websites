# Make your own film for CALANTE

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "a lever espresso machine in polished steel, brass and walnut". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Wide cinematic photograph in the blue hour, about forty minutes before sunrise, 16:9. A dark room with one very wide window in a thin black frame. In front of the window lies a thick slab of pale travertine with rough edges. On the slab stands [YOUR PRODUCT], complete, not in use, nothing on it moves or glows. The middle of the product is at 57 percent of the width of the picture, and it fills about 62 percent of the height; nothing is cropped. Through the window you see a quiet valley of soft hills full of low fog, under a deep slate blue sky with only a thin line of dull rose light along the hills at the left. The room is almost black. The product is a quiet dark shape with slim cold reflections of the window. The left third shows only window, hills and stone, calm and empty. Camera at the height of the slab, 50mm lens, realistic, very fine detail. No people, no text, no logo, no second product.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
The exact same product as in the attached picture, on the same stone slab in front of the same wide window, photographed from the same direction one hour later and much closer. The sun has risen over the hills at the left and shines into the room: warm golden light runs over the stone and along the edges of the product, the fog in the valley glows. The product is working now, it does exactly what it is made for, and you can see it happen. The part that does the work stands right of the middle, large and very sharp. The left 40 percent of the picture stays calm: soft bright sky, hills out of focus, warm stone. Realistic 85mm photograph, very fine detail, 16:9. No people, no hands, no text, no logo, no second product.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One single continuous, uncut shot on a slow, heavy camera slider. It opens exactly on the start picture and ends exactly on the end picture. First the camera stands still and only the light changes: the deep blue sky slowly becomes lighter, the fog in the valley drifts, then the sun rises over the hills at the left and golden light runs over the stone and up the product. Then the product begins to work by itself, in one calm, natural movement of only those parts that really move. Then the camera glides forward, slowly and steadily, until the working part is close, as in the end picture. The product keeps exactly its shape and stands exactly in its place, the slab and the window never change. Realistic. No people, no hands, no cut, no fade, no camera shake, no text.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: low golden sun from the left through a wide window, dark room, pale rough stone, hills in fog, realistic, very fine detail. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` in the list of pictures under "What is where". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
