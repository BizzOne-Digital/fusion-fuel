'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { getLocalized, formatPrice, richTextToPlainText } from '@/lib/utils';
import { getPrimaryProductImage } from '@/lib/product-display';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { CONTACT } from '@/lib/brand-content';
import { configuredProduct } from '@/lib/configured-menu';
import type { IProduct } from '@/models/Product';
import type { IAddIn } from '@/models/AddIn';
import type { Locale, ProductOptionGroup } from '@/types';

interface OptionsProductDetailProps {
  product: IProduct;
  addIns: IAddIn[];
  locale: Locale;
}

const MAX_NOTES = 480;

function isVisible(group: ProductOptionGroup, values: Record<string, string>): boolean {
  if (!group.showIfKey) return true;
  const current = values[group.showIfKey];
  return Boolean(current) && (group.showIfValues ?? []).includes(current);
}

/**
 * Generic product page driven entirely by data saved on the product in Admin:
 * sizes/prices (variants), customer questions (option groups) and extra charges (add-ins).
 */
export function OptionsProductDetail({ product, addIns, locale }: OptionsProductDetailProps) {
  const { addItem } = useCart();
  const isEs = locale === 'es';
  const name = getLocalized(product.name, locale);
  const shortDescription = richTextToPlainText(getLocalized(product.shortDescription, locale));
  const note = richTextToPlainText(getLocalized(product.description, locale));
  const image = getPrimaryProductImage(product);

  // Safety net: if the options were never saved on the product, use the built-in starting data.
  const groups: ProductOptionGroup[] = useMemo(() => {
    if (product.optionGroups?.length) return product.optionGroups;
    return configuredProduct(product.slug)?.optionGroups ?? [];
  }, [product.optionGroups, product.slug]);

  const pricedVariants = useMemo(
    () => product.variants.filter((variant) => variant.price > 0),
    [product.variants]
  );
  const variantGroup = groups.find((group) => group.selectsVariant);
  const addInBySlug = useMemo(() => new Map(addIns.map((entry) => [entry.slug, entry])), [addIns]);

  const [values, setValues] = useState<Record<string, string>>({});
  const [sizeSku, setSizeSku] = useState(pricedVariants[0]?.sku ?? '');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const visibleGroups = groups.filter((group) => isVisible(group, values));
  const choiceOf = (group: ProductOptionGroup) =>
    group.choices.find((choice) => choice.label === values[group.key]);

  // Base price: from the kit/choice that decides it, else from the size picker.
  const chosenForVariant = variantGroup ? choiceOf(variantGroup) : undefined;
  const isQuote = Boolean(variantGroup && chosenForVariant && !chosenForVariant.variantSku);
  const baseSku = variantGroup ? chosenForVariant?.variantSku : sizeSku;
  const baseVariant = pricedVariants.find((variant) => variant.sku.toUpperCase() === baseSku?.toUpperCase());
  const baseCents = variantGroup
    ? (baseVariant?.price ?? 0)
    : (baseVariant?.price ?? (pricedVariants.length === 0 ? product.basePrice : 0));

  // Extra charges linked to choices (priced from the add-in saved in Admin).
  const extraLines: { addIn: IAddIn }[] = [];
  let missingAddIn = false;
  for (const group of visibleGroups) {
    const choice = choiceOf(group);
    if (!choice?.addInSlug) continue;
    const addIn = addInBySlug.get(choice.addInSlug);
    if (addIn) extraLines.push({ addIn });
    else missingAddIn = true;
  }
  const extrasCents = extraLines.reduce((sum, line) => sum + line.addIn.price, 0);
  const unitCents = baseCents + extrasCents;

  const missingRequired = visibleGroups.some(
    (group) => group.required && !values[group.key]?.trim()
  );
  const needsKitChoice = Boolean(variantGroup && !chosenForVariant);
  const canAdd = !isQuote && !needsKitChoice && !missingRequired && !missingAddIn && unitCents > 0;

  const setValue = (key: string, value: string) => setValues((prev) => ({ ...prev, [key]: value }));
  const chooseKit = (key: string, value: string) => setValues({ [key]: value });

  const sizeLabel = pricedVariants.find((variant) => variant.sku === sizeSku);
  const summary = [
    !variantGroup && pricedVariants.length > 1 && sizeLabel ? getLocalized(sizeLabel.name, locale) : '',
    ...visibleGroups
      .filter((group) => values[group.key]?.trim())
      .map((group) => `${group.label.replace(/ \(.*\)$/, '')}: ${values[group.key].trim()}`),
  ]
    .filter(Boolean)
    .join(' — ');

  const handleAdd = async () => {
    if (!canAdd) return;
    setLoading(true);
    await addItem({
      productId: String(product._id),
      quantity,
      ...(baseSku ? { variantSku: baseSku } : {}),
      notes: summary.slice(0, MAX_NOTES) || undefined,
      addIns: extraLines.map((line) => ({ addInId: String(line.addIn._id), quantity: 1 })),
    });
    setLoading(false);
  };

  const quoteHref = isQuote
    ? `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Quote request: ${name}`)}&body=${encodeURIComponent(
        `Hello Fusion Fuel & Boost Co.,\n\nI would like a quote for:\n${name}\n${summary}\nQuantity: ${quantity}\n\nName and phone:\n`
      )}`
    : '';

  const chosenDescription = visibleGroups
    .map((group) => choiceOf(group)?.description)
    .filter(Boolean)
    .join(' ');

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
        {shortDescription && (
          <p className="mt-2 text-sm leading-relaxed text-grey">{shortDescription}</p>
        )}
        <p className="mt-4 font-display text-3xl text-pink">
          {isQuote
            ? isEs
              ? 'Precio por solicitud'
              : 'Price by request'
            : needsKitChoice
              ? isEs
                ? 'Elige una opción'
                : 'Choose an option'
              : formatPrice(unitCents * quantity, 'USD', locale)}
        </p>

        <div className="mt-8 space-y-6 rounded-2xl border border-grey/15 bg-cream p-6">
          {!variantGroup && pricedVariants.length > 1 && (
            <div>
              <h3 className="font-display text-2xl">{isEs ? 'Tamaño' : 'Size'}</h3>
              <div className="mt-4 flex flex-wrap gap-3">
                {pricedVariants.map((variant) => (
                  <button
                    key={variant.sku}
                    type="button"
                    onClick={() => setSizeSku(variant.sku)}
                    className={`rounded-xl border-2 px-4 py-3 text-left transition ${
                      sizeSku === variant.sku ? 'border-lime bg-white' : 'border-grey/20 bg-white/50'
                    }`}
                  >
                    <p className="font-semibold">{getLocalized(variant.name, locale)}</p>
                    <p className="mt-1 text-sm text-grey">{formatPrice(variant.price, 'USD', locale)}</p>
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
                {group.text || group.choices.length === 0 ? (
                  <textarea
                    value={values[group.key] ?? ''}
                    maxLength={150}
                    rows={2}
                    placeholder={group.placeholder}
                    onChange={(event) => setValue(group.key, event.target.value)}
                    className="w-full rounded-xl border border-grey/25 bg-white px-4 py-3 text-sm"
                  />
                ) : (
                  <Select
                    name={`${product.slug}-${group.key}`}
                    value={values[group.key] ?? ''}
                    onChange={(event) =>
                      group.selectsVariant
                        ? chooseKit(group.key, event.target.value)
                        : setValue(group.key, event.target.value)
                    }
                    options={[
                      { value: '', label: isEs ? 'Selecciona una opción' : 'Select an option' },
                      ...group.choices.map((choice) => ({ value: choice.label, label: choice.label })),
                    ]}
                  />
                )}
              </div>
            </div>
          ))}

          {chosenDescription && <p className="text-sm text-grey">{chosenDescription}</p>}
          {note && <p className="text-xs text-grey">{note}</p>}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-grey/15 pt-6">
            <label className="flex items-center gap-3 text-sm font-semibold">
              {isEs ? 'Cantidad' : 'Quantity'}
              <input
                type="number"
                min={1}
                max={99}
                value={quantity}
                onChange={(event) =>
                  setQuantity(Math.min(99, Math.max(1, Number(event.target.value) || 1)))
                }
                className="w-20 rounded-xl border border-grey/25 bg-white px-3 py-2"
              />
            </label>

            {isQuote ? (
              <a href={missingRequired ? undefined : quoteHref}>
                <Button disabled={missingRequired}>{isEs ? 'Solicitar cotización' : 'Request a quote'}</Button>
              </a>
            ) : (
              <Button onClick={handleAdd} loading={loading} disabled={!canAdd}>
                {isEs ? 'Agregar al carrito' : 'Add to cart'}
              </Button>
            )}
          </div>

          {!needsKitChoice && missingRequired && (
            <p className="text-sm text-grey">
              {isEs ? 'Completa las opciones requeridas para continuar.' : 'Complete the required choices to continue.'}
            </p>
          )}
          {missingAddIn && (
            <p className="text-sm text-grey">
              {isEs
                ? 'Un extra de esta opción aún no está disponible en línea. Contáctanos para pedirlo.'
                : 'An extra for this choice is not available online yet. Contact us to order it.'}
            </p>
          )}
        </div>

        <Link href="/booking" className="mt-4 inline-block">
          <Button variant="outline" size="lg">
            {isEs ? 'Reservar catering' : 'Book catering'}
          </Button>
        </Link>
      </div>
    </div>
  );
}
