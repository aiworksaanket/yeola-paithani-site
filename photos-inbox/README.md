# photos-inbox

Save the ChatGPT images here under their final names, then run `npm run photos`.

```
photos-inbox/hero.png
photos-inbox/yp-014-1.png … yp-071-5.png      (5 per saree)
photos-inbox/story/loom.png, shop.png, step-1-design.png … step-5-finish.png, loom-video-still.png
photos-inbox/brides/bride-1.png, bride-2.png, bride-3.png
```

Any of .png, .jpg, .jpeg, .webp works. The script crops each one to 4:5 from the centre (a tall 2:3
image loses equal amounts at the top and bottom), resizes it to 1600 × 2000, saves a JPEG under
600 KB in public/images/, and lists the images still missing. Files here are never changed.

The full list, with what each image should show, is in docs/PHOTO-LIST.md.
