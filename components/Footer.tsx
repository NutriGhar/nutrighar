'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useContent } from '@/context/ContentContext';

export default function Footer() {
  const pathname = usePathname();
  const { whatsappLink, email } = useContent();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-light-secondary text-light-on-secondary py-2xl px-xl mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-xl pb-xl border-b border-light-outline-variant/30">
        <div className="flex flex-col gap-sm">
          <div className="inline-flex items-center gap-sm">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="text-light-on-secondary">
              <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.25" className="opacity-40" />
              <path
                d="M14 21C14 21 8.5 17.5 8.5 11.8C8.5 8.8 11 6.5 14 6.5C17 6.5 19.5 8.8 19.5 11.8C19.5 17.5 14 21 14 21Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 21V11M14 15.5L16.8 13M14 13.5L11.5 11.2"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display text-title-lg tracking-widest uppercase">Nutrighar</span>
          </div>
          <p className="text-body-md opacity-90">
            Homemade Indian food and nutrition prepared in small batches with honest ingredients.
          </p>
          <p className="text-label-sm opacity-80">Homemade • Wholesome • Hygienic</p>
        </div>

        <div className="flex flex-col gap-xs">
          <h3 className="font-title text-title-md mb-xs">Shop</h3>
          <Link href="/products?category=mithai" className="text-body-md opacity-85 hover:opacity-100">Dry Fruit Laddus</Link>
          <Link href="/products?category=peanut-butter" className="text-body-md opacity-85 hover:opacity-100">Nut Butters</Link>
          <Link href="/products?category=protein-nutrition" className="text-body-md opacity-85 hover:opacity-100">Traditional Foods</Link>
          <Link href="/products?category=healthy-snacks" className="text-body-md opacity-85 hover:opacity-100">Homemade Spices</Link>
        </div>

        <div className="flex flex-col gap-xs">
          <h3 className="font-title text-title-md mb-xs">Policies</h3>
          <Link href="/orders" className="text-body-md opacity-85 hover:opacity-100">My Orders &amp; Tracking</Link>
          <Link href="/addresses" className="text-body-md opacity-85 hover:opacity-100">Saved Addresses</Link>
          <Link href="/offers" className="text-body-md opacity-85 hover:opacity-100">Offers &amp; Coupons</Link>
          <Link href="/about" className="text-body-md opacity-85 hover:opacity-100">About &amp; Policies</Link>
        </div>

        <div className="flex flex-col gap-xs">
          <h3 className="font-title text-title-md mb-xs">Support &amp; Social</h3>
          <a
            href={whatsappLink || 'https://wa.me/917976119153'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-xs text-body-md opacity-85 hover:opacity-100"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chat</span>
            <span>WhatsApp Support</span>
          </a>
          <a href={`mailto:${email || 'nutrighar2917@gmail.com'}`} className="text-body-md opacity-85 hover:opacity-100">
            {email || 'nutrighar2917@gmail.com'}
          </a>
          <div className="flex items-center gap-md pt-xs">
            <a href="https://instagram.com/nutrighar2917" target="_blank" rel="noopener noreferrer" className="text-label-sm underline opacity-90 hover:opacity-100">
              Instagram
            </a>
            <a href={whatsappLink || 'https://wa.me/917976119153'} target="_blank" rel="noopener noreferrer" className="text-label-sm underline opacity-90 hover:opacity-100">
              WhatsApp
            </a>
            <Link href="/admin" className="text-label-sm underline opacity-90 hover:opacity-100">
              Admin
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-lg flex flex-col sm:flex-row items-center justify-between gap-sm text-label-sm opacity-80">
        <p>© 2026 Nutrighar. Made in Home Kitchen.</p>
        <p>Customer Support: Mon–Sat, 10 AM – 6 PM IST</p>
      </div>
    </footer>
  );
}
