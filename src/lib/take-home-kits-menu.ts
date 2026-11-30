/**
 * Take-Home Kits — the client's "Create Your Own" kit builder (from her handoff doc).
 *
 * This file only holds the STARTING data. Once the product exists in the database,
 * everything here (kit types, choices, prices, extras) is edited in Admin → Products.
 */

import type { ProductOptionChoice, ProductOptionGroup } from '@/types';

export const TAKE_HOME_KITS = {
  categorySlug: 'mega-tea-kits',
  /** Shown instead of the stored category name only while it is still the old default. */
  headline: 'Take-Home Kits',
  headlineEs: 'Kits para Llevar',
  legacyCategoryName: 'Mega Tea Kits',
  builderSlug: 'take-home-kit-builder',
  builderSku: 'FFB-THK',
  createName: 'Create Your Own Take-Home Kit',
  createNameEs: 'Crea tu Propio Kit para Llevar',
  description:
    'Your favorites, your way. Choose a kit type, customize the ingredients and add it to your order.',
  note: 'Cozy Tea, Protein, Hydration Beauty and Immunity Tea Bundle kits are priced by request. Send your choices and we will confirm ingredients and pricing.',
  extraFlavor: { slug: 'thk-extra-flavor', name: 'Additional flavor (per kit)', price: 1 },
  hydrationUpgrade: { slug: 'thk-hydration-upgrade', name: 'Optional hydration (per kit)', price: 3 },
} as const;

/** Priced kit types: starting variants. Other kit types are quote requests. */
export const TAKE_HOME_KIT_VARIANTS = [
  { suffix: 'MEGABEAUTY', name: 'Mega Beauty Kit', price: 11.99 },
  { suffix: 'ENERGY', name: 'Energy Tea Kit', price: 6.99 },
  { suffix: 'HYDRATION', name: 'Hydration Kit', price: 6.99 },
] as const;

const sku = (suffix: string) => `${TAKE_HOME_KITS.builderSku}-${suffix}`;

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
const FLAVORINGS = [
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
];
const EXTRA_FLAVORINGS = FLAVORINGS.filter(
  (flavor) => flavor !== 'No flavoring' && flavor !== 'Let Fusion recommend'
);
const BEST_DEFENSE = ['Orange Boost', 'Watermelon Lime', 'Honey Lemon Ginger'];

const MEGA = 'Mega Beauty Kit';
const ENERGY = 'Energy Tea Kit';
const HYDRATION_KIT = 'Hydration Kit';
const HYDRATION_BEAUTY = 'Hydration Beauty Kit';
const COZY = 'Cozy Tea Kit';
const PROTEIN = 'Protein Kit';
const IMMUNITY = 'Immunity Tea Bundle';

const plain = (labels: string[]): ProductOptionChoice[] => labels.map((label) => ({ label }));
const withRemove = (labels: string[], what: string): ProductOptionChoice[] =>
  plain([...labels, `Remove ${what}`]);

/** Starting option groups for the builder product. */
export function takeHomeKitOptionGroups(): ProductOptionGroup[] {
  return [
    {
      key: 'kit',
      label: 'Kit type',
      required: true,
      selectsVariant: true,
      choices: [
        { label: MEGA, description: 'LiftOff, aloe, collagen, energy or herbal tea, and flavoring.', variantSku: sku('MEGABEAUTY') },
        { label: ENERGY, description: 'LiftOff, energy or herbal tea, and flavoring.', variantSku: sku('ENERGY') },
        { label: HYDRATION_KIT, description: 'Choose H3O, CR7 Drive or H24 Hydrate Watermelon, plus aloe and one flavoring.', variantSku: sku('HYDRATION') },
        { label: HYDRATION_BEAUTY, description: 'Hydration, LiftOff, collagen and flavoring. Price by request.' },
        { label: COZY, description: 'Herbal tea and flavoring. Enjoy hot! Price by request.' },
        { label: PROTEIN, description: 'Tell us the protein products or ingredients you want. Price by request.' },
        { label: IMMUNITY, description: '10 tea kits (LiftOff, herbal tea, aloe and fruit flavoring) plus one 10-tablet tube of Best Defense. Quantity means number of bundles. Price by request.' },
      ],
    },
    {
      key: 'hydration',
      label: 'Hydration',
      required: true,
      showIfKey: 'kit',
      showIfValues: [HYDRATION_KIT, HYDRATION_BEAUTY],
      choices: plain(HYDRATION),
    },
    {
      key: 'liftoff',
      label: 'LiftOff',
      required: true,
      showIfKey: 'kit',
      showIfValues: [MEGA, ENERGY, HYDRATION_BEAUTY],
      choices: withRemove(LIFTOFF, 'LiftOff'),
    },
    {
      key: 'tea',
      label: 'Herbal tea or NRG',
      required: true,
      showIfKey: 'kit',
      showIfValues: [MEGA, ENERGY],
      choices: withRemove([...HERBAL_TEA, ...NRG], 'tea / energy'),
    },
    {
      key: 'cozytea',
      label: 'Herbal tea',
      required: true,
      showIfKey: 'kit',
      showIfValues: [COZY],
      choices: plain(HERBAL_TEA),
    },
    {
      key: 'aloe',
      label: 'Aloe',
      required: true,
      showIfKey: 'kit',
      showIfValues: [MEGA, HYDRATION_KIT],
      choices: withRemove(ALOE, 'aloe'),
    },
    {
      key: 'collagen',
      label: 'Collagen',
      required: true,
      showIfKey: 'kit',
      showIfValues: [MEGA, HYDRATION_BEAUTY],
      choices: withRemove(COLLAGEN, 'collagen'),
    },
    {
      key: 'flavor',
      label: 'Flavoring',
      required: true,
      showIfKey: 'kit',
      showIfValues: [MEGA, ENERGY, HYDRATION_KIT, HYDRATION_BEAUTY, COZY],
      choices: plain(FLAVORINGS),
    },
    {
      key: 'optionalhydration',
      label: 'Optional hydration (extra charge per kit)',
      required: false,
      showIfKey: 'kit',
      showIfValues: [MEGA],
      choices: [
        { label: 'None' },
        ...['H3O', 'CR7', 'H24 Hydrate Watermelon'].map((label) => ({
          label,
          addInSlug: TAKE_HOME_KITS.hydrationUpgrade.slug,
        })),
      ],
    },
    {
      key: 'extraflavor',
      label: 'Additional flavor (extra charge per kit)',
      required: false,
      showIfKey: 'kit',
      showIfValues: [MEGA, ENERGY, HYDRATION_KIT],
      choices: [
        { label: 'None' },
        ...EXTRA_FLAVORINGS.map((label) => ({ label, addInSlug: TAKE_HOME_KITS.extraFlavor.slug })),
      ],
    },
    {
      key: 'details',
      label: 'Products or ingredients you want',
      required: true,
      text: true,
      showIfKey: 'kit',
      showIfValues: [PROTEIN],
      choices: [],
    },
    {
      key: 'defense',
      label: 'Best Defense flavor',
      required: true,
      showIfKey: 'kit',
      showIfValues: [IMMUNITY],
      choices: plain(BEST_DEFENSE),
    },
    {
      key: 'notes',
      label: 'Customization notes',
      required: false,
      text: true,
      choices: [],
    },
  ];
}

export function isTakeHomeKitBuilder(slug: string): boolean {
  return slug === TAKE_HOME_KITS.builderSlug;
}
