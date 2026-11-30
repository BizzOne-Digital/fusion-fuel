'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { getLocalized, formatPrice } from '@/lib/utils';
import { getPrimaryProductImage } from '@/lib/product-display';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import {
  configuredProduct,
  configuredVariantSku,
  type ConfiguredOptionGroup,
} from '@/lib/configured-menu';
import type { IProduct } from '@/models/Product';
import type { Locale } from '@/types';

interface ConfiguredProductDetailProps {
  product: IProduct;
  locale: Locale;
}

const MAX_NOTES = 480;

function isVisible(group: ConfiguredOptionGroup, values: Record<string, string>): boolean {
  return !group.showIf || values[group.showIf.key] === group.showIf.equals;
}

export function ConfiguredProductDetail({ product, locale }: ConfiguredProductDetailProps) {
  const config = configuredProduct(product.slug);
  const { addItem } = useCart();
  const [sizeSlug, setSizeSlug] = useState(config?.sizes[0]?.slug ?? '');
  const [values, setValues] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const isEs = locale === 'es';
  const name = getLocalized(product.name, locale);
  const image = getPrimaryProductImage(product);

  const sizeRows = useMemo(() => {
    if (!config) return [];
    return config.sizes.map((size) => {
      const sku = configuredVariantSku(config, size.slug);
      const dbVariant = product.variants.find((v) => v.sku.toUpperCase() === sku);
      const cents = dbVariant && dbVariant.price > 0 ? dbVariant.price : Math.round(size.price * 100);
      return { ...size, sku, cents };
    });
  }, [config, product.variants]);

  if (!config) return null;

  const selectedSize = sizeRows.find((size) => size.slug === sizeSlug) ?? sizeRows[0];
  const visibleGroups = config.optionGroups.filter((group) => isVisible(group, values));
  const missingRequired = visibleGroups.some((group) => group.required && !values[group.key]?.trim());
  const canAdd = Boolean(selectedSize) && !missingRequired;

  const setValue = (key: string, value: string) => setValues((prev) => ({ ...prev, [key]: value }));

  const handleAdd = async () => {
    if (!canAdd || !selectedSize) return;
    setLoading(true);
    const parts = visibleGroups
      .filter((group) => values[group.key]?.trim())
      .map((group) => `${group.label}: ${values[group.key].trim()}`);
    const notes = [selectedSize.name, ...parts].join(' — ').slice(0, MAX_NOTES);
    await addItem({
      productId: String(product._id),
      quantity,
      variantSku: selectedSize.sku,
      notes,
    });
    setLoading(false);
  };

  const chosenDescription = visibleGroups
    .map((group) => config.optionDescriptions?.[values[group.key] ?? ''])
    .find(Boolean);

  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream">
          {image?.url ? (
            <Image
              src={image.url}
              alt={image.alt || name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center p-8 text-center font-display text-3xl text-carbon/70">
              {name}
            </div>
          )}
        </div>
      </div>

      <div>
        <h1 className="font-display text-5xl">{name}</h1>
        <p className="mt-2 text-sm leading-relaxed text-grey">{config.shortDescription}</p>
        <p className="mt-4 font-display text-3xl text-pink">
          {formatPrice((selectedSize?.cents ?? 0) * quantity, 'USD', locale)}
        </p>

        <div className="mt-8 space-y-6 rounded-2xl border border-grey/15 bg-cream p-6">
          {config.sizes.length > 1 && (
            <div>
              <h3 className="font-display text-2xl">{config.sizeLabel}</h3>
              <div className="mt-4 flex flex-wrap gap-3">
                {sizeRows.map((size) => (
                  <button
                    key={size.slug}
                    type="button"
                    onClick={() => setSizeSlug(size.slug)}
                    className={`rounded-xl border-2 px-4 py-3 text-left transition ${
                      selectedSize?.slug === size.slug ? 'border-lime bg-white' : 'border-grey/20 bg-white/50'
                    }`}
                  >
                    <p className="font-semibold">{size.name}</p>
                    <p className="mt-1 text-sm text-grey">{formatPrice(size.cents, 'USD', locale)}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {visibleGroups.map((group) => (
            <div key={group.key}>
              <h3 className="font-display text-2xl">
                {group.label}
                {!group.required && (
                  <span className="ml-2 text-sm font-normal text-grey">{isEs ? '(opcional)' : '(optional)'}</span>
                )}
              </h3>
              <div className="mt-4">
                {group.choices.length > 0 ? (
                  <Select
                    name={`${product.slug}-${group.key}`}
                    value={values[group.key] ?? ''}
                    onChange={(event) => setValue(group.key, event.target.value)}
                    options={[
                      { value: '', label: isEs ? 'Selecciona una opción' : 'Select an option' },
                      ...group.choices.map((choice) => ({ value: choice, label: choice })),
                    ]}
                  />
                ) : (
                  <input
                    type="text"
                    value={values[group.key] ?? ''}
                    maxLength={120}
                    placeholder={group.placeholder}
                    onChange={(event) => setValue(group.key, event.target.value)}
                    className="w-full rounded-xl border border-grey/25 bg-white px-4 py-3 text-sm"
                  />
                )}
              </div>
            </div>
          ))}

          {chosenDescription && <p className="text-sm text-grey">{chosenDescription}</p>}
          {config.note && <p className="text-xs text-grey">{config.note}</p>}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-grey/15 pt-6">
            <label className="flex items-center gap-3 text-sm font-semibold">
              {isEs ? 'Cantidad' : 'Quantity'}
              <input
                type="number"
                min={1}
                max={20}
                value={quantity}
                onChange={(event) =>
                  setQuantity(Math.min(20, Math.max(1, Number(event.target.value) || 1)))
                }
                className="w-20 rounded-xl border border-grey/25 bg-white px-3 py-2"
              />
            </label>
            <Button onClick={handleAdd} loading={loading} disabled={!canAdd}>
              {isEs ? 'Agregar al carrito' : 'Add to cart'}
            </Button>
          </div>

          {missingRequired && (
            <p className="text-sm text-grey">
              {isEs ? 'Completa las opciones requeridas para continuar.' : 'Complete the required choices to continue.'}
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/booking" className="inline-block">
            <Button variant="outline" size="lg">
              {isEs ? 'Reservar catering' : 'Book catering'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
