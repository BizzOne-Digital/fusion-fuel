'use client';

import type { ReactNode } from 'react';
import { useSiteContact } from '@/context/SiteSettingsContext';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types';

export function orderNowLabel(locale: Locale): string {
  return locale === 'es' ? 'Ordenar ahora' : 'Order Now';
}

interface OrderNowLinkProps {
  locale: Locale;
  className?: string;
  children?: ReactNode;
}

/** Primary "Order Now" call to action. The link is set in Admin → Settings → Ordering & payments. */
export function OrderNowLink({ locale, className, children }: OrderNowLinkProps) {
  const { orderMenuUrl } = useSiteContact();
  return (
    <a
      href={orderMenuUrl}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-lime px-6 py-3 text-sm font-bold uppercase tracking-[0.1em] text-ink transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon',
        className
      )}
    >
      {children ?? orderNowLabel(locale)}
    </a>
  );
}
