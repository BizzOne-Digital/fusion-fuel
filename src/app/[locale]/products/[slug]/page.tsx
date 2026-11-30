import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { getProductBySlug, getPublishedFlavors, getPublishedAddIns } from '@/lib/data';
import { BRAND } from '@/lib/constants';
import { buildMetadata } from '@/lib/seo';
import { getLocalized, richTextToPlainText } from '@/lib/utils';
import {
  inferProductCategorySlug,
  productUsesPlaceholderCard,
} from '@/lib/product-placeholder';
import { ProductImageGallery } from '@/components/products/ProductImageGallery';
import { ProductPlaceholderVisual } from '@/components/products/ProductPlaceholderVisual';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { KitBuilder } from '@/components/products/KitBuilder';
import { MegaTeaKitProductDetail } from '@/components/products/MegaTeaKitProductDetail';
import { ConfiguredProductDetail } from '@/components/products/ConfiguredProductDetail';
import { TakeHomeKitBuilder } from '@/components/products/TakeHomeKitBuilder';
import { isConfiguredProduct } from '@/lib/configured-menu';
import { isTakeHomeKitBuilder } from '@/lib/take-home-kits-menu';
import { LoadedTeaProductDetail } from '@/components/products/LoadedTeaProductDetail';
import { ProteinShakeProductDetail } from '@/components/products/ProteinShakeProductDetail';
import { AcaiBowlProductDetail } from '@/components/products/AcaiBowlProductDetail';
import { WaffleProductDetail } from '@/components/products/WaffleProductDetail';
import { isMegaTeaKitDetailProduct } from '@/lib/mega-tea-kits-menu';
import { isLoadedTeaProduct } from '@/lib/loaded-teas-menu';
import {
  buildLoadedTeaMenuView,
  getLoadedTeasCatalogData,
} from '@/lib/menu-catalog/loaded-tea-runtime';
import { getProteinCoffeeCatalogData } from '@/lib/menu-catalog/protein-coffee-runtime';
import { getProteinShakesCatalogData } from '@/lib/menu-catalog/protein-shakes-runtime';
import { getWafflesCatalogData } from '@/lib/menu-catalog/waffles-runtime';
import { getProteinTreatsCatalogData } from '@/lib/menu-catalog/protein-treats-runtime';
import { isProteinShakeProduct } from '@/lib/protein-shakes-menu';
import { acaiBowlMenuItem, bowlProductCategorySlug, isAcaiBowlProduct } from '@/lib/acai-bowls-menu';
import { getBowlCatalogData } from '@/lib/menu-catalog/bowl-runtime';
import { isWaffleProduct } from '@/lib/waffles-menu';
import { PieInACupProductDetail } from '@/components/products/PieInACupProductDetail';
import { ProteinTreatProductDetail } from '@/components/products/ProteinTreatProductDetail';
import { isPieInACupProduct, isProteinTreatProduct } from '@/lib/protein-treats-menu';
import { ProteinCoffeeProductDetail } from '@/components/products/ProteinCoffeeProductDetail';
import { isProteinCoffeeProduct } from '@/lib/protein-coffee-menu';
import { MakeYourOwnLoadedTeaProductDetail } from '@/components/products/MakeYourOwnLoadedTeaProductDetail';
import { isMakeYourOwnLoadedTeaProduct } from '@/lib/make-your-own-loaded-tea-menu';
import { ProductAddToCart } from '@/components/products/ProductAddToCart';
import { resolveProductAddIns } from '@/lib/product-add-ins';
import { filterProductFlavors, getProductGalleryImages } from '@/lib/product-display';
import { assertProductMenuConfig } from '@/lib/product-page-guards';
import { ProductJsonLd } from '@/components/seo/ProductJsonLd';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { formatPrice, hasPrice } from '@/lib/utils';
import type { Metadata } from 'next';
import type { Locale } from '@/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const typedLocale = locale as Locale;
  const name = getLocalized(product.name, typedLocale);
  const title = product.seo?.title?.trim() ?? `${name} | ${BRAND.name}`;
  const description =
    product.seo?.description?.trim() ?? getLocalized(product.shortDescription, typedLocale);
  const image = product.images[0]?.url;

  return buildMetadata({
    title,
    description,
    locale: typedLocale,
    path: `/products/${slug}`,
    image,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  assertProductMenuConfig(slug);

  const isLoadedTeaSlug = isLoadedTeaProduct(slug);
  const isProteinCoffeeSlug = isProteinCoffeeProduct(slug);
  const isProteinShakeSlug = isProteinShakeProduct(slug);
  const isWaffleSlug = isWaffleProduct(slug);
  const isAcaiBowlSlug = isAcaiBowlProduct(slug);
  const bowlCatalogCategorySlug = isAcaiBowlSlug
    ? (() => {
        const item = acaiBowlMenuItem(slug);
        return item ? bowlProductCategorySlug(item) : 'acai-bowls';
      })()
    : null;
  const isProteinTreatSlug =
    isProteinTreatProduct(slug) || isPieInACupProduct(slug);
  const [
    flavors,
    addIns,
    loadedTeasCatalog,
    proteinCoffeeCatalog,
    proteinShakesCatalog,
    wafflesCatalog,
    proteinTreatsCatalog,
    bowlCatalog,
  ] = await Promise.all([
    getPublishedFlavors(),
    getPublishedAddIns(),
    isLoadedTeaSlug ? getLoadedTeasCatalogData() : Promise.resolve(undefined),
    isProteinCoffeeSlug ? getProteinCoffeeCatalogData() : Promise.resolve(undefined),
    isProteinShakeSlug ? getProteinShakesCatalogData() : Promise.resolve(undefined),
    isWaffleSlug ? getWafflesCatalogData() : Promise.resolve(undefined),
    isProteinTreatSlug ? getProteinTreatsCatalogData() : Promise.resolve(undefined),
    bowlCatalogCategorySlug
      ? getBowlCatalogData(bowlCatalogCategorySlug)
      : Promise.resolve(undefined),
  ]);
  const loadedTeaMenu =
    loadedTeasCatalog != null ? buildLoadedTeaMenuView(loadedTeasCatalog) : undefined;
  const typedLocale = locale as Locale;
  const name = getLocalized(product.name, typedLocale);
  const shortDescription = richTextToPlainText(getLocalized(product.shortDescription, typedLocale));
  const categorySlug = inferProductCategorySlug(product.slug);
  const productAddIns = resolveProductAddIns(product, addIns);
  const productFlavors = filterProductFlavors(flavors, product.flavorIds);
  const galleryImages = getProductGalleryImages(product);
  const usePlaceholder = productUsesPlaceholderCard(product);
  const pricedVariants = product.variants.filter((variant) => variant.price > 0);
  const showListedPrice = hasPrice(product.basePrice) && pricedVariants.length <= 1;

  const isMegaTeaKit = isMegaTeaKitDetailProduct(slug);
  const isLoadedTea = isLoadedTeaProduct(slug);
  const isProteinShake = isProteinShakeProduct(slug);
  const isAcaiBowl = isAcaiBowlSlug;
  const isWaffle = isWaffleProduct(slug);
  const isPieInACup = isPieInACupProduct(slug);
  const isProteinTreat = isProteinTreatProduct(slug) && !isPieInACup;
  const isProteinCoffee = isProteinCoffeeProduct(slug);
  const isMakeYourOwnLoadedTea = isMakeYourOwnLoadedTeaProduct(slug);

  return (
    <>
      <ProductJsonLd product={product} locale={typedLocale} />
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Menu', href: '/menu' }, { label: name }]} />
        {isTakeHomeKitBuilder(slug) ? (
          <TakeHomeKitBuilder product={product} addIns={productAddIns} locale={typedLocale} />
        ) : isConfiguredProduct(slug) ? (
          <ConfiguredProductDetail product={product} locale={typedLocale} />
        ) : isMegaTeaKit ? (
          <MegaTeaKitProductDetail product={product} flavors={flavors} addIns={productAddIns} locale={typedLocale} />
        ) : isLoadedTea ? (
          <LoadedTeaProductDetail
            product={product}
            addIns={productAddIns}
            locale={typedLocale}
            menu={loadedTeaMenu}
            loadedTeasCatalog={loadedTeasCatalog}
          />
        ) : isProteinShake ? (
          <ProteinShakeProductDetail
            product={product}
            addIns={productAddIns}
            locale={typedLocale}
            catalog={proteinShakesCatalog}
          />
        ) : isAcaiBowl ? (
          <AcaiBowlProductDetail
            product={product}
            addIns={productAddIns}
            locale={typedLocale}
            categorySlug={categorySlug}
            bowlCatalog={bowlCatalog}
          />
        ) : isWaffle ? (
          <WaffleProductDetail
            product={product}
            addIns={productAddIns}
            locale={typedLocale}
            categorySlug={categorySlug}
            catalog={wafflesCatalog}
          />
        ) : isPieInACup ? (
          <PieInACupProductDetail
            product={product}
            locale={typedLocale}
            catalog={proteinTreatsCatalog}
          />
        ) : isProteinTreat ? (
          <ProteinTreatProductDetail
            product={product}
            locale={typedLocale}
            catalog={proteinTreatsCatalog}
          />
        ) : isProteinCoffee ? (
          <ProteinCoffeeProductDetail
            product={product}
            addIns={productAddIns}
            locale={typedLocale}
            catalog={proteinCoffeeCatalog}
          />
        ) : isMakeYourOwnLoadedTea ? (
          <MakeYourOwnLoadedTeaProductDetail
            product={product}
            addIns={productAddIns}
            locale={typedLocale}
          />
        ) : (
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            {usePlaceholder ? (
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream">
                <ProductPlaceholderVisual
                  name={name}
                  subtitle={shortDescription}
                  categorySlug={categorySlug}
                  locale={typedLocale}
                />
              </div>
            ) : (
              <ProductImageGallery images={galleryImages} name={name} />
            )}
          </div>
          <div>
            <h1 className="font-display text-5xl">{name}</h1>
            <p className="mt-2 text-grey">{shortDescription}</p>
            {showListedPrice && (
              <p className="mt-4 font-display text-3xl text-pink">
                {formatPrice(product.basePrice, 'USD', typedLocale)}
              </p>
            )}
            <p className="mt-6 whitespace-pre-wrap text-grey">
              {richTextToPlainText(getLocalized(product.description, typedLocale))}
            </p>
            {product.caffeineMg != null && (
              <p className="mt-4 rounded-xl bg-cream p-4 text-sm">Contains caffeine (~{product.caffeineMg}mg). Not recommended for all audiences.</p>
            )}
            {product.productType === 'kit' && !isMegaTeaKit ? (
              <div className="mt-8"><KitBuilder product={product} flavors={productFlavors} addIns={productAddIns} /></div>
            ) : product.productType !== 'kit' && hasPrice(product.basePrice) ? (
              <div className="mt-8 space-y-4">
                <ProductAddToCart product={product} addIns={productAddIns} locale={typedLocale} />
                <Link href="/booking">
                  <Button variant="outline" size="lg">
                    {typedLocale === 'es' ? 'Reservar catering' : 'Book catering'}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-8">
                <Link href="/booking">
                  <Button size="lg">
                    {typedLocale === 'es' ? 'Reservar catering' : 'Book catering'}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </>
  );
}
