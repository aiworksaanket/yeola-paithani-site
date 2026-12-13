# videos-inbox

Save real drape videos here, named by the saree code, then run `npm run videos`.

```
videos-inbox/yp-014.mp4
videos-inbox/YP-022.mov
```

Any of .mp4, .mov, .m4v, .webm works, straight from the phone. For each one the script crops to tall
9:16 from the centre, keeps the first 15 seconds, removes the sound, and writes three files to
public/videos/: the poster (360 × 640 WebP, under 40 KB), the row clip (360 × 640, first 8 s,
under 450 KB) and the full clip (720 × 1280, under 1.5 MB). Files here are never changed.

Which sarees show, and in what order, is set in content/videos.json. See docs/OWNER-GUIDE.md.
