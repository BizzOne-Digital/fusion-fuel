/**
 * One-time, ADD-ONLY script: creates the newer menu items (hot favorites, hydration drinks,
 * dirty soda kits, Take-Home Kit builder) if they do not exist yet, and fills in blank fields
 * on the ones this script created earlier. After this, everything is edited in Admin.
 *
 * - Never deletes anything.
 * - Never overwrites a value that already has content (existing records are matched by slug;
 *   only EMPTY option lists / notes / add-in links on the items listed here are filled in).
 * - Safe to run more than once.
 *
 * Usage:
 *   npx tsx scripts/add-new-menu-items.ts --dry-run   (show what would change)
 *   npx tsx scripts/add-new-menu-items.ts             (apply)
 *
 * Needs MONGODB_URI (from .env.local or the environment).
 */

import './load-env';

import mongoose, { Types } from 'mongoose';
import AddIn from '../src/models/AddIn';
import Product from '../src/models/Product';
import ProductCategory from '../src/models/ProductCategory';
import {
  CONFIGURED_ADDINS,
  CONFIGURED_CATEGORIES,
  CONFIGURED_PRODUCTS,
  configuredVariantSku,
} from '../src/lib/configured-menu';
import { MEGA_TEA_KITS_MENU } from '../src/lib/mega-tea-kits-menu';
import { TAKE_HOME_KITS } from '../src/lib/take-home-kits-menu';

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
let filled = 0;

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

async function idOf(
  model: typeof ProductCategory | typeof AddIn,
  slug: string
): Promise<Types.ObjectId | undefined> {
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

  console.log('\nAdd-ins (prices are stored in cents, like all other add-ins)');
  for (const addIn of CONFIGURED_ADDINS) {
    await ensure(AddIn, 'add-in', addIn.slug, {
      name: loc(addIn.name),
      description: loc(''),
      price: Math.round(addIn.price * 100),
      category: addIn.category,
      status: 'published',
      order: 0,
    });
    // Repair: an earlier run stored these in dollars (1 or 3 = a few cents). Only fixes that exact case.
    const expectedCents = Math.round(addIn.price * 100);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const wrong = await (AddIn as any).findOne({ slug: addIn.slug, price: addIn.price });
    if (wrong && expectedCents !== addIn.price) {
      filled += 1;
      if (DRY_RUN) console.log(`  would fix price of ${addIn.slug}: ${addIn.price} -> ${expectedCents} cents`);
      else {
        await AddIn.updateOne({ slug: addIn.slug, price: addIn.price }, { $set: { price: expectedCents } });
        console.log(`  fixed    price of ${addIn.slug}: ${addIn.price} -> ${expectedCents} cents`);
      }
    }
  }

  console.log('\nProducts');
  for (const item of CONFIGURED_PRODUCTS) {
    const isKitBuilder = item.slug === TAKE_HOME_KITS.builderSlug;
    const categoryId = await idOf(ProductCategory, item.categorySlug);
    if (!categoryId && !DRY_RUN) {
      console.warn(`  skipped  ${item.slug}: category ${item.categorySlug} is missing`);
      continue;
    }

    const addInOptions: { addInId: Types.ObjectId; maxQuantity: number; included: boolean }[] = [];
    for (const slug of item.addInSlugs ?? []) {
      const id = await idOf(AddIn, slug);
      if (id) addInOptions.push({ addInId: id, maxQuantity: 1, included: false });
    }

    await ensure(Product, 'product', item.slug, {
      sku: item.sku,
      name: loc(item.name, item.nameEs),
      shortDescription: loc(item.shortDescription),
      description: loc(item.description),
      productType: 'single',
      categoryId,
      images: isKitBuilder
        ? [
            {
              url: MEGA_TEA_KITS_MENU.heroImage.url,
              alt: MEGA_TEA_KITS_MENU.heroImage.alt,
              width: 1200,
              height: 800,
            },
          ]
        : [],
      basePrice: Math.round(Math.min(...item.sizes.map((size) => size.price)) * 100),
      variants: item.sizes.map((size) => ({
        sku: configuredVariantSku(item, size),
        name: loc(size.name),
        price: Math.round(size.price * 100),
        inventory: 0,
      })),
      flavorIds: [],
      kitSizes: [],
      addInOptions,
      optionGroups: item.optionGroups,
      inventory: NO_STOCK_TRACKING,
      allergens: [],
      dietaryTags: [],
      seo: { title: `${item.name} | ${BRAND_NAME}`, description: item.shortDescription },
      status: 'published',
      featured: false,
      order: 0,
    });

    // Fill blanks on products an earlier run created (never replaces anything that has content).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const current = await (Product as any).findOne({ slug: item.slug }).lean();
    if (!current) continue;
    const set: Record<string, unknown> = {};
    if (!current.optionGroups?.length && item.optionGroups.length) set.optionGroups = item.optionGroups;
    if (!current.addInOptions?.length && addInOptions.length) set.addInOptions = addInOptions;
    const noteEmpty = !current.description?.en?.trim();
    if (noteEmpty && item.description) set.description = loc(item.description);
    if (Object.keys(set).length > 0) {
      filled += 1;
      if (DRY_RUN) console.log(`  would fill ${item.slug}: ${Object.keys(set).join(', ')}`);
      else {
        await Product.updateOne({ slug: item.slug }, { $set: set });
        console.log(`  filled   ${item.slug}: ${Object.keys(set).join(', ')}`);
      }
    }
  }

  console.log(
    `\nDone. ${DRY_RUN ? 'Would add' : 'Added'}: ${created}. Already existed: ${skipped}. ${
      DRY_RUN ? 'Would fill/fix' : 'Filled/fixed'
    }: ${filled}.`
  );
}

main()
  .catch((error) => {
    console.error('Failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
