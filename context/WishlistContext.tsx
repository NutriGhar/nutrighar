'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Product } from '@/types/product';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

interface WishlistContextType {
  wishlistIds: string[];
  wishlistProducts: Product[];
  isLoading: boolean;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useCustomerAuth();
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (isAuthenticated) {
      try {
        setIsLoading(true);
        const res = await fetch('/api/wishlist');
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          const prods = data.data.map((item: any) => item.product).filter(Boolean);
          setWishlistProducts(prods);
          setWishlistIds(prods.map((p: Product) => p.id));
          return;
        }
      } catch {
        // fallback below
      } finally {
        setIsLoading(false);
      }
    }

    try {
      const saved = localStorage.getItem('nutrighar_wishlist');
      if (saved) {
        const parsed: Product[] = JSON.parse(saved);
        setWishlistProducts(parsed);
        setWishlistIds(parsed.map((p) => p.id));
      } else {
        setWishlistProducts([]);
        setWishlistIds([]);
      }
    } catch {
      setWishlistProducts([]);
      setWishlistIds([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isInWishlist = (productId: string) => wishlistIds.includes(productId);

  const toggleWishlist = async (product: Product) => {
    const exists = isInWishlist(product.id);
    if (exists) {
      await removeFromWishlist(product.id);
      return;
    }

    // Optimistic update
    const nextProducts = [product, ...wishlistProducts.filter((p) => p.id !== product.id)];
    setWishlistProducts(nextProducts);
    setWishlistIds(nextProducts.map((p) => p.id));

    if (isAuthenticated) {
      try {
        await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: product.id }),
        });
      } catch (e) {
        console.error('Wishlist sync error:', e);
      }
    } else {
      localStorage.setItem('nutrighar_wishlist', JSON.stringify(nextProducts));
    }
  };

  const removeFromWishlist = async (productId: string) => {
    const nextProducts = wishlistProducts.filter((p) => p.id !== productId);
    setWishlistProducts(nextProducts);
    setWishlistIds(nextProducts.map((p) => p.id));

    if (isAuthenticated) {
      try {
        await fetch(`/api/wishlist?productId=${encodeURIComponent(productId)}`, {
          method: 'DELETE',
        });
      } catch (e) {
        console.error('Wishlist delete error:', e);
      }
    } else {
      localStorage.setItem('nutrighar_wishlist', JSON.stringify(nextProducts));
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistProducts,
        isLoading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
