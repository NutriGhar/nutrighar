'use client';

import Link from 'next/link';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';

export default function MyWishlistPage() {
  const { wishlistProducts, removeFromWishlist, isLoading } = useWishlist();
  const { addItem } = useCart();

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#111111] pb-16">
      <div className="bg-white border-b border-[#D4D8CE]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111]">
            My Wishlist ({wishlistProducts.length})
          </h1>
          <p className="text-xs sm:text-sm text-[#525252] mt-0.5">
            Your saved homemade favourites ready to add to cart
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : wishlistProducts.length === 0 ? (
          <div className="p-10 rounded-[20px] bg-white border border-[#D4D8CE] text-center space-y-4">
            <p className="text-lg font-semibold text-[#111111]">Your wishlist is empty</p>
            <p className="text-sm text-[#525252]">Tap the heart icon on any product to save it here.</p>
            <Link
              href="/products"
              className="inline-block px-6 py-3 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
            >
              Browse Pantry
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-[16px] bg-white border border-[#D4D8CE] overflow-hidden flex flex-col justify-between"
              >
                <Link href={`/products/${product.id}`} className="block h-48 bg-[#F2F6EC] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                </Link>
                <div className="p-4 space-y-3">
                  <div>
                    <Link href={`/products/${product.id}`} className="font-semibold text-[#111111] hover:text-[#4A661B]">
                      {product.name}
                    </Link>
                    <p className="text-sm font-semibold text-[#111111] tabular-nums mt-1">₹{product.price}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        addItem(product, 1);
                        removeFromWishlist(product.id);
                      }}
                      className="flex-1 py-2.5 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-xs font-semibold cursor-pointer"
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      className="px-3.5 py-2.5 rounded-[12px] border border-[#D4D8CE] text-xs font-semibold text-[#525252] hover:text-[#BA1A1A] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
