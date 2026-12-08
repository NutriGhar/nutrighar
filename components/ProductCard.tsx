'use client';

import Link from 'next/link';
import { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useState } from 'react';
import ProductWhatsAppInquiryModal from '@/components/ProductWhatsAppInquiryModal';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [showAddedMessage, setShowAddedMessage] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const isOutOfStock = product.stockQuantity !== undefined && product.stockQuantity <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem(product, 1);
    setShowAddedMessage(true);
    setTimeout(() => setShowAddedMessage(false), 1800);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const fallbackImage = 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop&q=80';
  const productHref = `/products/${product.id || product.slug}`;

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  const weightBadge =
    product.weight ||
    (product.category === 'peanut-butter'
      ? '500g'
      : product.category === 'mithai'
      ? '400g'
      : product.category === 'protein-nutrition'
      ? '500g'
      : '250g');

  return (
    <div className="group h-full bg-white rounded-[16px] border border-[#D4D8CE] hover:border-[#4A661B] overflow-hidden hover:shadow-[0_8px_24px_-4px_rgba(48,17,2,0.08)] transition-all flex flex-col justify-between">
      <div>
        <Link
          href={productHref}
          className="block relative w-full h-44 sm:h-60 bg-[#F2F6EC] overflow-hidden cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgError ? fallbackImage : (product.image || fallbackImage)}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover editorial-img-zoom"
          />

          {/* Top-Left Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 items-start">
            {(product.featured || product.isBestSeller) && (
              <span className="bg-[#111111] text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                Bestseller
              </span>
            )}
            {discountPercent && (
              <span className="bg-[#B45309] text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                {discountPercent}% Off
              </span>
            )}
          </div>

          {/* Top-Right Wishlist & Rating */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-xs border transition-colors ${
                wishlisted
                  ? 'bg-[#4A661B] text-white border-[#4A661B]'
                  : 'bg-white/95 text-[#525252] border-[#D4D8CE] hover:text-[#4A661B]'
              }`}
            >
              <svg
                className="w-4 h-4"
                fill={wishlisted ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
              </svg>
            </button>
          </div>

          {/* Bottom-Left Weight Chip + Bottom-Right Rating */}
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            <span className="bg-white/95 text-[#1B3B2B] border border-[#D4D8CE] text-[10px] font-semibold px-2 py-0.5 rounded-full">
              {weightBadge}
            </span>
            <span className="bg-white/95 text-[#111111] px-2 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 border border-[#D4D8CE]">
              <svg className="w-3 h-3 text-[#B45309] fill-[#B45309]" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="tabular-nums">{product.rating || '4.8'}</span>
            </span>
          </div>
        </Link>

        {/* Card Body */}
        <div className="p-3.5 sm:p-4 pb-2">
          <div className="mb-1 flex items-center justify-between text-[11px] font-semibold">
            <span className="uppercase tracking-wider text-[#4A661B] truncate">
              {product.category === 'mithai' && 'Desi Ghee Mithai'}
              {product.category === 'peanut-butter' && 'Stone-Ground Butter'}
              {product.category === 'protein-nutrition' && 'Clean Protein'}
              {product.category === 'healthy-snacks' && 'Roasted Snacks'}
              {product.category && !['mithai', 'peanut-butter', 'protein-nutrition', 'healthy-snacks'].includes(product.category) &&
                (product.categorySlug || product.category)}
            </span>
            <span className="text-[10px] text-[#737373] hidden sm:inline">Small Batch</span>
          </div>

          <Link href={productHref} className="block group-hover:text-[#4A661B] transition-colors">
            <h3 className="text-sm sm:text-base font-semibold text-[#111111] line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-[#525252] line-clamp-1 mt-1">
            {product.description}
          </p>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-3.5 sm:p-4 pt-0">
        <div className="pt-3 border-t border-[#EBEBEB] space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-base sm:text-lg font-semibold text-[#111111]">₹{product.price}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-[#737373] line-through">₹{product.originalPrice}</span>
              )}
            </div>
            {isOutOfStock ? (
              <span className="text-[10px] font-semibold text-[#BA1A1A] bg-[#FFDAD6] px-2 py-0.5 rounded-full">
                Out of Stock
              </span>
            ) : product.stockQuantity !== undefined && product.stockQuantity <= (product.lowStockThreshold || 10) ? (
              <span className="text-[10px] font-semibold text-[#B45309] bg-[#FFEDE5] px-2 py-0.5 rounded-full">
                Only {product.stockQuantity} left
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`flex-1 py-2 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                isOutOfStock
                  ? 'bg-[#EBEBEB] text-[#737373] cursor-not-allowed'
                  : showAddedMessage
                  ? 'bg-[#1B3B2B] text-white'
                  : 'bg-[#4A661B] hover:bg-[#3B5215] text-white'
              }`}
            >
              {isOutOfStock ? 'Out of Stock' : showAddedMessage ? 'Added ✓' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsInquiryOpen(true);
              }}
              aria-label="WhatsApp product inquiry"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-[12px] border border-[#D4D8CE] bg-[#F2F6EC] hover:bg-[#E9F0DF] text-[#1B3B2B] flex items-center justify-center shrink-0"
              title="Ask on WhatsApp"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isInquiryOpen && (
        <ProductWhatsAppInquiryModal
          product={product}
          isOpen={isInquiryOpen}
          onClose={() => setIsInquiryOpen(false)}
        />
      )}
    </div>
  );
}
