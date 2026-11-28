/** Protein coffee menu from client poster — iced sizes and flavor list. */

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export const PROTEIN_COFFEE_PRODUCT_SLUG = 'protein-coffee';

export const PROTEIN_COFFEE = {
  headline: 'Protein Coffee',
  servingNote: 'Iced 24 oz & 32 oz — Hot 12 oz',
  galleryImages: [
    {
      url: '/images/protein-coffee/iced-lineup.png',
      alt: 'Lineup of iced protein coffees on the counter',
    },
    {
      url: '/images/protein-coffee/mocha-drizzle.png',
      alt: 'Iced protein coffee with chocolate drizzle and straws',
    },
  ] as const,
  icedSizes: [
    { slug: '24oz', name: '24 oz Iced', price: 7.99, variantSuffix: 'ICED24' },
    { slug: '32oz', name: '32 oz Iced', price: 10.99, variantSuffix: 'ICED32' },
  ] as const,
  /** Hot protein coffee: same flavors as iced, one size only. */
  hotSizes: [{ slug: '12oz-hot', name: '12 oz Hot', price: 7.99, variantSuffix: 'HOT12' }] as const,
  optionalAddOns: [
    { slug: 'pcof-collagen', name: 'Collagen', price: 3.0 },
    { slug: 'pcof-fiber-unflavored', name: 'Fiber (Unflavored)', price: 2.0 },
    { slug: 'pcof-probiotics', name: 'Probiotics', price: 2.0 },
    { slug: 'pcof-creatine', name: 'Creatine', price: 2.0 },
    { slug: 'pcof-immunity-essentials', name: 'Immunity Essentials', price: 2.0 },
    { slug: 'pcof-additional-flavoring', name: 'Additional Flavoring', price: 1.0 },
    { slug: 'pcof-cinnamon', name: 'Cinnamon', price: 0.5 },
    { slug: 'pcof-whipped-cream', name: 'Whipped Cream', price: 1.0 },
    { slug: 'pcof-foam', name: 'Foam', price: 1.0 },
    { slug: 'pcof-caramel-drizzle', name: 'Caramel Drizzle', price: 0.5 },
    { slug: 'pcof-chocolate-drizzle', name: 'Chocolate Drizzle', price: 0.5 },
    { slug: 'pcof-vanilla', name: 'Vanilla Protein', price: 3.0 },
    { slug: 'pcof-chocolate', name: 'Chocolate Protein', price: 3.0 },
    { slug: 'pcof-peanuts', name: 'Peanuts Protein', price: 3.0 },
  ] as const,
  formula1Flavors: [
    { slug: 'pcof-f1-vanilla', name: 'Vanilla', price: 2.0 },
    { slug: 'pcof-f1-cookies-cream', name: 'Cookies & Cream', price: 2.0 },
    { slug: 'pcof-f1-chocolate', name: 'Chocolate', price: 2.0 },
    { slug: 'pcof-f1-dulce-de-leche', name: 'Dulce de Leche', price: 2.0 },
  ] as const,
  footerNotes: [
    'Optional collagen, fiber, probiotics, creatine, and more',
    'Ask for flavor available',
  ],
  flavors: [
    { slug: 'house-blend', name: 'House Blend' },
    { slug: 'hazelnut', name: 'Hazelnut' },
    { slug: 'salted-caramel', name: 'Salted Caramel' },
    { slug: 'french-vanilla', name: 'French Vanilla' },
    { slug: 'white-chocolate', name: 'White Chocolate' },
    { slug: 'brown-sugar-cinnamon', name: 'Brown Sugar Cinnamon' },
    { slug: 'dirty-vanilla-chai', name: 'Dirty Vanilla Chai' },
    { slug: 'caramel-macchiato', name: 'Caramel Macchiato' },
    { slug: 'mocha', name: 'Mocha' },
    { slug: 'apple-caramel', name: 'Apple Caramel' },
    { slug: 'honey-bear', name: 'Honey Bear' },
    { slug: 'white-pumpkin', name: 'White Pumpkin' },
    { slug: 'cozy-cinnamon-crunch', name: 'Cozy Cinnamon Crunch' },
    { slug: 'campfire-smores', name: 'Campfire S’mores' },
  ],
  /** Specialty flavors (flyer photos and the tumbler note). */
  specialtyFlavorSlugs: [
    'dirty-vanilla-chai',
    'honey-bear',
    'white-pumpkin',
    'cozy-cinnamon-crunch',
    'campfire-smores',
  ],
  /** Only Dirty Vanilla Chai costs more iced; hot stays at the flat hot price. */
  premiumIcedFlavorSlugs: ['dirty-vanilla-chai'],
  premiumIcedPrices: { '24oz': 8.99, '32oz': 11.99 },
} as const;

/** Client flyers used as the product photo when a specialty flavor is selected. */
const SPECIALTY_IMAGES: Record<string, string> = {
  'honey-bear': '/images/protein-coffee/specialty/honey-bear.png',
  'white-pumpkin': '/images/protein-coffee/specialty/white-pumpkin.png',
  'cozy-cinnamon-crunch': '/images/protein-coffee/specialty/cozy-cinnamon-crunch.png',
  'campfire-smores': '/images/protein-coffee/specialty/campfire-smores.png',
  'dirty-vanilla-chai': '/images/protein-coffee/specialty/specialty-lineup.png',
};

export function proteinCoffeeSpecialtyImage(flavorSlug: string): string | undefined {
  return SPECIALTY_IMAGES[flavorSlug];
}

export const PROTEIN_COFFEE_FLAVOR_DESCRIPTIONS: Record<string, string> = {
  'honey-bear':
    'House blend protein coffee, honey + brown sugar cinnamon syrups, vanilla cold foam + Teddy Grahams.',
  'dirty-vanilla-chai': 'House blend coffee + French vanilla + chai herbal tea + cinnamon.',
};

export const PROTEIN_COFFEE_SPECIALTY_NOTE =
  'Specialty iced coffees can be served in a 24 oz reusable plastic snow globe tumbler, individually boxed, for an additional fee.';

/** Per-size price overrides for a specialty flavor; undefined for standard flavors. */
export function proteinCoffeeSpecialtyPrices(
  flavorSlug: string
): Partial<Record<string, number>> | undefined {
  return (PROTEIN_COFFEE.premiumIcedFlavorSlugs as readonly string[]).includes(flavorSlug)
    ? { ...PROTEIN_COFFEE.premiumIcedPrices }
    : undefined;
}

export type ProteinCoffeeFlavor = (typeof PROTEIN_COFFEE.flavors)[number];

/** Every size offered, iced first then hot. */
export const PROTEIN_COFFEE_SIZES = [...PROTEIN_COFFEE.icedSizes, ...PROTEIN_COFFEE.hotSizes] as const;

/** Static price lookup for any size (iced or hot). */
export function proteinCoffeeIcedPriceCents(sizeSlug: string): number {
  const size = PROTEIN_COFFEE_SIZES.find((entry) => entry.slug === sizeSlug);
  return size ? Math.round(size.price * 100) : 0;
}

export function proteinCoffeePricingSummary(): string {
  return PROTEIN_COFFEE_SIZES
    .map((size) => `${size.name} ${formatUsd(size.price)}`)
    .join(' · ');
}

export function proteinCoffeeOptionalAddInSlugs(): string[] {
  return [
    ...PROTEIN_COFFEE.optionalAddOns.map((addOn) => addOn.slug),
    ...PROTEIN_COFFEE.formula1Flavors.map((flavor) => flavor.slug),
  ];
}

export function proteinCoffeeFormula1AddInSlugs(): string[] {
  return PROTEIN_COFFEE.formula1Flavors.map((flavor) => flavor.slug);
}

export function proteinCoffeeOptionalAddOnsSummary(): string {
  return PROTEIN_COFFEE.optionalAddOns
    .map((addOn) => `${addOn.name} ${formatUsd(addOn.price)}`)
    .join(' · ');
}

export function isProteinCoffeeProduct(slug: string): boolean {
  return slug === PROTEIN_COFFEE_PRODUCT_SLUG;
}

export function proteinCoffeeFlavorNote(flavorName: string): string {
  return `Flavor: ${flavorName}`;
}

export function proteinCoffeeFlavorImage(flavorSlug: string): { url: string; alt: string } {
  const flavor = PROTEIN_COFFEE.flavors.find((entry) => entry.slug === flavorSlug);
  const index = PROTEIN_COFFEE.flavors.findIndex((entry) => entry.slug === flavorSlug);
  const image =
    index >= 0
      ? PROTEIN_COFFEE.galleryImages[index % PROTEIN_COFFEE.galleryImages.length]
      : PROTEIN_COFFEE.galleryImages[0];

  return { url: image.url, alt: flavor?.name ?? image.alt };
}

export function proteinCoffeeVariantSku(sizeSlug: string, flavorSlug?: string): string {
  const slug = sizeSlug.trim();
  if (!slug) return '';
  const base = `FFB-PCOF-${slug.toUpperCase()}`;
  const flavor = flavorSlug?.trim();
  return flavor ? `${base}.${flavor.toLowerCase()}` : base;
}

export function proteinCoffeeFlavorList(): string {
  return PROTEIN_COFFEE.flavors.map((flavor) => flavor.name).join(', ');
}

export function proteinCoffeeProductShortDescription(): string {
  return 'Iced or hot protein coffee — choose your flavor, size, and add-ons.';
}

export function proteinCoffeeProductDescriptionHtml(): string {
  return '';
}

export function proteinCoffeeDescriptionHtml(flavorName: string): string {
  void flavorName;
  return '';
}
