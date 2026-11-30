/**
 * STARTING data for the orderable items with choices: hot favorites, hydration drinks,
 * dirty soda kits and the Take-Home Kit builder.
 *
 * This is only used to create the products (scripts/add-new-menu-items.ts) and as a safety
 * fallback. Once a product is in the database, sizes, prices, descriptions, photos and all
 * option lists are edited in Admin → Products.
 */

import { DIRTY_SODA_MENU } from '@/lib/dirty-soda-menu';
import {
  TAKE_HOME_KITS,
  TAKE_HOME_KIT_VARIANTS,
  takeHomeKitOptionGroups,
} from '@/lib/take-home-kits-menu';
import type { ProductOptionChoice, ProductOptionGroup } from '@/types';

export interface ConfiguredSize {
  slug: string;
  name: string;
  /** Dollars. */
  price: number;
  suffix: string;
}

export interface ConfiguredProduct {
  slug: string;
  sku: string;
  name: string;
  nameEs?: string;
  shortDescription: string;
  /** Plain-text note shown under the options. */
  description: string;
  categorySlug: string;
  sizes: readonly ConfiguredSize[];
  optionGroups: ProductOptionGroup[];
  /** Add-in slugs (from CONFIGURED_ADDINS) this product may charge. */
  addInSlugs?: readonly string[];
}

export interface ConfiguredCategory {
  slug: string;
  name: string;
  nameEs: string;
  description: string;
  order: number;
  image: string;
}

export interface ConfiguredAddIn {
  slug: string;
  name: string;
  price: number;
  category: string;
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

export const CONFIGURED_ADDINS: readonly ConfiguredAddIn[] = [
  {
    slug: TAKE_HOME_KITS.extraFlavor.slug,
    name: TAKE_HOME_KITS.extraFlavor.name,
    price: TAKE_HOME_KITS.extraFlavor.price,
    category: 'take-home-kits',
  },
  {
    slug: TAKE_HOME_KITS.hydrationUpgrade.slug,
    name: TAKE_HOME_KITS.hydrationUpgrade.name,
    price: TAKE_HOME_KITS.hydrationUpgrade.price,
    category: 'take-home-kits',
  },
];

const KIT_OWN = 'Create Your Own';
const dirtySoda = DIRTY_SODA_MENU;
const plain = (labels: readonly string[]): ProductOptionChoice[] => labels.map((label) => ({ label }));

export const CONFIGURED_PRODUCTS: readonly ConfiguredProduct[] = [
  {
    slug: 'hot-tea',
    sku: 'FFB-HOTTEA',
    name: 'Hot Tea',
    shortDescription: 'Hot tea, 10 oz.',
    description: '',
    categorySlug: 'hot-favorites',
    sizes: [{ slug: '10oz', name: '10 oz', price: 4.99, suffix: '10OZ' }],
    optionGroups: [
      {
        key: 'flavor',
        label: 'Flavor',
        required: true,
        choices: plain([
          'Raspberry',
          'Lemon',
          'Original',
          'Peach',
          'Hibiscus Passion Fruit',
          'Cinnamon Chai',
          'Chai',
          'Ginger',
        ]),
      },
    ],
  },
  {
    slug: 'hot-chocolate',
    sku: 'FFB-HOTCHOC',
    name: 'Hot Chocolate',
    shortDescription: 'Hot chocolate, 10 oz.',
    description: '',
    categorySlug: 'hot-favorites',
    sizes: [{ slug: '10oz', name: '10 oz', price: 6.99, suffix: '10OZ' }],
    optionGroups: [],
  },
  {
    slug: 'immunity-shot',
    sku: 'FFB-IMMSHOT',
    name: 'Immunity Shot',
    shortDescription: 'Immunity shot, 4 oz bottle.',
    description: '',
    categorySlug: 'hot-favorites',
    sizes: [{ slug: '4oz', name: '4 oz bottle', price: 4.99, suffix: '4OZ' }],
    optionGroups: [],
  },
  {
    slug: 'hydration-drink',
    sku: 'FFB-HYDR',
    name: 'Hydration Drink — Caffeine-Free',
    shortDescription: 'Caffeine-free hydration drink with aloe and your choice of flavor. No protein.',
    description: '',
    categorySlug: 'hydration-drinks',
    sizes: [
      { slug: '24oz', name: '24 oz', price: 7.99, suffix: '24OZ' },
      { slug: '32oz', name: '32 oz', price: 9.99, suffix: '32OZ' },
    ],
    optionGroups: [
      {
        key: 'drink',
        label: 'Hydration drink',
        required: true,
        choices: [
          { label: 'H3O Orange', description: 'H3O Orange + aloe + your choice of flavor. No protein. Caffeine-free.' },
          { label: 'CR7', description: 'CR7 — lemon-lime electrolyte hydration. Caffeine-free.' },
          { label: 'H24 Hydrate Watermelon', description: 'Hydrate Watermelon + aloe + your choice of flavor. No protein. Caffeine-free.' },
          { label: 'Mustangs Hydration Drink', description: 'H3O Orange + Mango Tangerine + Blue Raspberry. Caffeine-free.' },
        ],
      },
      {
        key: 'flavor',
        label: 'Choice of flavor',
        required: false,
        text: true,
        placeholder: 'Tell us the flavor you would like',
        choices: [],
      },
    ],
  },
  {
    slug: 'hydration-protein-drink',
    sku: 'FFB-HYDRPRO',
    name: 'Hydration + Protein — Caffeine-Free',
    shortDescription: 'Caffeine-free hydration with protein and aloe. No LiftOff, NRG or collagen.',
    description: 'All six protein blends include aloe. No LiftOff, NRG or collagen.',
    categorySlug: 'hydration-drinks',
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
          { label: 'Dancing Queen', description: 'H3O Orange + Mango Peach Protein + Blue Blossom + aloe' },
          { label: 'Pink Spotlight', description: 'Hydrate Watermelon + Lemonade Protein + strawberry + dragon fruit + aloe' },
          { label: 'Berry Main Character', description: 'H3O Orange + Wild Berry Protein + pomegranate + strawberry + aloe' },
          { label: 'Wild & Confident', description: 'Hydrate Watermelon + Wild Berry Protein + strawberry + blackberry + aloe' },
          { label: 'Tropical Diva', description: 'H3O Orange + Mango Peach Protein + pineapple + coconut + aloe' },
          { label: 'Sunset Sass', description: 'H3O Orange + Lemonade Protein + blood orange + strawberry + aloe' },
        ],
      },
    ],
  },
  {
    slug: 'dirty-soda-kit',
    sku: 'FFB-DSODA',
    name: 'Dirty Soda To-Go Kit',
    shortDescription: 'Sparkling water, flavored syrups and optional milk, packed in a grab-and-go kit.',
    description: dirtySoda.caffeineNote,
    categorySlug: DIRTY_SODA_MENU.slug,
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
        choices: [
          ...dirtySoda.signatureKits.map((kit) => ({
            label: kit.name,
            description: 'liftOff' in kit ? `${kit.recipe}. ${kit.liftOff}.` : kit.recipe,
          })),
          { label: KIT_OWN, description: `${dirtySoda.createYourOwn.rule} ${dirtySoda.createYourOwn.milk}` },
        ],
      },
      {
        key: 'can',
        label: 'Can flavor',
        required: true,
        showIfKey: 'kit',
        showIfValues: [KIT_OWN],
        choices: plain(dirtySoda.createYourOwn.canFlavors),
      },
      {
        key: 'syrup1',
        label: 'Syrup flavor 1',
        required: true,
        showIfKey: 'kit',
        showIfValues: [KIT_OWN],
        choices: plain(dirtySoda.createYourOwn.syrupFlavors),
      },
      {
        key: 'syrup2',
        label: 'Syrup flavor 2',
        required: true,
        showIfKey: 'kit',
        showIfValues: [KIT_OWN],
        choices: plain(dirtySoda.createYourOwn.syrupFlavors),
      },
      {
        key: 'milk',
        label: 'Milk',
        required: true,
        showIfKey: 'kit',
        showIfValues: [KIT_OWN],
        choices: plain(['2 milk portions', 'No milk']),
      },
    ],
  },
  {
    slug: TAKE_HOME_KITS.builderSlug,
    sku: TAKE_HOME_KITS.builderSku,
    name: TAKE_HOME_KITS.createName,
    nameEs: TAKE_HOME_KITS.createNameEs,
    shortDescription: TAKE_HOME_KITS.description,
    description: TAKE_HOME_KITS.note,
    categorySlug: TAKE_HOME_KITS.categorySlug,
    sizes: TAKE_HOME_KIT_VARIANTS.map((kit) => ({
      slug: kit.suffix.toLowerCase(),
      name: kit.name,
      price: kit.price,
      suffix: kit.suffix,
    })),
    optionGroups: takeHomeKitOptionGroups(),
    addInSlugs: [TAKE_HOME_KITS.extraFlavor.slug, TAKE_HOME_KITS.hydrationUpgrade.slug],
  },
];

export function configuredProduct(slug: string): ConfiguredProduct | null {
  return CONFIGURED_PRODUCTS.find((product) => product.slug === slug) ?? null;
}

/** Products shown with the options engine (everything created by the new-items script). */
export function isConfiguredProduct(slug: string): boolean {
  return CONFIGURED_PRODUCTS.some((product) => product.slug === slug);
}

export function configuredVariantSku(product: ConfiguredProduct, size: ConfiguredSize): string {
  return `${product.sku}-${size.suffix}`;
}
