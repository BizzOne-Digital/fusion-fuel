/**
 * Orderable menu items with simple choices (size + option pickers), taken from the
 * client's menu: hot favorites, hydration drinks and dirty soda kits.
 * One source of truth for the product pages and the one-time DB script.
 */

import { DIRTY_SODA_MENU } from '@/lib/dirty-soda-menu';

export interface ConfiguredSize {
  slug: string;
  name: string;
  /** Dollars. */
  price: number;
  suffix: string;
}

export interface ConfiguredOptionGroup {
  key: string;
  label: string;
  required: boolean;
  /** Empty choices = free-text field. */
  choices: readonly string[];
  /** Only show this group while another group has a given value. */
  showIf?: { key: string; equals: string };
  placeholder?: string;
}

export interface ConfiguredProduct {
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  categorySlug: string;
  sizeLabel: string;
  sizes: readonly ConfiguredSize[];
  optionGroups: readonly ConfiguredOptionGroup[];
  note?: string;
  /** Short descriptions shown under a chosen option, keyed by option value. */
  optionDescriptions?: Record<string, string>;
}

export interface ConfiguredCategory {
  slug: string;
  name: string;
  nameEs: string;
  description: string;
  order: number;
  image: string;
}

export const CONFIGURED_CATEGORIES: readonly ConfiguredCategory[] = [
  {
    slug: 'hydration-drinks',
    name: 'Hydration Drinks',
    nameEs: 'Bebidas de Hidratación',
    description: 'Caffeine-free hydration drinks, with or without protein.',
    order: 5.5,
    image: '/images/mega-tea.png',
  },
  {
    slug: 'hot-favorites',
    name: 'Hot Favorites',
    nameEs: 'Favoritos Calientes',
    description: 'Hot teas, hot chocolate and immunity shots.',
    order: 8.3,
    image: '/images/mega-tea.png',
  },
  {
    slug: DIRTY_SODA_MENU.slug,
    name: DIRTY_SODA_MENU.headline,
    nameEs: 'Kits de Dirty Soda para Llevar',
    description: DIRTY_SODA_MENU.intro,
    order: DIRTY_SODA_MENU.order,
    image: DIRTY_SODA_MENU.image.url,
  },
];

const KIT_OWN = 'Create Your Own';

const dirtySoda = DIRTY_SODA_MENU;

export const CONFIGURED_PRODUCTS: readonly ConfiguredProduct[] = [
  {
    slug: 'hot-tea',
    sku: 'FFB-HOTTEA',
    name: 'Hot Tea',
    shortDescription: 'Hot tea, 10 oz.',
    categorySlug: 'hot-favorites',
    sizeLabel: 'Size',
    sizes: [{ slug: '10oz', name: '10 oz', price: 4.99, suffix: '10OZ' }],
    optionGroups: [
      {
        key: 'flavor',
        label: 'Flavor',
        required: true,
        choices: [
          'Raspberry',
          'Lemon',
          'Original',
          'Peach',
          'Hibiscus Passion Fruit',
          'Cinnamon Chai',
          'Chai',
          'Ginger',
        ],
      },
    ],
  },
  {
    slug: 'hot-chocolate',
    sku: 'FFB-HOTCHOC',
    name: 'Hot Chocolate',
    shortDescription: 'Hot chocolate, 10 oz.',
    categorySlug: 'hot-favorites',
    sizeLabel: 'Size',
    sizes: [{ slug: '10oz', name: '10 oz', price: 6.99, suffix: '10OZ' }],
    optionGroups: [],
  },
  {
    slug: 'immunity-shot',
    sku: 'FFB-IMMSHOT',
    name: 'Immunity Shot',
    shortDescription: 'Immunity shot, 4 oz bottle.',
    categorySlug: 'hot-favorites',
    sizeLabel: 'Size',
    sizes: [{ slug: '4oz', name: '4 oz bottle', price: 4.99, suffix: '4OZ' }],
    optionGroups: [],
  },
  {
    slug: 'hydration-drink',
    sku: 'FFB-HYDR',
    name: 'Hydration Drink — Caffeine-Free',
    shortDescription: 'Caffeine-free hydration drink with aloe and your choice of flavor. No protein.',
    categorySlug: 'hydration-drinks',
    sizeLabel: 'Size',
    sizes: [
      { slug: '24oz', name: '24 oz', price: 7.99, suffix: '24OZ' },
      { slug: '32oz', name: '32 oz', price: 9.99, suffix: '32OZ' },
    ],
    optionGroups: [
      {
        key: 'drink',
        label: 'Hydration drink',
        required: true,
        choices: ['H3O Orange', 'CR7', 'H24 Hydrate Watermelon', 'Mustangs Hydration Drink'],
      },
      {
        key: 'flavor',
        label: 'Choice of flavor',
        required: false,
        choices: [],
        placeholder: 'Tell us the flavor you would like',
      },
    ],
    optionDescriptions: {
      'H3O Orange': 'H3O Orange + aloe + your choice of flavor. No protein. Caffeine-free.',
      CR7: 'CR7 — lemon-lime electrolyte hydration. Caffeine-free.',
      'H24 Hydrate Watermelon':
        'Hydrate Watermelon + aloe + your choice of flavor. No protein. Caffeine-free.',
      'Mustangs Hydration Drink':
        'H3O Orange + Mango Tangerine + Blue Raspberry. Caffeine-free.',
    },
  },
  {
    slug: 'hydration-protein-drink',
    sku: 'FFB-HYDRPRO',
    name: 'Hydration + Protein — Caffeine-Free',
    shortDescription: 'Caffeine-free hydration with protein and aloe. No LiftOff, NRG or collagen.',
    categorySlug: 'hydration-drinks',
    sizeLabel: 'Size',
    sizes: [
      { slug: '24oz', name: '24 oz', price: 9.99, suffix: '24OZ' },
      { slug: '32oz', name: '32 oz', price: 11.99, suffix: '32OZ' },
    ],
    optionGroups: [
      {
        key: 'flavor',
        label: 'Flavor',
        required: true,
        choices: [
          'Dancing Queen',
          'Pink Spotlight',
          'Berry Main Character',
          'Wild & Confident',
          'Tropical Diva',
          'Sunset Sass',
        ],
      },
    ],
    optionDescriptions: {
      'Dancing Queen': 'H3O Orange + Mango Peach Protein + Blue Blossom + aloe',
      'Pink Spotlight': 'Hydrate Watermelon + Lemonade Protein + strawberry + dragon fruit + aloe',
      'Berry Main Character': 'H3O Orange + Wild Berry Protein + pomegranate + strawberry + aloe',
      'Wild & Confident': 'Hydrate Watermelon + Wild Berry Protein + strawberry + blackberry + aloe',
      'Tropical Diva': 'H3O Orange + Mango Peach Protein + pineapple + coconut + aloe',
      'Sunset Sass': 'H3O Orange + Lemonade Protein + blood orange + strawberry + aloe',
    },
    note: 'All six protein blends include aloe. No LiftOff, NRG or collagen.',
  },
  {
    slug: 'dirty-soda-kit',
    sku: 'FFB-DSODA',
    name: 'Dirty Soda To-Go Kit',
    shortDescription: 'Sparkling water, flavored syrups and optional milk, packed in a grab-and-go kit.',
    categorySlug: DIRTY_SODA_MENU.slug,
    sizeLabel: 'Size and caffeine',
    sizes: [
      { slug: '24oz', name: '24 oz — caffeine-free', price: 7.5, suffix: '24OZ' },
      { slug: '32oz', name: '32 oz — caffeine-free', price: 8.5, suffix: '32OZ' },
      { slug: '24oz-caf', name: '24 oz — with caffeine', price: 8.5, suffix: '24OZCAF' },
      { slug: '32oz-caf', name: '32 oz — with caffeine', price: 9.5, suffix: '32OZCAF' },
    ],
    optionGroups: [
      {
        key: 'kit',
        label: 'Kit',
        required: true,
        choices: [...dirtySoda.signatureKits.map((kit) => kit.name), KIT_OWN],
      },
      {
        key: 'can',
        label: 'Can flavor',
        required: true,
        choices: dirtySoda.createYourOwn.canFlavors,
        showIf: { key: 'kit', equals: KIT_OWN },
      },
      {
        key: 'syrup1',
        label: 'Syrup flavor 1',
        required: true,
        choices: dirtySoda.createYourOwn.syrupFlavors,
        showIf: { key: 'kit', equals: KIT_OWN },
      },
      {
        key: 'syrup2',
        label: 'Syrup flavor 2',
        required: true,
        choices: dirtySoda.createYourOwn.syrupFlavors,
        showIf: { key: 'kit', equals: KIT_OWN },
      },
      {
        key: 'milk',
        label: 'Milk',
        required: true,
        choices: ['2 milk portions', 'No milk'],
        showIf: { key: 'kit', equals: KIT_OWN },
      },
    ],
    optionDescriptions: Object.fromEntries(
      dirtySoda.signatureKits.map((kit) => [
        kit.name,
        'liftOff' in kit ? `${kit.recipe}. ${kit.liftOff}.` : kit.recipe,
      ])
    ),
    note: dirtySoda.caffeineNote,
  },
];

export function configuredProduct(slug: string): ConfiguredProduct | null {
  return CONFIGURED_PRODUCTS.find((product) => product.slug === slug) ?? null;
}

export function isConfiguredProduct(slug: string): boolean {
  return CONFIGURED_PRODUCTS.some((product) => product.slug === slug);
}

export function configuredVariantSku(product: ConfiguredProduct, sizeSlug: string): string {
  const size = product.sizes.find((entry) => entry.slug === sizeSlug);
  return size ? `${product.sku}-${size.suffix}` : '';
}
