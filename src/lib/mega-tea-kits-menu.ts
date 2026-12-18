/** Mega Tea Kits — one kit product per flavor collection. */

import { FLAVOR_COLLECTIONS, MENU_FLAVORS, type FlavorCollectionSlug } from '@/lib/menu-flavors';

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

/** Make Your Own Mega Tea Kit — all collections, pick any flavor enhancer. */
export const MEGA_TEA_KIT_PRODUCT_SLUG = 'mega-tea-kit-builder';

export const MEGA_TEA_KITS_MENU = {
  headline: 'Mega Tea Kits',
  description: 'Make loaded teas at home with premium boosters and your choice of flavor enhancer.',
  price: 11.99,
  heroImage: {
    url: '/images/mega-tea-kits/hero.jpg',
    alt: 'Mega Tea Kit with colorful flavor pouches and an iced loaded tea',
  },
  factsImage: {
    url: '/images/mega-tea-kits/facts.jpg',
    alt: 'Fusion take-home kits — individually packaged kits with ingredients such as herbal tea, LiftOff, aloe, and beverage enhancer. Ingredients vary by kit type.',
  },
  kitProducts: [
    'Herbal Tea Concentrate',
    'LiftOff',
    'Collagen',
    'Aloe',
    'Beverage Enhancer',
  ] as const,
  convenienceNote:
    'Mega Tea Kits are individually packaged for consumer convenience — everything you need to make loaded tea at home.',
  includes: [
    'Probiotics',
    'Collagen',
    'Lift Off',
    'NRG',
    'Tea',
  ] as const,
  flavorPickerLimit: 1,
  optionalAddOns: [
    { slug: 'mtk-probiotics', name: 'Probiotics', price: 2 },
    { slug: 'mtk-collagen', name: 'Collagen', price: 3 },
    { slug: 'mtk-lift-off', name: 'Lift Off', price: 3 },
    { slug: 'mtk-nrg', name: 'NRG', price: 2 },
    { slug: 'mtk-tea', name: 'Tea', price: 2 },
  ] as const,
} as const;

export const MAKE_YOUR_OWN_MEGA_TEA_KIT = {
  name: 'Make Your Own Mega Tea Kit',
  description: MEGA_TEA_KITS_MENU.description,
  image: MEGA_TEA_KITS_MENU.heroImage,
} as const;

export function megaTeaKitOptionalAddInSlugs(): string[] {
  return MEGA_TEA_KITS_MENU.optionalAddOns.map((addOn) => addOn.slug);
}

export const MEGA_TEA_KIT_COLLECTIONS = FLAVOR_COLLECTIONS.map((collection) => ({
  collectionSlug: collection.slug,
  productSlug: `mega-tea-kit-${collection.slug}`,
  name: collection.name,
  description: collection.description,
}));

export function megaTeaKitCollectionFlavorNames(collectionSlug: FlavorCollectionSlug): string[] {
  return MENU_FLAVORS.filter((flavor) => flavor.collection === collectionSlug).map(
    (flavor) => flavor.name
  );
}

export function megaTeaKitCollectionFlavorList(collectionSlug: FlavorCollectionSlug): string {
  return megaTeaKitCollectionFlavorNames(collectionSlug).join(', ');
}

export interface MegaTeaKitMenuFlavor {
  slug: string;
  name: string;
  color: string;
  isNew: boolean;
}

export function megaTeaKitCollectionMenuFlavors(
  collectionSlug: FlavorCollectionSlug
): MegaTeaKitMenuFlavor[] {
  return MENU_FLAVORS.filter((flavor) => flavor.collection === collectionSlug).map((flavor) => ({
    slug: flavor.slug,
    name: flavor.name,
    color: flavor.color,
    isNew: flavor.isNew,
  }));
}

export function megaTeaKitProductSlug(collectionSlug: string): string {
  return `mega-tea-kit-${collectionSlug}`;
}

export function isMegaTeaKitBuilderProduct(slug: string): boolean {
  return slug === MEGA_TEA_KIT_PRODUCT_SLUG;
}

export function isMegaTeaKitProduct(slug: string): boolean {
  return slug.startsWith('mega-tea-kit-') && slug !== MEGA_TEA_KIT_PRODUCT_SLUG;
}

export function isMegaTeaKitDetailProduct(slug: string): boolean {
  return isMegaTeaKitProduct(slug) || isMegaTeaKitBuilderProduct(slug);
}

export function megaTeaKitCollectionFromProduct(slug: string): FlavorCollectionSlug | null {
  if (!isMegaTeaKitProduct(slug)) return null;
  return slug.replace('mega-tea-kit-', '') as FlavorCollectionSlug;
}

export function megaTeaKitProductName(collectionName: string): string {
  return `Mega Tea Kit — ${collectionName}`;
}

/** The old flat kit price (cents) that older stored kit products may still carry. */
export const LEGACY_KIT_PRICE_CENTS = 1200;

export function megaTeaKitPriceCents(): number {
  return Math.round(MEGA_TEA_KITS_MENU.price * 100);
}

export function megaTeaKitPricingSummary(): string {
  return `Mega Beauty ${formatUsd(MEGA_TEA_KITS_MENU.price)} · Energy and Hydration starting at ${formatUsd(6.99)}`;
}

export function megaTeaKitIncludesSummary(): string {
  return MEGA_TEA_KITS_MENU.includes.join(', ');
}

export function megaTeaKitDescriptionHtml(collectionName?: string): string {
  void collectionName;
  return '';
}

export function megaTeaKitFlavorNote(flavorName: string): string {
  return `Flavor: ${flavorName}`;
}

export function megaTeaKitShortDescription(collectionName?: string): string {
  const label = collectionName ? megaTeaKitProductName(collectionName) : 'Mega Tea Kit';
  return `${label}. ${megaTeaKitPricingSummary()}.`;
}
