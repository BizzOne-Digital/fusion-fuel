import Image from 'next/image';
import { CONTACT } from '@/lib/brand-content';
import { DIRTY_SODA_MENU } from '@/lib/dirty-soda-menu';
import { OrderNowLink } from '@/components/ui/OrderNowLink';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/Button';
import { formatPrice, getLocalized, richTextToPlainText } from '@/lib/utils';
import type { IProduct } from '@/models/Product';
import type { Locale } from '@/types';

/**
 * Dirty Soda section. When the "dirty-soda-kit" product exists, prices, kits, flavors and
 * the caffeine note come from that product (edited in Admin → Products). Otherwise the
 * built-in starting content is shown.
 */
export function DirtySodaCategoryExplorer({
  locale,
  products = [],
}: {
  locale: Locale;
  products?: IProduct[];
}) {
  const isEs = locale === 'es';
  const orderable = products.find((entry) => entry.slug === 'dirty-soda-kit');
  const fallback = DIRTY_SODA_MENU;

  const groups = orderable?.optionGroups ?? [];
  const kitGroup = groups.find((group) => group.key === 'kit');
  const group = (key: string) => groups.find((entry) => entry.key === key);

  const intro = orderable
    ? richTextToPlainText(getLocalized(orderable.shortDescription, locale))
    : fallback.intro;

  const priceTiles = orderable?.variants?.length
    ? orderable.variants
        .filter((variant) => variant.price > 0)
        .map((variant) => ({
          name: getLocalized(variant.name, locale),
          price: formatPrice(variant.price, 'USD', locale),
        }))
    : [
        ...fallback.pricing.caffeineFree.map((row) => ({ name: `${row.size} — caffeine-free`, price: row.price })),
        ...fallback.pricing.withCaffeine.map((row) => ({ name: `${row.size} — with caffeine`, price: row.price })),
      ];

  const ownChoice = kitGroup?.choices.find((choice) => choice.label === 'Create Your Own');
  const kits = kitGroup
    ? kitGroup.choices
        .filter((choice) => choice !== ownChoice)
        .map((choice) => ({ name: choice.label, recipe: choice.description ?? '' }))
    : fallback.signatureKits.map((kit) => ({
        name: kit.name,
        recipe: 'liftOff' in kit ? `${kit.recipe}. ${kit.liftOff}.` : kit.recipe,
      }));

  const own = orderable
    ? {
        rule: ownChoice?.description ?? '',
        canFlavors: group('can')?.choices.map((choice) => choice.label) ?? [],
        syrupFlavors: group('syrup1')?.choices.map((choice) => choice.label) ?? [],
      }
    : {
        rule: `${fallback.createYourOwn.rule} ${fallback.createYourOwn.milk}`,
        canFlavors: [...fallback.createYourOwn.canFlavors],
        syrupFlavors: [...fallback.createYourOwn.syrupFlavors],
      };

  const caffeineNote = orderable
    ? richTextToPlainText(getLocalized(orderable.description, locale))
    : fallback.caffeineNote;

  const image = orderable?.images?.[0] ?? fallback.image;

  return (
    <div className="mt-6 space-y-8">
      {intro && <p className="max-w-3xl text-grey">{intro}</p>}

      {orderable && (
        <Link href={`/products/${orderable.slug}`} className="inline-block">
          <Button size="lg">{isEs ? 'Ordena tu kit en línea' : 'Order your kit online'}</Button>
        </Link>
      )}

      <div className="relative mx-auto aspect-[2/3] w-full max-w-md overflow-hidden rounded-2xl border border-grey/15 bg-cream">
        <Image
          src={image.url}
          alt={image.alt || fallback.image.alt}
          fill
          className="object-contain"
          sizes="(max-width: 768px) 100vw, 448px"
        />
      </div>

      {priceTiles.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {priceTiles.map((tile) => (
            <div
              key={tile.name}
              className="flex items-center justify-between rounded-2xl border border-grey/15 bg-white p-4 text-sm"
            >
              <span className="text-carbon">{tile.name}</span>
              <span className="font-display text-lg text-pink">{tile.price}</span>
            </div>
          ))}
        </div>
      )}

      <div>
        <h3 className="font-display text-2xl">{isEs ? 'Kits de la casa' : 'Signature Kits'}</h3>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {kits.map((kit) => (
            <li key={kit.name} className="rounded-2xl border border-grey/15 bg-white p-4">
              <p className="font-display text-lg text-pink">{kit.name}</p>
              {kit.recipe && <p className="mt-1 text-sm text-carbon">{kit.recipe}</p>}
            </li>
          ))}
        </ul>
        {caffeineNote && (
          <p className="mt-4 rounded-2xl bg-lime/40 p-4 text-sm font-semibold text-ink">{caffeineNote}</p>
        )}
      </div>

      {(own.canFlavors.length > 0 || own.syrupFlavors.length > 0) && (
        <div className="rounded-2xl border border-pink/30 bg-pink/5 p-6">
          <h3 className="font-display text-2xl">{isEs ? 'Crea el tuyo' : 'Create Your Own'}</h3>
          {own.rule && <p className="mt-2 text-sm font-semibold text-carbon">{own.rule}</p>}

          {own.canFlavors.length > 0 && (
            <>
              <h4 className="mt-5 font-display text-lg">{isEs ? 'Sabores de lata' : 'Can Flavors'}</h4>
              <p className="mt-1 text-sm text-grey">{own.canFlavors.join(' • ')}</p>
            </>
          )}
          {own.syrupFlavors.length > 0 && (
            <>
              <h4 className="mt-5 font-display text-lg">{isEs ? 'Sabores de jarabe' : 'Syrup Flavors'}</h4>
              <p className="mt-1 text-sm text-grey">{own.syrupFlavors.join(' • ')}</p>
            </>
          )}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-grey/15 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-2xl">{isEs ? 'Ordena tu kit' : 'Order Your Kit'}</h3>
          <p className="mt-1 text-sm text-grey">
            {isEs
              ? `Ordena en línea, escríbenos por DM o envía un mensaje al ${CONTACT.phoneDisplay}.`
              : `Order online, DM us, or text ${CONTACT.phoneDisplay}.`}
          </p>
        </div>
        <OrderNowLink locale={locale} className="shrink-0 px-8 py-4 text-base" />
      </div>
    </div>
  );
}
