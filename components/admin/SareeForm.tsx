"use client";

import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { removeUnusedPhotos, saveSaree, type SareeInput } from "@/app/admin/actions";
import { admin } from "@/content/admin";
import { attempt } from "@/lib/attempt";
import { browserClient } from "@/lib/supabase/browser";
import { tidyOccasions } from "@/lib/db";
import { PHOTO_BUCKET, photoUrl } from "@/lib/supabase/config";
import type { SareeStatus, SareeType } from "@/lib/types";

const t = admin.form;
const MAX_PHOTOS = 5;
const LONG_SIDE = 1600;

type Photo = { key: string; preview: string; path?: string; state: "uploading" | "done" | "error" | "unreadable"; file?: File };

/** A photo this phone can't open (some HEIC files on Android): trying again won't help. */
class UnreadablePhoto extends Error {}

/**
 * Shrinks a phone photo to 1600 px on its long side as a JPEG, so a 4 MB camera photo becomes
 * about 300 KB and uploads on slow shop Wi-Fi. Turns the photo the right way up first.
 */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, LONG_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.82));
  } catch {
    // This browser can't read the photo itself (rare); send it as it is if it's small enough.
    if (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size < 5_000_000) return file;
    throw new UnreadablePhoto();
  }
}

function Field({ label, htmlFor, help, children }: { label: string; htmlFor: string; help?: string; children: ReactNode }) {
  return (
    <div className="mt-5">
      <label htmlFor={htmlFor} className="field-label">{label}</label>
      {children}
      {help && <p className="field-help">{help}</p>}
    </div>
  );
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="switch-row">
      <span>{label}</span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)} />
    </div>
  );
}

export type SareeFormProps = {
  shopId: string;
  /** Empty for a new saree; the code is given on save. */
  code: string;
  nextCode: string;
  initial: Omit<SareeInput, "code">;
  occasionChoices: string[];
};

export function SareeForm({ shopId, code, nextCode, initial, occasionChoices }: SareeFormProps) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [photos, setPhotos] = useState<Photo[]>(() => initial.photos.map((p) => ({ key: p, path: p, preview: photoUrl(p), state: "done" })));
  const removed = useRef<string[]>([]);
  /** Photos taken out of the form, so an upload that finishes afterwards is cleaned up too. */
  const gone = useRef(new Set<string>());
  // Pages left behind stay in the document, so each form needs its own ids for its labels.
  const id = useId();
  const [newOccasion, setNewOccasion] = useState("");
  const [error, setError] = useState("");
  const [photoNote, setPhotoNote] = useState("");
  const [pending, start] = useTransition();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const folder = (code || nextCode).toLowerCase();

  // The Add form is kept when you leave it, so a half-typed saree isn't lost. Once it is saved, it is
  // cleared as it goes off screen: the next Add starts empty.
  const savedNew = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!savedNew.current) return;
      savedNew.current = false;
      removed.current = [];
      setV(initial);
      setPhotos([]);
      setNewOccasion("");
      setPhotoNote("");
      setError("");
    },
    [initial],
  );

  const set = <K extends keyof typeof v>(key: K, value: (typeof v)[K]) => setV((x) => ({ ...x, [key]: value }));

  const upload = async (photo: Photo) => {
    setPhotos((all) => all.map((p) => (p.key === photo.key ? { ...p, state: "uploading" } : p)));
    try {
      const blob = await shrink(photo.file!);
      const path = `${shopId}/${folder}/${crypto.randomUUID()}.jpg`;
      const { error: upError } = await browserClient().storage.from(PHOTO_BUCKET).upload(path, blob, {
        contentType: blob.type || "image/jpeg",
        cacheControl: "31536000",
        upsert: false,
      });
      if (upError) throw upError;
      if (gone.current.has(photo.key)) removed.current.push(path);
      setPhotos((all) => all.map((p) => (p.key === photo.key ? { ...p, path, state: "done" } : p)));
    } catch (e) {
      const state = e instanceof UnreadablePhoto ? "unreadable" : "error";
      setPhotos((all) => all.map((p) => (p.key === photo.key ? { ...p, state } : p)));
    }
  };

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const room = MAX_PHOTOS - photos.length;
    setPhotoNote(files.length > room ? t.maxPhotos : "");
    const added: Photo[] = [...files].slice(0, Math.max(0, room)).map((file) => ({
      key: crypto.randomUUID(),
      preview: URL.createObjectURL(file),
      state: "uploading",
      file,
    }));
    setPhotos((all) => [...all, ...added]);
    added.forEach(upload);
  };

  const move = (i: number, to: number) =>
    setPhotos((all) => {
      const next = [...all];
      const [p] = next.splice(i, 1);
      next.splice(to, 0, p);
      return next;
    });

  const remove = (p: Photo) => {
    gone.current.add(p.key);
    if (p.path) removed.current.push(p.path);
    setPhotos((all) => all.filter((x) => x.key !== p.key));
    setPhotoNote("");
  };

  const toggleOccasion = (o: string) =>
    set("occasions", v.occasions.includes(o) ? v.occasions.filter((x) => x !== o) : [...v.occasions, o]);

  const submit = () => {
    setError("");
    if (photos.some((p) => p.state === "uploading")) return setError(t.errors.waitUploads);
    // Never drop a photo quietly: the owner retries it or takes it out first.
    if (photos.some((p) => p.state !== "done")) return setError(t.errors.failedPhotos);
    const paths = photos.filter((p) => p.state === "done" && p.path).map((p) => p.path!);
    if (!v.name.trim()) return setError(t.errors.name);
    if (!/^\d[\d,]*$/.test(String(v.price).trim())) return setError(t.errors.price);
    if (!paths.length) return setError(t.errors.photos);
    start(async () => {
      const r = await attempt(() => saveSaree({ ...v, code, photos: paths }));
      if (!r) return setError(t.errors.save);
      if (!r.ok) return setError(t.errors[r.error as keyof typeof t.errors] ?? t.errors.save);
      if (removed.current.length) await attempt(() => removeUnusedPhotos(r.code!, removed.current));
      removed.current = [];
      savedNew.current = !code;
      // "Saved, live now" is at the top; saving a second time keeps the same address, so go up to it.
      window.scrollTo(0, 0);
      router.replace(`/admin/sarees/${r.code!.toLowerCase()}?saved=1`);
      router.refresh();
    });
  };

  const occasions = tidyOccasions([...occasionChoices, ...v.occasions]);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <p className="text-[14px] text-muted">
        {t.code}: <span translate="no" className="font-medium text-heading">{code || nextCode}</span>
      </p>

      {/* Photos come first: they are what the owner has in hand. */}
      <section aria-labelledby={`${id}-photos-title`} className="mt-5">
        <h2 id={`${id}-photos-title`} className="field-label">{t.photos}</h2>
        <ul className="grid grid-cols-3 gap-2">
          {photos.map((p, i) => (
            <li key={p.key} className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-sand/50">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview or a just-uploaded photo */}
              <img src={p.preview} alt="" className={`size-full object-cover ${p.state === "done" ? "" : "opacity-50"}`} />
              {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-peacock px-2 py-0.5 text-[11px] text-on-dark">{t.cover}</span>}
              {p.state === "uploading" && (
                <span role="status" className="absolute inset-0 grid place-items-center text-[12px] font-medium text-heading">{t.uploading}</span>
              )}
              {p.state === "unreadable" && (
                <span role="alert" className="absolute inset-0 grid place-items-center bg-wine/70 p-2 text-center text-[12px] text-on-dark">{t.unreadable}</span>
              )}
              {p.state === "error" && (
                <button type="button" onClick={() => upload(p)} className="absolute inset-0 grid place-items-center bg-wine/70 p-2 text-center text-[12px] text-on-dark">
                  {t.uploadFailed}
                </button>
              )}
              <button type="button" aria-label={t.remove} onClick={() => remove(p)} className="absolute right-0 top-0 grid size-11 place-items-center">
                <span className="grid size-7 place-items-center rounded-full bg-heading/70 text-[16px] leading-none text-on-dark" aria-hidden="true">×</span>
              </button>
              {/* Only once the photo is in: before that, its message and Retry need the room. */}
              {photos.length > 1 && p.state === "done" && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-heading/70 to-transparent pt-4">
                  {i > 0 && (
                    <button type="button" onClick={() => move(i, 0)} className="block min-h-11 w-full text-[12px] text-on-dark underline">{t.makeCover}</button>
                  )}
                  <div className="flex justify-between">
                    <button type="button" aria-label={t.moveLeft} disabled={i === 0} onClick={() => move(i, i - 1)} className="grid size-11 shrink-0 place-items-center text-[20px] text-on-dark disabled:opacity-0">‹</button>
                    <button type="button" aria-label={t.moveRight} disabled={i === photos.length - 1} onClick={() => move(i, i + 1)} className="grid size-11 shrink-0 place-items-center text-[20px] text-on-dark disabled:opacity-0">›</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        {photos.length < MAX_PHOTOS && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => camera.current?.click()} className="btn btn-primary">{t.takePhoto}</button>
            <button type="button" onClick={() => gallery.current?.click()} className="btn btn-pill">{t.pickPhotos}</button>
          </div>
        )}
        <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        <input ref={gallery} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        <p className="field-help">{photoNote || t.photosHelp}</p>
      </section>

      <Field label={t.name} htmlFor={`${id}-name`}>
        <input id={`${id}-name`} className="field" value={v.name} placeholder={t.namePlaceholder} onChange={(e) => set("name", e.target.value)} autoCapitalize="words" />
      </Field>

      <div className="mt-5">
        <span className="field-label" id={`${id}-type-label`}>{t.type}</span>
        <div className="seg" role="group" aria-labelledby={`${id}-type-label`}>
          {(["Pure", "Semi"] as SareeType[]).map((ty) => (
            <button key={ty} type="button" aria-pressed={v.type === ty} onClick={() => set("type", ty)}>
              {ty === "Pure" ? t.pure : t.semi}
            </button>
          ))}
        </div>
        <p className="field-help">{t.typeHelp}</p>
      </div>

      <Field label={t.price} htmlFor={`${id}-price`}>
        <input id={`${id}-price`} className="field" inputMode="numeric" value={v.price} onChange={(e) => set("price", e.target.value.replace(/[^\d]/g, ""))} />
      </Field>

      <div className="mt-5">
        <span className="field-label" id={`${id}-status-label`}>{t.status}</span>
        <div className="seg" role="group" aria-labelledby={`${id}-status-label`}>
          {(["Available", "Reserved", "Sold"] as SareeStatus[]).map((st) => (
            <button key={st} type="button" aria-pressed={v.status === st} onClick={() => set("status", st)}>
              {admin.status[st]}
            </button>
          ))}
        </div>
      </div>

      <h2 className="mt-9 text-[20px]">{t.details}</h2>
      <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
        {(
          [
            ["colour", t.colour],
            ["motif", t.motif],
            ["border", t.border],
            ["zari", t.zari],
            ["fabric", t.fabric],
            ["length", t.length],
            ["blousePiece", t.blousePiece],
          ] as const
        ).map(([key, label]) => (
          <Field key={key} label={label} htmlFor={`${id}-${key}`}>
            <input id={`${id}-${key}`} className="field" value={v[key]} onChange={(e) => set(key, e.target.value)} />
          </Field>
        ))}
      </div>

      <div className="mt-5">
        <span className="field-label" id={`${id}-occ-label`}>{t.occasions}</span>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${id}-occ-label`}>
          {occasions.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={v.occasions.includes(o)}
              onClick={() => toggleOccasion(o)}
              className={`min-h-11 rounded-full border px-4 text-[14px] ${v.occasions.includes(o) ? "border-peacock bg-peacock text-on-dark" : "border-line bg-paper"}`}
            >
              {o}
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <label htmlFor={`${id}-occasion`} className="sr-only">{t.addOccasion}</label>
          <input id={`${id}-occasion`} className="field" value={newOccasion} placeholder={t.addOccasion} onChange={(e) => setNewOccasion(e.target.value)} />
          <button
            type="button"
            className="btn btn-pill shrink-0 px-5"
            aria-label={t.addOccasion}
            onClick={() => {
              set("occasions", tidyOccasions([...v.occasions, newOccasion]));
              setNewOccasion("");
            }}
          >
            +
          </button>
        </div>
      </div>

      <div className="mt-5">
        <Switch label={t.isNew} checked={v.isNew} onChange={(x) => set("isNew", x)} />
        <Switch label={t.silkMark} checked={v.silkMark} onChange={(x) => set("silkMark", x)} />
      </div>

      <Field label={t.description} htmlFor={`${id}-description`} help={t.descriptionHelp}>
        <textarea id={`${id}-description`} className="field" value={v.description} onChange={(e) => set("description", e.target.value)} />
      </Field>

      {/* Save stays within thumb reach above the tab bar. */}
      <div className="sticky bottom-[calc(4rem+var(--safe-bottom))] z-20 -mx-4 mt-8 border-t border-line bg-cream/95 px-4 py-3 backdrop-blur">
        {error && <p role="alert" className="mb-2 text-[14px] text-wine">{error}</p>}
        <button className="btn btn-primary w-full" disabled={pending}>{pending ? t.saving : t.save}</button>
      </div>
    </form>
  );
}
