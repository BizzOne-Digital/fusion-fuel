import Image from 'next/image';
import { CONTACT } from '@/lib/brand-content';
import { DIRTY_SODA_MENU } from '@/lib/dirty-soda-menu';
import { OrderNowLink } from '@/components/ui/OrderNowLink';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/Button';
import type { IProduct } from '@/models/Product';
import type { Locale } from '@/types';

export function DirtySodaCategoryExplorer({
  locale,
  products = [],
}: {
  locale: Locale;
  products?: IProduct[];
}) {
  const orderable = products.find((entry) => entry.slug === 'dirty-soda-kit');
  const isEs = locale === 'es';
  const menu = DIRTY_SODA_MENU;
  const own = menu.createYourOwn;

  return (
    <div className="mt-6 space-y-8">
      <p className="max-w-3xl text-grey">{menu.intro}</p>

      {orderable && (
        <Link href={`/products/${orderable.slug}`} className="inline-block">
          <Button size="lg">{isEs ? 'Ordena tu kit en línea' : 'Order your kit online'}</Button>
        </Link>
      )}

      <div className="relative mx-auto aspect-[2/3] w-full max-w-md overflow-hidden rounded-2xl border border-grey/15 bg-cream">
        <Image
          src={menu.image.url}
          alt={menu.image.alt}
          fill
          className="object-contain"
          sizes="(max-width: 768px) 100vw, 448px"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {(
          [
            [isEs ? 'Sin cafeína' : 'Caffeine-free', menu.pricing.caffeineFree],
            [isEs ? 'Con cafeína' : 'With caffeine', menu.pricing.withCaffeine],
          ] as const
        ).map(([label, rows]) => (
          <div key={label} className="rounded-2xl border border-grey/15 bg-white p-4">
            <p className="font-display text-lg">{label}</p>
            <ul className="mt-2 space-y-1 text-sm text-carbon">
              {rows.map((row) => (
                <li key={row.size} className="flex justify-between">
                  <span>{row.size}</span>
                  <span className="font-semibold text-pink">{row.price}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div>
        <h3 className="font-display text-2xl">{isEs ? 'Kits de la casa' : 'Signature Kits'}</h3>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {menu.signatureKits.map((kit) => (
            <li key={kit.name} className="rounded-2xl border border-grey/15 bg-white p-4">
              <p className="font-display text-lg text-pink">{kit.name}</p>
              <p className="mt-1 text-sm text-carbon">{kit.recipe}</p>
              {'liftOff' in kit && (
                <p className="mt-2 inline-block rounded-full bg-lime/60 px-3 py-1 text-xs font-semibold text-ink">
                  {kit.liftOff}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-2xl bg-lime/40 p-4 text-sm font-semibold text-ink">
          {menu.caffeineNote}
        </p>
      </div>

      <div className="rounded-2xl border border-pink/30 bg-pink/5 p-6">
        <h3 className="font-display text-2xl">{isEs ? 'Crea el tuyo' : own.title}</h3>
        <p className="mt-2 text-sm font-semibold text-carbon">{own.rule}</p>
        <p className="text-sm text-carbon">{own.milk}</p>

        <h4 className="mt-5 font-display text-lg">{isEs ? 'Sabores de lata' : 'Can Flavors'}</h4>
        <p className="mt-1 text-sm text-grey">{own.canFlavors.join(' • ')}</p>

        <h4 className="mt-5 font-display text-lg">{isEs ? 'Sabores de jarabe' : 'Syrup Flavors'}</h4>
        <p className="mt-1 text-sm text-grey">{own.syrupFlavors.join(' • ')}</p>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-grey/15 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-2xl">{isEs ? 'Ordena tu kit' : 'Order Your Kit'}</h3>
          <p className="mt-1 text-sm text-grey">
            {isEs
              ? `Ordena en línea, escríbenos por DM o envía un mensaje al ${CONTACT.phoneDisplay}.`
              : `Order online, DM us, or text ${CONTACT.phoneDisplay}.`}
          </p>
          <p className="mt-1 text-xs text-grey">
            {isEs ? 'Pagos: ' : 'Payments: '}
            {menu.payments}
          </p>
        </div>
        <OrderNowLink locale={locale} className="shrink-0 px-8 py-4 text-base" />
      </div>
    </div>
  );
}
