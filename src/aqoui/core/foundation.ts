import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merges Tailwind classes. Later classes win, which is how `extra` overrides defaults. */
export const aqoCx = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

/** A URL string, or `{ src, alt }`. */
export type AqoImage = string | { src: string; alt?: string };
export const aqoImage = (image?: AqoImage) =>
  !image ? undefined : typeof image === "string" ? { src: image, alt: "" } : { src: image.src, alt: image.alt ?? "" };

/** `true`/`false` for the whole component, or switch single parts, e.g. `{ icon: false }`. */
export type AqoShowDefault<Part extends string> = boolean | Partial<Record<Part, boolean>>;
export const aqoShows = <Part extends string>(flag: AqoShowDefault<Part> | undefined, part: Part): boolean =>
  typeof flag === "object" ? flag[part] !== false : flag !== false;

const config = { iconSet: "lucide" };
/** Call once at startup. `iconSet` is the Iconify prefix used when an icon name has no `set:` part. */
export const configureAqoui = (options: Partial<typeof config>): void => {
  Object.assign(config, options);
};
/** `"plus"` becomes `"lucide:plus"`; `"mdi:home"` stays as it is. */
export const aqoResolveIcon = (name: string): string => (name.includes(":") ? name : `${config.iconSet}:${name}`);

/** Built-in glyphs (24x24 stroke paths) so the components never need the network. Use as `"aqo:check"`. */
export const aqoGlyphs: Record<string, string> = {
  check: "M20 6 9 17l-5-5",
  minus: "M5 12h14",
  x: "M18 6 6 18M6 6l12 12",
  plus: "M5 12h14M12 5v14",
  user: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8",
  spinner: "M21 12a9 9 0 1 1-6.219-8.56",
  "arrow-right": "M5 12h14M12 5l7 7-7 7",
};

export const aqoInitials = (name = ""): string =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join("");

/** Nigerian sample data used by defaults and showcases. */
export const aqoSample = {
  cities: ["Lagos", "Abuja", "Kano", "Ibadan", "Enugu", "Port Harcourt", "Benin City", "Jos", "Calabar"],
  people: [
    { name: "Adaeze Okafor", email: "adaeze.okafor@example.com", city: "Lagos", place: "Lekki Phase 1", photo: "https://i.pravatar.cc/128?img=47" },
    { name: "Tunde Bakare", email: "tunde.bakare@example.com", city: "Ibadan", place: "Bodija", photo: "https://i.pravatar.cc/128?img=12" },
    { name: "Amina Bello", email: "amina.bello@example.com", city: "Kano", place: "Sabon Gari", photo: "https://i.pravatar.cc/128?img=32" },
    { name: "Chinedu Eze", email: "chinedu.eze@example.com", city: "Enugu", place: "Independence Layout", photo: "https://i.pravatar.cc/128?img=15" },
    { name: "Ngozi Adeyemi", email: "ngozi.adeyemi@example.com", city: "Abuja", place: "Wuse II", photo: "https://i.pravatar.cc/128?img=45" },
    { name: "Emeka Nwosu", email: "emeka.nwosu@example.com", city: "Port Harcourt", place: "GRA Phase 2", photo: "https://i.pravatar.cc/128?img=60" },
  ],
} as const;