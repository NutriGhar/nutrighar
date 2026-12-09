'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CATEGORIES, PRODUCTS } from '@/data/products';
import type { Category } from '@/types/content';
import type { Product } from '@/types/product';

interface CatalogSnapshot {
  products: Product[];
  categories: Category[];
  isLoaded: boolean;
}

const initialCategories: Category[] = CATEGORIES.map((category) => ({
  ...category,
  slug: category.id,
  isActive: true,
  createdAt: '',
  updatedAt: '',
}));

let snapshot: CatalogSnapshot = {
  products: PRODUCTS,
  categories: initialCategories,
  isLoaded: false,
};
const subscribers = new Set<(value: CatalogSnapshot) => void>();
let refreshTimer: ReturnType<typeof setInterval> | null = null;
let refreshRequest: Promise<void> | null = null;
let isListening = false;

function publish(nextSnapshot: CatalogSnapshot) {
  snapshot = nextSnapshot;
  subscribers.forEach((subscriber) => subscriber(snapshot));
}

async function refreshCatalog() {
  if (refreshRequest) return refreshRequest;

  refreshRequest = (async () => {
    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        fetch('/api/products?active=true', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
      ]);

      if (!productsResponse.ok || !categoriesResponse.ok) {
        throw new Error('The live product catalog could not be refreshed.');
      }

      const [productsResult, categoriesResult] = await Promise.all([
        productsResponse.json(),
        categoriesResponse.json(),
      ]);

      if (!productsResult.success || !Array.isArray(productsResult.data)) {
        throw new Error(productsResult.error || 'The live products response was invalid.');
      }
      if (!categoriesResult.success || !Array.isArray(categoriesResult.data)) {
        throw new Error(categoriesResult.error || 'The live categories response was invalid.');
      }

      publish({
        products: productsResult.data.map((product: Product) => ({
          ...product,
          category: product.categorySlug || product.category,
          reviews: product.reviewCount || product.reviews || 0,
          featured: product.isFeatured !== undefined ? product.isFeatured : product.featured,
        })),
        categories: categoriesResult.data,
        isLoaded: true,
      });
    } catch (error) {
      console.error('Failed to refresh storefront catalog:', error);
    } finally {
      refreshRequest = null;
    }
  })();

  return refreshRequest;
}

function handleVisibilityChange() {
  if (document.visibilityState === 'visible') void refreshCatalog();
}

function handleStorageUpdate(event: StorageEvent) {
  if (event.key === 'nutrighar_catalog_updated') handleVisibilityChange();
}

function startCatalogUpdates() {
  if (isListening) return;

  isListening = true;
  void refreshCatalog();
  refreshTimer = setInterval(() => {
    if (document.visibilityState === 'visible') void refreshCatalog();
  }, 15_000);
  window.addEventListener('focus', handleVisibilityChange);
  window.addEventListener('nutrighar_catalog_updated', handleVisibilityChange);
  window.addEventListener('storage', handleStorageUpdate);
  document.addEventListener('visibilitychange', handleVisibilityChange);
}

function stopCatalogUpdates() {
  if (!isListening || subscribers.size > 0) return;

  isListening = false;
  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = null;
  window.removeEventListener('focus', handleVisibilityChange);
  window.removeEventListener('nutrighar_catalog_updated', handleVisibilityChange);
  window.removeEventListener('storage', handleStorageUpdate);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
}

export function useLiveCatalog(enabled = true) {
  const pathname = usePathname();
  const [catalog, setCatalog] = useState(snapshot);

  useEffect(() => {
    if (!enabled || pathname?.startsWith('/admin')) return;

    subscribers.add(setCatalog);
    setCatalog(snapshot);
    startCatalogUpdates();

    return () => {
      subscribers.delete(setCatalog);
      stopCatalogUpdates();
    };
  }, [enabled, pathname]);

  return catalog;
}
