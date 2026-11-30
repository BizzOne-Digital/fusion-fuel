'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useSiteContact } from '@/context/SiteSettingsContext';
import { formatPrice } from '@/lib/utils';
import type { OrderTotals } from '@/types';

interface VenmoPaymentStepProps {
  totals: OrderTotals;
  confirmed: boolean;
  onConfirmedChange: (confirmed: boolean) => void;
}

/** Payment step: amount to pay plus every payment QR set in Admin → Settings. */
export function VenmoPaymentStep({ totals, confirmed, onConfirmedChange }: VenmoPaymentStepProps) {
  const t = useTranslations('checkout');
  const locale = useLocale() as 'en' | 'es';
  const { paymentOptions } = useSiteContact();
  const options = paymentOptions.filter((option) => option.qrImage || option.handle);

  return (
    <section className="rounded-2xl border border-pink/25 bg-cream p-6">
      <h2 className="font-display text-2xl text-carbon">{t('venmoTitle')}</h2>
      <p className="mt-2 text-sm text-grey">{t('venmoInstructions')}</p>

      <div className="mt-6 text-center sm:text-left">
        <p className="text-xs font-bold uppercase tracking-widest text-pink">{t('venmoPayAmount')}</p>
        <p className="font-display mt-1 text-4xl text-carbon">
          {formatPrice(totals.total, totals.currency, locale)}
        </p>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((option) => (
          <div key={option.key} className="flex flex-col items-center gap-3 text-center">
            {option.qrImage ? (
              <div className="relative h-52 w-52 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                <Image
                  src={option.qrImage}
                  alt={`${option.label} QR code for Fusion Fuel & Boost Co.`}
                  fill
                  className="object-contain p-2"
                  sizes="208px"
                />
              </div>
            ) : null}
            <p className="text-sm text-grey">
              {option.label}
              {option.handle ? (
                <>
                  : <span className="font-semibold text-carbon">{option.handle}</span>
                </>
              ) : null}
            </p>
          </div>
        ))}
      </div>

      <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-grey/15 bg-white p-4 transition hover:border-pink/30">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(event) => onConfirmedChange(event.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-pink"
        />
        <span className="text-sm leading-relaxed text-carbon">
          <span className="font-semibold">{t('venmoConfirmLabel')}</span>
          <span className="mt-1 block text-grey">{t('venmoConfirmHint')}</span>
        </span>
      </label>
    </section>
  );
}
