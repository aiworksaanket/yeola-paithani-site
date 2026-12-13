// Puts each "before" screenshot beside its "after" one: docs/gehen2-screens/compare-*.jpg.
// Long pages are shown top part only (the first 2.6 phone screens or 1.6 desktop screens) so they stay readable;
// the full-length shots are in before/ and after/.
import sharp from "sharp";

const dir = "docs/gehen2-screens";
const label = (t, w) => Buffer.from(`<svg width="${w}" height="44"><text x="${w / 2}" y="30" font-family="Helvetica" font-size="24" text-anchor="middle" fill="#22302b">${t}</text></svg>`);
for (const [vp, w, cropH] of [["phone", 390, 2200], ["desktop", 900, 1500]]) {
  for (const name of ["home", "saree", "footer"]) {
    const side = async (which) => {
      const img = sharp(`${dir}/${which}/${vp}-${name}.jpg`).resize({ width: w });
      const buf = await img.toBuffer();
      const m = await sharp(buf).metadata();
      return name === "footer" ? buf : sharp(buf).extract({ left: 0, top: 0, width: w, height: Math.min(cropH, m.height) }).toBuffer();
    };
    const [b, a] = await Promise.all([side("before"), side("after")]);
    const [mb, ma] = await Promise.all([sharp(b).metadata(), sharp(a).metadata()]);
    const H = Math.max(mb.height, ma.height) + 52;
    await sharp({ create: { width: w * 2 + 30, height: H, channels: 3, background: "#e4ddd2" } })
      .composite([
        { input: label("Before", w), left: 0, top: 4 },
        { input: label("After", w), left: w + 30, top: 4 },
        { input: b, left: 0, top: 50 },
        { input: a, left: w + 30, top: 50 },
      ])
      .jpeg({ quality: 78 })
      .toFile(`${dir}/compare-${vp}-${name}.jpg`);
  }
}
console.log("saved compare-*.jpg");
