'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { getItemCount } = useCart();
  const { isAuthenticated } = useCustomerAuth();
  const itemCount = getItemCount();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const isHome = pathname === '/';
  const isShop = pathname.startsWith('/products');
  const isOrders = pathname.startsWith('/orders');
  const isCart = pathname === '/cart';
  const isAccount = pathname === '/profile' || pathname === '/login' || pathname === '/addresses' || pathname === '/wishlist';

  if (isHome) {
    return (
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant"
      >
        <div className="grid grid-cols-4 h-14 max-w-md mx-auto items-center text-center">
          <Link href="/" aria-current="page" className="flex flex-col items-center gap-0.5 text-light-primary">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">home</span>
            <span className="font-label text-label-sm">Home</span>
          </Link>
          <Link href="/products" className="flex flex-col items-center gap-0.5 text-light-on-surface-variant">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">storefront</span>
            <span className="font-label text-label-sm">Shop</span>
          </Link>
          <Link href="/offers" className="flex flex-col items-center gap-0.5 text-light-on-surface-variant">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">local_offer</span>
            <span className="font-label text-label-sm">Offers</span>
          </Link>
          <Link
            href={isAuthenticated ? '/profile' : '/login'}
            className="flex flex-col items-center gap-0.5 text-light-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">person</span>
            <span className="font-label text-label-sm">Account</span>
          </Link>
        </div>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D4D8CE] shadow-[0_-4px_20px_rgba(17,17,17,0.06)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-md mx-auto items-center text-center">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 ${
            isHome ? 'text-[#4A661B] font-semibold' : 'text-[#525252]'
          }`}
        >
          <svg className="w-5 h-5 mb-0.5" fill={isHome ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a1.125 1.125 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
          <span className="text-[11px]">Home</span>
        </Link>

        <Link
          href="/products"
          className={`flex flex-col items-center justify-center py-1 ${
            isShop ? 'text-[#4A661B] font-semibold' : 'text-[#525252]'
          }`}
        >
          <svg className="w-5 h-5 mb-0.5" fill={isShop ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
          </svg>
          <span className="text-[11px]">Shop</span>
        </Link>

        <Link
          href="/cart"
          className={`flex flex-col items-center justify-center py-1 relative ${
            isCart ? 'text-[#4A661B] font-semibold' : 'text-[#525252]'
          }`}
        >
          <div className="relative">
            <svg className="w-5 h-5 mb-0.5" fill={isCart ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
            </svg>
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#4A661B] text-white text-[10px] font-semibold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center tabular-nums">
                {itemCount}
              </span>
            )}
          </div>
          <span className="text-[11px]">Cart</span>
        </Link>

        <Link
          href="/orders"
          className={`flex flex-col items-center justify-center py-1 ${
            isOrders ? 'text-[#4A661B] font-semibold' : 'text-[#525252]'
          }`}
        >
          <svg className="w-5 h-5 mb-0.5" fill={isOrders ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
          </svg>
          <span className="text-[11px]">Orders</span>
        </Link>

        <Link
          href={isAuthenticated ? '/profile' : '/login'}
          className={`flex flex-col items-center justify-center py-1 ${
            isAccount ? 'text-[#4A661B] font-semibold' : 'text-[#525252]'
          }`}
        >
          <svg className="w-5 h-5 mb-0.5" fill={isAccount ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
          <span className="text-[11px]">{isAuthenticated ? 'Profile' : 'Login'}</span>
        </Link>
      </div>
    </nav>
  );
}
