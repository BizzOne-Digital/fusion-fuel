import { Link } from '@/i18n/navigation';
import { StorefrontImage } from '@/components/ui/StorefrontImage';
import { getCategoryDisplayName } from '@/lib/category-display-names';
import { OrderNowLink } from '@/components/ui/OrderNowLink';
import { categoryImageUrl } from '@/lib/public-image';
import { getCategoryImage } from '@/lib/site-images';
import type { IProductCategory } from '@/models/ProductCategory';
import type { Locale } from '@/types';

interface HomeMenuCategoriesSectionProps {
  categories: IProductCategory[];
  locale: Locale;
}

export function HomeMenuCategoriesSection({ categories, locale }: HomeMenuCategoriesSectionProps) {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <h2 className="font-display text-center text-4xl md:text-5xl">
          {locale === 'es' ? 'Nuestro Menú' : 'Our Menu'}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-grey">
          {locale === 'es'
            ? 'Loaded Teas, kits Mega Tea, bowls de açaí, café con proteína y más.'
            : 'Loaded Teas, Take-Home Kits, Açaí Bowls, Protein Coffee, and more.'}
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={String(cat._id)}
              href={`/menu?category=${cat.slug}`}
              className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-carbon">
                <StorefrontImage
                  src={categoryImageUrl(cat, getCategoryImage(cat.slug))}
                  alt={cat.image?.alt?.trim() || getCategoryDisplayName(cat.slug, cat.name, locale)}
                  fill
                  className="object-cover opacity-90 transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <h3 className="absolute bottom-4 left-4 right-4 font-display text-2xl text-white">
                  {getCategoryDisplayName(cat.slug, cat.name, locale)}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <OrderNowLink locale={locale} className="px-8 py-4 text-base">
            {locale === 'es' ? 'Ver menú y precios' : 'View Menu and Prices'}
          </OrderNowLink>
        </div>
      </div>
    </section>
  );
}
