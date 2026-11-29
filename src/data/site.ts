/* Contact details from the owner content (src/content/generated/contact.json): small and safe for client scripts. */
import contactData from '../content/generated/contact.json';
import type { Company, Phone } from '../content/contract.ts';
import type { Locale } from '../i18n/config.ts';

const data = contactData as Pick<Company, 'name' | 'phones' | 'email' | 'address' | 'foundedYear'>;
const waHref = (phone: Phone) => `https://wa.me/${phone.e164.slice(1)}`;

/** Every phone in the owner's order, with its call link and, for WhatsApp numbers, its chat link. */
export const phones = data.phones.map((phone) => ({
  ...phone,
  href: `tel:${phone.e164}`,
  whatsappHref: phone.whatsapp ? waHref(phone) : null,
}));
const primary = phones.find((phone) => phone.primary) ?? phones[0];
const whatsapp = phones.find((phone) => phone.whatsapp) ?? primary;

export const contact = {
  company: data.name,
  /** The primary number's call link. */
  phoneHref: primary.href,
  /** The first WhatsApp number. */
  whatsappHref: waHref(whatsapp),
  email: data.email,
  street: data.address.text.en.street,
  city: data.address.text.en.city,
  country: data.address.text.en.country,
  postalCode: data.address.postalCode,
  mapsHref: data.address.mapsUrl,
  founded: data.foundedYear,
};

/**
 * The office's exact pin, when the owner's map link gives it as coordinates ("lat,lng" in its query, with the
 * listing's place ID beside it): the contact page then shows the map and a directions button, and the JSON-LD the
 * coordinates. A link that only searches for a name or a street gives no pin, so nothing is drawn from a guess.
 */
export const pin = (() => {
  if (!data.address.mapsUrl) return null;
  const url = new URL(data.address.mapsUrl);
  const at = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(
    url.searchParams.get('query') ?? url.searchParams.get('q') ?? '',
  );
  if (!at) return null;
  const [lat, lng] = [Number(at[1]), Number(at[2])];
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  const placeId = url.searchParams.get('query_place_id');
  return {
    lat,
    lng,
    /** Google Maps' route to the office from wherever the visitor is. */
    directionsHref: `https://www.google.com/maps/dir/?api=1&destination=${lat}%2C${lng}${placeId ? `&destination_place_id=${encodeURIComponent(placeId)}` : ''}`,
    /** The embedded map, centred on the pin; Google has no Kurdish map labels, so a Kurdish page gets English ones. */
    embedSrc: (locale: Locale) => `https://www.google.com/maps?q=${lat},${lng}&z=17&hl=${locale === 'ar' ? 'ar' : 'en'}&output=embed`,
  };
})();

/** The office address in one language, for client scripts (pages use address() from src/content). */
export const localAddress = (locale: Locale) => data.address.text[locale];

export type NavKey = 'products' | 'designer' | 'projects' | 'about' | 'contact';
export type ProductNavKey = 'modules' | 'hybrid' | 'onGrid' | 'micro' | 'accessories';

/** Site-root paths; localize with localizePath() from src/i18n/config.ts. Labels live in src/i18n/common.ts. */
export const nav: { key: NavKey; href: string; accent?: boolean }[] = [
  { key: 'products', href: '/products/' },
  { key: 'designer', href: '/designer/', accent: true },
  { key: 'projects', href: '/projects/' },
  { key: 'about', href: '/about/' },
  { key: 'contact', href: '/contact/' },
];

export const productNav: { key: ProductNavKey; href: string }[] = [
  { key: 'modules', href: '/products/modules/' },
  { key: 'hybrid', href: '/products/hybrid/' },
  { key: 'onGrid', href: '/products/on-grid/' },
  { key: 'micro', href: '/products/micro/' },
  { key: 'accessories', href: '/products/accessories/' },
];

export function whatsappLink(message: string): string {
  return `${contact.whatsappHref}?text=${encodeURIComponent(message)}`;
}
