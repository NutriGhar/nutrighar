'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { useContent } from '@/context/ContentContext';
import { Product } from '@/types/product';

export default function Navbar() {
  const { getItemCount } = useCart();
  const { customer, logout } = useCustomerAuth();
  const { content } = useContent();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [itemCount, setItemCount] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const userMenuRef = useRef<HTMLDivElement>(null);
  const isHome = pathname === '/';

  useEffect(() => {
    setItemCount(getItemCount());
  }, [getItemCount]);

  useEffect(() => {
    async function loadCatalog() {
      try {
        const res = await fetch('/api/products?active=true');
        const json = await res.json();
        const list: Product[] = Array.isArray(json) ? json : json.data || [];
        setCatalogProducts(list);
      } catch {
        // ignore
      }
    }
    loadCatalog();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const q = searchQuery.toLowerCase();
    setSearchResults(
      catalogProducts
        .filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
        .slice(0, 6)
    );
  }, [searchQuery, catalogProducts]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
    }
  };

  return (
    <>
      {/* A. Announcement Bar */}
      {content?.announcement?.enabled !== false && (
        <div
          className={`bg-light-secondary text-light-on-secondary flex flex-wrap items-center justify-center gap-md text-center ${
            isHome ? 'px-md py-1.5 md:px-xl md:py-2' : 'px-xl py-2'
          }`}
        >
          <p className="font-label text-label-sm tracking-wider uppercase">
            {content?.announcement?.text ||
              'Free Delivery Above ₹499 • Fresh Small-Batch Homemade Goodness Prepared Weekly'}
          </p>
          <Link
            href="/offers"
            className={`px-3 py-0.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase hover:bg-light-primary-container transition-colors duration-150 ${
              isHome ? 'hidden md:inline-flex' : ''
            }`}
          >
            Shop Offers
          </Link>
        </div>
      )}

      {/* B. Premium Navigation Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant/60">
        <div
          className={`max-w-7xl mx-auto flex items-center justify-between gap-md ${
            isHome ? 'px-md h-14 md:px-xl md:h-16' : 'px-xl h-16'
          }`}
        >
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle Menu"
              className={`p-2 rounded-full text-light-on-surface hover:bg-light-surface-container-low cursor-pointer ${
                isHome ? 'hidden md:inline-flex xl:hidden' : 'xl:hidden'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">menu</span>
            </button>
            <Link href="/" className="inline-flex items-center gap-sm shrink-0 group">
              <svg
                width={isHome ? 24 : 28}
                height={isHome ? 24 : 28}
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="text-light-primary transition-transform duration-150 group-hover:scale-105"
              >
                <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.25" className="opacity-30" />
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
              <span
                className={`font-display tracking-widest uppercase text-light-secondary ${
                  isHome ? 'text-title-md md:text-title-lg' : 'text-title-lg'
                }`}
              >
                Nutrighar
              </span>
            </Link>
          </div>

          <nav aria-label="Primary" className="hidden xl:flex items-center gap-lg">
            <Link
              href="/"
              className={`font-label text-label-sm whitespace-nowrap transition-colors duration-150 ${
                pathname === '/' ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              Home
            </Link>
            <Link
              href="/products"
              className={`font-label text-label-sm whitespace-nowrap transition-colors duration-150 ${
                pathname === '/products' ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              Shop All
            </Link>
            <Link
              href="/products?category=mithai"
              className="font-label text-label-sm text-light-on-surface hover:text-light-primary whitespace-nowrap transition-colors duration-150"
            >
              Dry Fruit Laddus
            </Link>
            <Link
              href="/products?category=peanut-butter"
              className="font-label text-label-sm text-light-on-surface hover:text-light-primary whitespace-nowrap transition-colors duration-150"
            >
              Nut Butters
            </Link>
            <Link
              href="/products?category=protein-nutrition"
              className="font-label text-label-sm text-light-on-surface hover:text-light-primary whitespace-nowrap transition-colors duration-150"
            >
              Traditional Foods
            </Link>
            <Link
              href="/products?category=healthy-snacks"
              className="font-label text-label-sm text-light-on-surface hover:text-light-primary whitespace-nowrap transition-colors duration-150"
            >
              Homemade Spices
            </Link>
            <Link
              href="/#our-story"
              className="font-label text-label-sm text-light-on-surface hover:text-light-primary whitespace-nowrap transition-colors duration-150"
            >
              Our Story
            </Link>
          </nav>

          <div className="flex items-center gap-sm shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search products"
              className="p-2 rounded-full text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">search</span>
            </button>

            <div className={`relative ${isHome ? 'hidden md:block' : ''}`} ref={userMenuRef}>
              {customer ? (
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  aria-label="Account"
                  className="inline-flex items-center gap-xs px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm transition-colors duration-150 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">person</span>
                  <span className="hidden sm:inline max-w-[90px] truncate">{customer.name?.split(' ')[0] || 'Account'}</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  aria-label="Account"
                  className="inline-flex items-center gap-xs px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-sm transition-colors duration-150"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">person</span>
                  <span className="hidden sm:inline">Account</span>
                </Link>
              )}

              {isUserMenuOpen && customer && (
                <div className="absolute right-0 mt-2 w-56 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-sm z-50 text-body-md">
                  <div className="px-3 py-2 border-b border-light-outline-variant/60 mb-1">
                    <p className="font-semibold text-light-on-surface truncate">{customer.name}</p>
                    <p className="text-label-sm text-light-on-surface-variant truncate">
                      {customer.phone ? `+91 ${customer.phone}` : customer.email}
                    </p>
                  </div>
                  <Link href="/profile" onClick={() => setIsUserMenuOpen(false)} className="block px-3 py-2 rounded-sm hover:bg-light-surface-container">
                    My Profile
                  </Link>
                  <Link href="/orders" onClick={() => setIsUserMenuOpen(false)} className="block px-3 py-2 rounded-sm hover:bg-light-surface-container">
                    My Orders &amp; Tracking
                  </Link>
                  <Link href="/addresses" onClick={() => setIsUserMenuOpen(false)} className="block px-3 py-2 rounded-sm hover:bg-light-surface-container">
                    Saved Addresses
                  </Link>
                  <Link href="/wishlist" onClick={() => setIsUserMenuOpen(false)} className="block px-3 py-2 rounded-sm hover:bg-light-surface-container">
                    My Wishlist
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setIsUserMenuOpen(false);
                      await logout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-sm hover:bg-light-error-container text-light-error font-semibold mt-1 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            <Link
              href="/cart"
              className={`inline-flex items-center gap-xs rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm transition-colors duration-150 ${
                isHome ? 'px-3 py-1 md:px-3.5 md:py-1.5' : 'px-3.5 py-1.5'
              }`}
            >
              <span
                className={`material-symbols-outlined ${isHome ? 'text-[16px] md:text-[18px]' : 'text-[18px]'}`}
                aria-hidden="true"
              >
                shopping_cart
              </span>
              <span className="tabular-nums">{itemCount}</span>
            </Link>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {isSearchOpen && (
          <div className="border-t border-light-outline-variant bg-light-surface-container-low px-xl py-sm">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto relative">
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search for "Dry Fruit Laddu", "Peanut Butter", or "Chyawanprash"'
                aria-label="Search Nutrighar products"
                className="w-full pl-10 pr-md py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-lg p-sm z-50 space-y-1">
                  {searchResults.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.id}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="flex items-center justify-between px-3 py-2 rounded-sm hover:bg-light-surface-container text-body-md"
                    >
                      <span className="font-medium text-light-on-surface">{p.name}</span>
                      <span className="font-semibold text-light-primary tabular-nums">₹{p.price}</span>
                    </Link>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}

        {/* Mobile Drawer */}
        {isMenuOpen && (
          <div className="xl:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-xl py-md space-y-2 text-label-lg">
            <Link href="/" onClick={() => setIsMenuOpen(false)} className="block py-1.5 text-light-primary">Home</Link>
            <Link href="/products" onClick={() => setIsMenuOpen(false)} className="block py-1.5">Shop All</Link>
            <Link href="/products?category=mithai" onClick={() => setIsMenuOpen(false)} className="block py-1.5">Dry Fruit Laddus</Link>
            <Link href="/products?category=peanut-butter" onClick={() => setIsMenuOpen(false)} className="block py-1.5">Nut Butters</Link>
            <Link href="/offers" onClick={() => setIsMenuOpen(false)} className="block py-1.5">Offers &amp; Coupons</Link>
            <Link href="/orders" onClick={() => setIsMenuOpen(false)} className="block py-1.5">My Orders</Link>
            <Link href="/wishlist" onClick={() => setIsMenuOpen(false)} className="block py-1.5">My Wishlist</Link>
            <Link href="/#our-story" onClick={() => setIsMenuOpen(false)} className="block py-1.5">Our Story</Link>
          </div>
        )}
      </header>
    </>
  );
}
