/**
 * One-time, ADD-ONLY script: creates the newer menu items (hot favorites, hydration drinks,
 * dirty soda kits, Take-Home Kit builder) if they do not exist yet.
 *
 * - Never deletes anything.
 * - Never overwrites an existing category, add-in or product (matched by slug): uses $setOnInsert.
 * - Safe to run more than once.
 *
 * Usage:
 *   npx tsx scripts/add-new-menu-items.ts --dry-run   (show what would be created)
 *   npx tsx scripts/add-new-menu-items.ts             (create the missing items)
 *
 * Needs MONGODB_URI (from .env.local or the environment).
 */

import './load-env';

import mongoose, { Types } from 'mongoose';
import AddIn from '../src/models/AddIn';
import Product from '../src/models/Product';
import ProductCategory from '../src/models/ProductCategory';
import {
  CONFIGURED_CATEGORIES,
  CONFIGURED_PRODUCTS,
  configuredVariantSku,
} from '../src/lib/configured-menu';
import { TAKE_HOME_KITS, KIT_TYPES, takeHomeKitVariantSku } from '../src/lib/take-home-kits-menu';
import { MEGA_TEA_KITS_MENU } from '../src/lib/mega-tea-kits-menu';

const DRY_RUN = process.argv.includes('--dry-run');

const BRAND_NAME = 'Fusion Fuel & Boost Co.';

function loc(en: string, es?: string) {
  return { en, es: es ?? en };
}

const NO_STOCK_TRACKING = {
  trackInventory: false,
  quantity: 0,
  lowStockThreshold: 5,
  allowBackorder: false,
};

let created = 0;
let skipped = 0;

async function ensure(
  model: typeof ProductCategory | typeof AddIn | typeof Product,
  label: string,
  slug: string,
  doc: Record<string, unknown>
): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const existing = await (model as any).findOne({ slug }).select('_id').lean();
  if (existing) {
    skipped += 1;
    console.log(`  exists   ${label}: ${slug}`);
    return;
  }
  created += 1;
  if (DRY_RUN) {
    console.log(`  would add ${label}: ${slug}`);
    return;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (model as any).updateOne({ slug }, { $setOnInsert: { slug, ...doc } }, { upsert: true });
  console.log(`  added    ${label}: ${slug}`);
}

async function idOf(model: typeof ProductCategory | typeof AddIn, slug: string): Promise<Types.ObjectId | undefined> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const found = await (model as any).findOne({ slug }).select('_id').lean();
  return found?._id as Types.ObjectId | undefined;
}

async function main(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required. Set it in .env.local');

  console.log(DRY_RUN ? 'DRY RUN: nothing will be written.\n' : 'Adding missing menu items...\n');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

  console.log('Categories');
  for (const category of CONFIGURED_CATEGORIES) {
    await ensure(ProductCategory, 'category', category.slug, {
      name: loc(category.name, category.nameEs),
      description: loc(`<p>${category.description}</p>`),
      image: { url: category.image, alt: category.name, width: 1200, height: 800 },
      order: category.order,
      status: 'published',
    });
  }

  console.log('\nAdd-ins (Take-Home Kit extras)');
  for (const extra of [TAKE_HOME_KITS.extraFlavor, TAKE_HOME_KITS.hydrationUpgrade]) {
    await ensure(AddIn, 'add-in', extra.slug, {
      name: loc(extra.name),
      description: loc(''),
      price: extra.price,
      category: 'take-home-kits',
      status: 'published',
      order: 0,
    });
  }

  console.log('\nProducts');
  for (const item of CONFIGURED_PRODUCTS) {
    const categoryId = await idOf(ProductCategory, item.categorySlug);
    if (!categoryId && !DRY_RUN) {
      console.warn(`  skipped  ${item.slug}: category ${item.categorySlug} is missing`);
      continue;
    }
    const base = Math.round(item.sizes[0].price * 100);
    await ensure(Product, 'product', item.slug, {
      sku: item.sku,
      name: loc(item.name),
      shortDescription: loc(item.shortDescription),
      description: loc(''),
      productType: 'single',
      categoryId,
      images: [],
      basePrice: base,
      variants: item.sizes.map((size) => ({
        sku: configuredVariantSku(item, size.slug),
        name: loc(size.name),
        price: Math.round(size.price * 100),
        inventory: 0,
      })),
      flavorIds: [],
      kitSizes: [],
      addInOptions: [],
      inventory: NO_STOCK_TRACKING,
      allergens: [],
      dietaryTags: [],
      seo: { title: `${item.name} | ${BRAND_NAME}`, description: item.shortDescription },
      status: 'published',
      featured: false,
      order: 0,
    });
  }

  // Take-Home Kit builder (lives in the existing Mega Tea Kits category).
  const kitCategoryId = await idOf(ProductCategory, TAKE_HOME_KITS.categorySlug);
  if (!kitCategoryId && !DRY_RUN) {
    console.warn(`  skipped  ${TAKE_HOME_KITS.builderSlug}: category ${TAKE_HOME_KITS.categorySlug} is missing`);
  } else {
    const extraIds = [TAKE_HOME_KITS.extraFlavor.slug, TAKE_HOME_KITS.hydrationUpgrade.slug];
    const addInOptions: { addInId: Types.ObjectId; maxQuantity: number; included: boolean }[] = [];
    for (const slug of extraIds) {
      const id = await idOf(AddIn, slug);
      if (id) addInOptions.push({ addInId: id, maxQuantity: 1, included: false });
    }
    const pricedKits = KIT_TYPES.filter((kit) => kit.price != null);
    await ensure(Product, 'product', TAKE_HOME_KITS.builderSlug, {
      sku: TAKE_HOME_KITS.builderSku,
      name: loc(TAKE_HOME_KITS.createName, TAKE_HOME_KITS.createNameEs),
      shortDescription: loc(TAKE_HOME_KITS.description),
      description: loc(''),
      productType: 'single',
      categoryId: kitCategoryId,
      images: [
        {
          url: MEGA_TEA_KITS_MENU.heroImage.url,
          alt: MEGA_TEA_KITS_MENU.heroImage.alt,
          width: 1200,
          height: 800,
        },
      ],
      basePrice: Math.round((pricedKits[pricedKits.length - 1]?.price ?? 6.99) * 100),
      variants: pricedKits.map((kit) => ({
        sku: takeHomeKitVariantSku(kit),
        name: loc(kit.name),
        price: Math.round((kit.price ?? 0) * 100),
        inventory: 0,
      })),
      flavorIds: [],
      kitSizes: [],
      addInOptions,
      inventory: NO_STOCK_TRACKING,
      allergens: [],
      dietaryTags: [],
      seo: {
        title: `${TAKE_HOME_KITS.createName} | ${BRAND_NAME}`,
        description: TAKE_HOME_KITS.description,
      },
      status: 'published',
      featured: false,
      order: 0,
    });
  }

  console.log(`\nDone. ${DRY_RUN ? 'Would add' : 'Added'}: ${created}. Already existed: ${skipped}.`);
}

main()
  .catch((error) => {
    console.error('Failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
