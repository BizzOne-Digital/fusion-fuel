/**
 * Take-Home Kits — the client's "Create Your Own" kit builder (from her handoff doc).
 * Priced kits go in the cart; the rest are quote requests.
 */

export const TAKE_HOME_KITS = {
  categorySlug: 'mega-tea-kits',
  headline: 'Take-Home Kits',
  headlineEs: 'Kits para Llevar',
  builderSlug: 'take-home-kit-builder',
  builderSku: 'FFB-THK',
  createName: 'Create Your Own Take-Home Kit',
  createNameEs: 'Crea tu Propio Kit para Llevar',
  description:
    'Your favorites, your way. Choose a kit type, customize the ingredients and add it to your order.',
  extraFlavor: { slug: 'thk-extra-flavor', name: 'Additional flavor', price: 1 },
  hydrationUpgrade: { slug: 'thk-hydration-upgrade', name: 'Optional hydration', price: 3 },
  quoteNote:
    'Cozy Tea, Protein, Hydration Beauty and Immunity Tea Bundle kits are priced by request. Send your choices and we will confirm ingredients and pricing.',
} as const;

const LIFTOFF = ['Pomegranate', 'Pineapple', 'Orange', 'Tropical', 'Blackberry', 'Cola', 'Ginger'];
const HERBAL_TEA = [
  'Herbal tea — Peach',
  'Herbal tea — Raspberry',
  'Herbal tea — Chai',
  'Herbal tea — Ginger',
  'Herbal tea — Lemon',
];
const NRG = ['NRG — Regular', 'NRG — Passion fruit hibiscus'];
const ALOE = ['Mango', 'Mandarin', 'Cranberry'];
const COLLAGEN = ['Strawberry lemonade', 'Unflavored'];
const HYDRATION = ['H3O Orangeade', 'CR7 Drive Lemon-Lime', 'H24 Hydrate Watermelon'];
export const KIT_FLAVORINGS = [
  'Coconut',
  'Blue blast',
  'Cherry',
  'Watermelon',
  'Green apple',
  'Strawberry',
  'Lemonade',
  'Pineapple',
  'Rainbow candy',
  'Let Fusion recommend',
  'No flavoring',
] as const;
const BEST_DEFENSE = ['Orange Boost', 'Watermelon Lime', 'Honey Lemon Ginger'];

export interface KitField {
  key: string;
  label: string;
  choices: readonly string[];
  required: boolean;
  /** Free text instead of a picker. */
  text?: boolean;
  /** Choosing anything other than this value adds the hydration upgrade fee. */
  upgradeUnless?: string;
}

export interface KitType {
  key: string;
  name: string;
  summary: string;
  /** Dollars per kit; null = quote request. */
  price: number | null;
  variantSuffix?: string;
  fields: KitField[];
  /** Allow the paid additional flavoring. */
  extraFlavor: boolean;
}

const REMOVE = (what: string) => `Remove ${what}`;

export const KIT_TYPES: readonly KitType[] = [
  {
    key: 'mega-beauty',
    name: 'Mega Beauty Kit',
    summary: 'LiftOff, aloe, collagen, energy or herbal tea, and flavoring. $11.99 each.',
    price: 11.99,
    variantSuffix: 'MEGABEAUTY',
    extraFlavor: true,
    fields: [
      { key: 'liftoff', label: 'LiftOff', choices: [...LIFTOFF, REMOVE('LiftOff')], required: true },
      {
        key: 'tea',
        label: 'Herbal tea or NRG',
        choices: [...HERBAL_TEA, ...NRG, REMOVE('tea / energy')],
        required: true,
      },
      { key: 'aloe', label: 'Aloe', choices: [...ALOE, REMOVE('aloe')], required: true },
      { key: 'collagen', label: 'Collagen', choices: [...COLLAGEN, REMOVE('collagen')], required: true },
      { key: 'flavor', label: 'Flavoring', choices: KIT_FLAVORINGS, required: true },
      {
        key: 'hydration',
        label: 'Optional hydration (+$3 per kit)',
        choices: ['None', 'H3O', 'CR7', 'H24 Hydrate Watermelon'],
        required: false,
        upgradeUnless: 'None',
      },
    ],
  },
  {
    key: 'energy',
    name: 'Energy Tea Kit',
    summary: 'LiftOff, energy or herbal tea, and flavoring. Starting at $6.99.',
    price: 6.99,
    variantSuffix: 'ENERGY',
    extraFlavor: true,
    fields: [
      { key: 'liftoff', label: 'LiftOff', choices: [...LIFTOFF, REMOVE('LiftOff')], required: true },
      {
        key: 'tea',
        label: 'Herbal tea or NRG',
        choices: [...HERBAL_TEA, ...NRG, REMOVE('tea / energy')],
        required: true,
      },
      { key: 'flavor', label: 'Flavoring', choices: KIT_FLAVORINGS, required: true },
    ],
  },
  {
    key: 'hydration',
    name: 'Hydration Kit',
    summary: 'Choose H3O, CR7 Drive or H24 Hydrate Watermelon, plus aloe and one flavoring. Starting at $6.99.',
    price: 6.99,
    variantSuffix: 'HYDRATION',
    extraFlavor: true,
    fields: [
      { key: 'hydration', label: 'Hydration', choices: HYDRATION, required: true },
      { key: 'aloe', label: 'Aloe', choices: [...ALOE, REMOVE('aloe')], required: true },
      { key: 'flavor', label: 'Flavoring', choices: KIT_FLAVORINGS, required: true },
    ],
  },
  {
    key: 'hydration-beauty',
    name: 'Hydration Beauty Kit',
    summary: 'Hydration, LiftOff, collagen and flavoring. Price by request.',
    price: null,
    extraFlavor: false,
    fields: [
      { key: 'hydration', label: 'Hydration', choices: HYDRATION, required: true },
      { key: 'liftoff', label: 'LiftOff', choices: [...LIFTOFF, REMOVE('LiftOff')], required: true },
      { key: 'collagen', label: 'Collagen', choices: [...COLLAGEN, REMOVE('collagen')], required: true },
      { key: 'flavor', label: 'Flavoring', choices: KIT_FLAVORINGS, required: true },
    ],
  },
  {
    key: 'cozy',
    name: 'Cozy Tea Kit',
    summary: 'Herbal tea and flavoring. Enjoy hot! Price by request.',
    price: null,
    extraFlavor: false,
    fields: [
      { key: 'tea', label: 'Herbal tea', choices: HERBAL_TEA, required: true },
      { key: 'flavor', label: 'Flavoring', choices: KIT_FLAVORINGS, required: true },
    ],
  },
  {
    key: 'protein',
    name: 'Protein Kit',
    summary: 'Tell us the protein products or ingredients you want. We confirm ingredients and pricing.',
    price: null,
    extraFlavor: false,
    fields: [
      {
        key: 'details',
        label: 'Products or ingredients you want',
        choices: [],
        required: true,
        text: true,
      },
    ],
  },
  {
    key: 'immunity',
    name: 'Immunity Tea Bundle',
    summary:
      '10 tea kits (LiftOff, herbal tea, aloe and fruit flavoring) plus one 10-tablet tube of Best Defense. Quantity means number of bundles. Price by request.',
    price: null,
    extraFlavor: false,
    fields: [
      { key: 'defense', label: 'Best Defense flavor', choices: BEST_DEFENSE, required: true },
    ],
  },
];

export function kitType(key: string): KitType | undefined {
  return KIT_TYPES.find((entry) => entry.key === key);
}

export function takeHomeKitVariantSku(type: KitType): string {
  return type.variantSuffix ? `${TAKE_HOME_KITS.builderSku}-${type.variantSuffix}` : '';
}

export function isTakeHomeKitBuilder(slug: string): boolean {
  return slug === TAKE_HOME_KITS.builderSlug;
}

/** Per-kit price in dollars for a chosen kit and set of picks; null for quote-only kits. */
export function takeHomeKitUnitPrice(
  type: KitType,
  values: Record<string, string>
): number | null {
  if (type.price == null) return null;
  let total = type.price;
  if (type.extraFlavor && values.extraFlavor && values.extraFlavor !== 'None') {
    total += TAKE_HOME_KITS.extraFlavor.price;
  }
  const upgrade = type.fields.find((field) => field.upgradeUnless);
  if (upgrade && values[upgrade.key] && values[upgrade.key] !== upgrade.upgradeUnless) {
    total += TAKE_HOME_KITS.hydrationUpgrade.price;
  }
  return Math.round(total * 100) / 100;
}
