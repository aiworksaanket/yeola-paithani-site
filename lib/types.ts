export type SareeType = "Pure" | "Semi";
export type SareeStatus = "Available" | "Reserved" | "Sold";

export type Saree = {
  code: string; // e.g. "YP-014", shown on the site and in WhatsApp messages
  slug: string; // e.g. "yp-014", used in the URL /s/yp-014
  name: string;
  type: SareeType; // Pure = handwoven silk with zari, Semi = power loom
  colour: string;
  motif: string; // pallu motif
  border: string;
  price: number; // rupees, whole number
  status: SareeStatus;
  photos: string[]; // paths under /images/sarees/, empty means show placeholder
  video?: string; // drape video path, optional
  occasions: string[];
  isNew: boolean;
  silkMark: boolean;
  description: string;
  fabric: string;
  zari: string;
  length: string;
  blousePiece: string;
  isSample: boolean;
};

/** The fields a card, filter, search or shortlist row needs. Only these are sent to the browser for lists. */
export type CardSaree = Pick<
  Saree,
  "code" | "slug" | "name" | "type" | "colour" | "motif" | "price" | "status" | "photos" | "isNew" | "occasions"
>;

/** Two photos at most: the drape, and the pallu that fades in on hover. */
export function toCard(s: Saree): CardSaree {
  const { code, slug, name, type, colour, motif, price, status, photos, isNew, occasions } = s;
  return { code, slug, name, type, colour, motif, price, status, photos: photos.slice(0, 2), isNew, occasions };
}
