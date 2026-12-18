/**
 * One-time script: updates the older kit products (mega-tea-kit-* and the kit builder) that are
 * still stored at the old flat $12.00 to the current kit price, and fixes "$12.00 each" in their
 * short descriptions.
 *
 * - Only touches kit products whose stored price is exactly $12.00 (an admin-edited price is kept).
 * - Never deletes anything. Safe to run more than once.
 *
 * Usage:
 *   npx tsx scripts/fix-legacy-kit-prices.ts --dry-run   (show what would change)
 *   npx tsx scripts/fix-legacy-kit-prices.ts             (apply)
 *
 * Needs MONGODB_URI (from .env.local or the environment).
 */

import './load-env';

import mongoose from 'mongoose';
import Product from '../src/models/Product';
import {
  LEGACY_KIT_PRICE_CENTS,
  isMegaTeaKitDetailProduct,
  megaTeaKitPriceCents,
  megaTeaKitPricingSummary,
} from '../src/lib/mega-tea-kits-menu';

const DRY_RUN = process.argv.includes('--dry-run');

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(uri);

  const newCents = megaTeaKitPriceCents();
  const products = await Product.find({ slug: /^mega-tea-kit/ });
  let changed = 0;

  for (const product of products) {
    if (!isMegaTeaKitDetailProduct(product.slug)) continue;
    let touched = false;

    if (product.basePrice === LEGACY_KIT_PRICE_CENTS) {
      product.basePrice = newCents;
      touched = true;
    }
    for (const size of product.kitSizes ?? []) {
      if (size.price === LEGACY_KIT_PRICE_CENTS) {
        size.price = newCents;
        touched = true;
      }
    }
    for (const lang of ['en', 'es'] as const) {
      const text = product.shortDescription?.[lang];
      if (text && /\$12(\.00)?\s+each/i.test(text)) {
        product.shortDescription[lang] = text.replace(/\$12(\.00)?\s+each/gi, () => megaTeaKitPricingSummary());
        touched = true;
      }
    }

    if (!touched) continue;
    changed += 1;
    console.log(`${DRY_RUN ? '[dry-run] would update' : 'Updating'} ${product.slug}`);
    if (!DRY_RUN) await product.save();
  }

  console.log(`${changed} product(s) ${DRY_RUN ? 'would change' : 'updated'}.`);
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
