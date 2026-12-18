import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductCategory from '@/models/ProductCategory';
import Flavor from '@/models/Flavor';
import AddIn from '@/models/AddIn';
import { serializeForClient } from '@/lib/utils';
import { DIRTY_SODA_MENU } from '@/lib/dirty-soda-menu';
import { TAKE_HOME_KITS } from '@/lib/take-home-kits-menu';
import { normalizeLegacyKitProduct } from '@/lib/product-display';
import type { IProduct } from '@/models/Product';
import type { IProductCategory } from '@/models/ProductCategory';
import type { IFlavor } from '@/models/Flavor';
import type { IAddIn } from '@/models/AddIn';

export async function getPublishedProducts(options?: {
  featured?: boolean;
  categorySlug?: string;
  productType?: string;
  limit?: number;
}): Promise<IProduct[]> {
  try {
    await connectDB();
    const query: Record<string, unknown> = { status: 'published' };

    if (options?.featured) query.featured = true;
    if (options?.productType) query.productType = options.productType;

    if (options?.categorySlug) {
      const category = await ProductCategory.findOne({
        slug: options.categorySlug,
        status: 'published',
      }).lean();
      if (category) {
        query.categoryId = category._id;
      }
    }

    let q = Product.find(query).sort({ order: 1, createdAt: -1 });
    if (options?.limit) q = q.limit(options.limit);
    return serializeForClient(await q.lean<IProduct[]>()).map(normalizeLegacyKitProduct);
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<IProduct | null> {
  try {
    await connectDB();
    const product = await Product.findOne({ slug, status: 'published' }).lean<IProduct>();
    return product ? normalizeLegacyKitProduct(serializeForClient(product)) : null;
  } catch {
    return null;
  }
}

export async function getPublishedCategories(): Promise<IProductCategory[]> {
  try {
    await connectDB();
    const categories = serializeForClient(
      await ProductCategory.find({ status: 'published' }).sort({ order: 1 }).lean<IProductCategory[]>()
    );
    return withStaticCategories(categories);
  } catch {
    return [];
  }
}

/**
 * Dirty Soda kits are static content, so the category shows even before a database
 * row exists (a row created later, e.g. by seed, takes precedence).
 */
function withStaticCategories(stored: IProductCategory[]): IProductCategory[] {
  // The kits category shows as "Take-Home Kits" until someone renames it in Admin (a rename wins).
  const categories = stored.map((cat) =>
    cat.slug === TAKE_HOME_KITS.categorySlug && cat.name?.en === TAKE_HOME_KITS.legacyCategoryName
      ? ({
          ...cat,
          name: { en: TAKE_HOME_KITS.headline, es: TAKE_HOME_KITS.headlineEs },
        } as IProductCategory)
      : cat
  );
  if (categories.some((cat) => cat.slug === DIRTY_SODA_MENU.slug)) return categories;

  const dirtySoda = {
    _id: `static-${DIRTY_SODA_MENU.slug}`,
    slug: DIRTY_SODA_MENU.slug,
    name: { en: DIRTY_SODA_MENU.headline, es: 'Kits de Dirty Soda para Llevar' },
    description: { en: '', es: '' },
    image: { url: DIRTY_SODA_MENU.image.url, alt: DIRTY_SODA_MENU.image.alt },
    order: DIRTY_SODA_MENU.order,
    status: 'published',
  } as unknown as IProductCategory;

  return [...categories, dirtySoda].sort((a, b) => a.order - b.order);
}

export async function getPublishedFlavors(limit = 250): Promise<IFlavor[]> {
  try {
    await connectDB();
    return serializeForClient(
      await Flavor.find({ status: 'published' }).sort({ order: 1 }).limit(limit).lean<IFlavor[]>()
    );
  } catch {
    return [];
  }
}

export async function getPublishedAddIns(): Promise<IAddIn[]> {
  try {
    await connectDB();
    return serializeForClient(await AddIn.find({ status: 'published' }).sort({ order: 1 }).lean<IAddIn[]>());
  } catch {
    return [];
  }
}

export async function getKitProducts(): Promise<IProduct[]> {
  return getPublishedProducts({ productType: 'kit' });
}
