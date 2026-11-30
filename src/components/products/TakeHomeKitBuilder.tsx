'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { formatPrice } from '@/lib/utils';
import { getPrimaryProductImage } from '@/lib/product-display';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { CONTACT } from '@/lib/brand-content';
import { MEGA_TEA_KITS_MENU } from '@/lib/mega-tea-kits-menu';
import {
  KIT_FLAVORINGS,
  KIT_TYPES,
  TAKE_HOME_KITS,
  kitType,
  takeHomeKitUnitPrice,
  takeHomeKitVariantSku,
} from '@/lib/take-home-kits-menu';
import type { IProduct } from '@/models/Product';
import type { IAddIn } from '@/models/AddIn';
import type { Locale } from '@/types';

interface TakeHomeKitBuilderProps {
  product: IProduct;
  addIns: IAddIn[];
  locale: Locale;
}

const MAX_NOTES = 480;
const EXTRA_FLAVOR_CHOICES = ['None', ...KIT_FLAVORINGS.filter((f) => f !== 'No flavoring' && f !== 'Let Fusion recommend')];

export function TakeHomeKitBuilder({ product, addIns, locale }: TakeHomeKitBuilderProps) {
  const { addItem } = useCart();
  const [typeKey, setTypeKey] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [customNotes, setCustomNotes] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const isEs = locale === 'es';
  const type = kitType(typeKey);
  const image = getPrimaryProductImage(product) ?? MEGA_TEA_KITS_MENU.heroImage;

  const unitPrice = type ? takeHomeKitUnitPrice(type, values) : null;
  const addInBySlug = useMemo(() => new Map(addIns.map((entry) => [entry.slug, entry])), [addIns]);

  const missingRequired = type
    ? type.fields.some((field) => field.required && !values[field.key]?.trim())
    : true;

  const extraFlavorOn = Boolean(type?.extraFlavor && values.extraFlavor && values.extraFlavor !== 'None');
  const upgradeField = type?.fields.find((field) => field.upgradeUnless);
  const upgradeOn = Boolean(
    upgradeField && values[upgradeField.key] && values[upgradeField.key] !== upgradeField.upgradeUnless
  );
  const extraAddInsMissing =
    (extraFlavorOn && !addInBySlug.get(TAKE_HOME_KITS.extraFlavor.slug)) ||
    (upgradeOn && !addInBySlug.get(TAKE_HOME_KITS.hydrationUpgrade.slug));

  const summary = useMemo(() => {
    if (!type) return '';
    const parts = type.fields
      .filter((field) => values[field.key]?.trim())
      .map((field) => `${field.label.replace(/ \(.*\)$/, '')}: ${values[field.key].trim()}`);
    if (extraFlavorOn) parts.push(`Additional flavor: ${values.extraFlavor}`);
    if (customNotes.trim()) parts.push(`Notes: ${customNotes.trim()}`);
    return [type.name, ...parts].join(' — ');
  }, [type, values, extraFlavorOn, customNotes]);

  const setValue = (key: string, value: string) => setValues((prev) => ({ ...prev, [key]: value }));

  const chooseType = (key: string) => {
    setTypeKey(key);
    setValues({});
  };

  const canAdd = Boolean(type) && type?.price != null && !missingRequired && !extraAddInsMissing;

  const handleAdd = async () => {
    if (!type || !canAdd) return;
    setLoading(true);
    const extras: { addInId: string; quantity: number }[] = [];
    const flavorAddIn = addInBySlug.get(TAKE_HOME_KITS.extraFlavor.slug);
    const upgradeAddIn = addInBySlug.get(TAKE_HOME_KITS.hydrationUpgrade.slug);
    if (extraFlavorOn && flavorAddIn) extras.push({ addInId: String(flavorAddIn._id), quantity: 1 });
    if (upgradeOn && upgradeAddIn) extras.push({ addInId: String(upgradeAddIn._id), quantity: 1 });
    await addItem({
      productId: String(product._id),
      quantity,
      variantSku: takeHomeKitVariantSku(type),
      notes: summary.slice(0, MAX_NOTES),
      addIns: extras,
    });
    setLoading(false);
  };

  const quoteHref = type
    ? `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Quote request: ${type.name}`)}&body=${encodeURIComponent(
        `Hello Fusion Fuel & Boost Co.,\n\nI would like a quote for:\n${summary}\nQuantity: ${quantity}\n\nName and phone:\n`
      )}`
    : '';

  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream">
          <Image
            src={image.url}
            alt={image.alt || TAKE_HOME_KITS.createName}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
        </div>
      </div>

      <div>
        <h1 className="font-display text-5xl">
          {isEs ? TAKE_HOME_KITS.createNameEs : TAKE_HOME_KITS.createName}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-grey">{TAKE_HOME_KITS.description}</p>
        <p className="mt-4 font-display text-3xl text-pink">
          {type
            ? unitPrice != null
              ? formatPrice(Math.round(unitPrice * 100) * quantity, 'USD', locale)
              : isEs
                ? 'Precio por solicitud'
                : 'Price by request'
            : isEs
              ? 'Elige un tipo de kit'
              : 'Choose a kit type'}
        </p>

        <div className="mt-8 space-y-6 rounded-2xl border border-grey/15 bg-cream p-6">
          <div>
            <h3 className="font-display text-2xl">{isEs ? 'Tipo de kit' : 'Kit type'}</h3>
            <div className="mt-4">
              <Select
                name="take-home-kit-type"
                value={typeKey}
                onChange={(event) => chooseType(event.target.value)}
                options={[
                  { value: '', label: isEs ? 'Selecciona un kit' : 'Choose one' },
                  ...KIT_TYPES.map((entry) => ({ value: entry.key, label: entry.name })),
                ]}
              />
            </div>
            {type && <p className="mt-3 text-sm text-grey">{type.summary}</p>}
          </div>

          {type?.fields.map((field) => (
            <div key={field.key}>
              <h3 className="font-display text-2xl">
                {field.label}
                {!field.required && (
                  <span className="ml-2 text-sm font-normal text-grey">{isEs ? '(opcional)' : '(optional)'}</span>
                )}
              </h3>
              <div className="mt-4">
                {field.text ? (
                  <textarea
                    value={values[field.key] ?? ''}
                    maxLength={200}
                    rows={3}
                    onChange={(event) => setValue(field.key, event.target.value)}
                    className="w-full rounded-xl border border-grey/25 bg-white px-4 py-3 text-sm"
                  />
                ) : (
                  <Select
                    name={`take-home-${field.key}`}
                    value={values[field.key] ?? ''}
                    onChange={(event) => setValue(field.key, event.target.value)}
                    options={[
                      { value: '', label: isEs ? 'Selecciona una opción' : 'Select an option' },
                      ...field.choices.map((choice) => ({ value: choice, label: choice })),
                    ]}
                  />
                )}
              </div>
            </div>
          ))}

          {type?.extraFlavor && (
            <div>
              <h3 className="font-display text-2xl">
                {isEs ? 'Sabor adicional' : 'Additional flavor'}
                <span className="ml-2 text-sm font-normal text-grey">
                  {isEs ? '(+$1 por kit)' : '(+$1 per kit)'}
                </span>
              </h3>
              <div className="mt-4">
                <Select
                  name="take-home-extra-flavor"
                  value={values.extraFlavor ?? 'None'}
                  onChange={(event) => setValue('extraFlavor', event.target.value)}
                  options={EXTRA_FLAVOR_CHOICES.map((choice) => ({ value: choice, label: choice }))}
                />
              </div>
            </div>
          )}

          {type && (
            <div>
              <h3 className="font-display text-2xl">
                {isEs ? 'Notas de personalización' : 'Customization notes'}
                <span className="ml-2 text-sm font-normal text-grey">{isEs ? '(opcional)' : '(optional)'}</span>
              </h3>
              <textarea
                value={customNotes}
                maxLength={150}
                rows={2}
                onChange={(event) => setCustomNotes(event.target.value)}
                className="mt-4 w-full rounded-xl border border-grey/25 bg-white px-4 py-3 text-sm"
              />
            </div>
          )}

          {type && (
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

              {type.price != null ? (
                <Button onClick={handleAdd} loading={loading} disabled={!canAdd}>
                  {isEs ? 'Agregar al carrito' : 'Add to cart'}
                </Button>
              ) : (
                <a href={missingRequired ? undefined : quoteHref}>
                  <Button disabled={missingRequired}>
                    {isEs ? 'Solicitar cotización' : 'Request a quote'}
                  </Button>
                </a>
              )}
            </div>
          )}

          {type && missingRequired && (
            <p className="text-sm text-grey">
              {isEs ? 'Completa las opciones requeridas para continuar.' : 'Complete the required choices to continue.'}
            </p>
          )}
          {extraAddInsMissing && (
            <p className="text-sm text-grey">
              {isEs
                ? 'Los extras de este kit aún no están disponibles en línea. Contáctanos para pedirlos.'
                : 'Extras for this kit are not available online yet. Contact us to order them.'}
            </p>
          )}
          <p className="text-xs text-grey">{TAKE_HOME_KITS.quoteNote}</p>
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
