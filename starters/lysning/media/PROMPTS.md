# Make your own film for LYSNING

Two pictures and one video. Replace `[YOUR PRODUCT]` with a short, exact description, for example: "four small black cabins in a forest clearing, reached on foot". If you have a photo of your product, attach it to the first prompt and add: "The product looks exactly like the one in the attached photo."

These prompts were tested with Nano Banana 3 at 2K, 16:9, and Kling 4.0 at 1080p, 16:9, with a start and an end picture. Other models that accept a start and an end picture can work too, but were not tested here.

Make each picture until you like it before you make the video, and use the start picture you chose as the example for all the others, so that it is always the same product. The video costs the most.

## 1. The start picture

Wide (16:9), 2K.

```text
Aerial drone photograph, late October afternoon in a dense Nordic forest of tall dark spruce with a few golden birches. The drone hovers about 30 meters up and looks forward and steeply down, so no horizon and no sky are visible, only forest. In the lower middle of the picture lies a small gravel clearing at the end of a road, with one plain dark station wagon and a simple open wooden field gate. From the gate a narrow pale footpath leads into the forest, winds gently upward through the middle of the picture between the tree crowns and disappears in thin mist near the top edge. The path is the way to [YOUR PRODUCT], far away behind the trees and not visible in this picture. Low golden sun from the left touches the crowns, the forest floor is in deep green shadow. The lower left quarter is dark, calm forest. Full-frame camera, 28mm lens, natural muted colors, realistic, very fine detail, 16:9. No people, no text, no signs, no logo.
```

## 2. The end picture

Wide (16:9), 2K. **Attach the start picture.**

```text
The same drone has followed the footpath of the attached picture through the same forest and now hovers above its end, at blue dusk. It looks forward and down, so no horizon and no sky are visible. In the middle of the picture the forest opens into one round grassy clearing, and there stands [YOUR PRODUCT], complete and sharp, with warm amber light in the windows. The narrow pale footpath enters the clearing from the bottom middle of the picture and leads to the doors. Around it the forest is deep blue-green and almost dark, with thin mist between the trunks. The lower left quarter is dark, calm forest. Full-frame camera, 28mm lens, natural colors, realistic, very fine detail, 16:9. No people, no cars, no road, no text, no signs, no logo.
```

## 3. The film

Wide (16:9), 1080p, 15 seconds, without sound. **Use picture 1 as the start frame and picture 2 as the end frame.**

```text
One continuous, uncut aerial drone shot. It opens exactly on the start picture and ends exactly on the end picture. The drone flies steadily forward along the narrow footpath through the forest, at constant speed and constant height just above the tree tops, always looking forward and down at the path. The path stays in the middle of the picture and always runs from the bottom to the top. The tree crowns pass by close on both sides and leave the picture at the bottom, with strong parallax; new forest comes into view at the top. It leaves the parked car, flies through a bank of soft, dark evening mist that clears again, over a plank bridge across a stream, past a small black pond on the left, between old tall spruces, and arrives above the clearing, where it slows down and stops. The daylight falls very slowly and evenly over the whole shot, from golden afternoon to blue dusk, without any sudden change. The trees stand still and never change their shape, nothing dissolves. No cross-fade, no cut, no turn, no people, no text.
```

## 4. The other pictures

The page also has still pictures. Your own photos are best: the whole product, one detail very close, and the product in use. For a picture you do not have, **attach your start picture** and fill in the brackets:

```text
Photograph of the exact product in the attached picture: [WHAT THIS PICTURE SHOWS, FOR EXAMPLE: THE LID, VERY CLOSE]. The product has the same shape, material and color as in the attached picture. It stands [IN THE MIDDLE], and every part of it that belongs in the picture stays completely inside it. [WHERE WORDS STAND ON THE PAGE, FOR EXAMPLE: THE LEFT THIRD] is calm and empty. Light and background: soft natural daylight of a Nordic forest, warm lamp light only from inside, thin mist, natural muted colors. Realistic. No text, no readable numbers, no logo, no hands, no other object.
```

The places, their sizes and where words stand on them are in `CLAUDE.md` in the list of pictures under "What is where". Or ask Claude: "Write me a prompt for each picture that is missing."

## Look before you use it

- There is no cut, and nothing appears or disappears.
- The product keeps its shape from the first second to the last, and no part of it leaves the picture before it should.
- There are no invented letters or numbers on it.
- It also looks right when it plays backwards, because people scroll up too.

Then put the video into `media-input` and tell Claude: "Use my video as the film of this website."
