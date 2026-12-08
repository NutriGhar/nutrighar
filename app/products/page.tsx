'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { PRODUCTS as INITIAL_PRODUCTS, CATEGORIES as INITIAL_CATEGORIES } from '@/data/products';
import ProductGrid from '@/components/ProductGrid';
import { Product } from '@/types/product';

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug?: string; icon?: string; description?: string }>>(INITIAL_CATEGORIES);
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [sortBy, setSortBy] = useState('featured');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setSearchQuery(searchParam);
  }, [searchParam]);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const [prodRes, catRes] = await Promise.all([
          fetch(`/api/products?active=true&t=${Date.now()}`, { cache: 'no-store' }),
          fetch(`/api/categories?t=${Date.now()}`, { cache: 'no-store' }),
        ]);
        const [prodData, catData] = await Promise.all([prodRes.json(), catRes.json()]);

        if (prodData.success && prodData.data?.length > 0) {
          setProducts(
            prodData.data.map((p: any) => ({
              ...p,
              category: p.categorySlug || p.category,
              reviews: p.reviewCount || p.reviews || 0,
              featured: p.isFeatured !== undefined ? p.isFeatured : p.featured,
            }))
          );
        }
        if (catData.success && catData.data?.length > 0) {
          setCategories(catData.data);
        }
      } catch (err) {
        console.error('Error fetching live products:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    const selCat = categoryParam.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const catSlug = (product.categorySlug || product.category || '').toLowerCase().trim();
      const catId = (product.categoryId || '').toLowerCase().trim();
      const matchesCategory =
        !selCat ||
        selCat === 'all' ||
        catSlug === selCat ||
        catId === selCat ||
        catId === `cat-${selCat}`;

      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        catSlug.includes(q) ||
        (product.ingredients || []).some((ing) => ing.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return [...filtered].sort((a, b) => Number(Boolean(b.featured || b.isBestSeller)) - Number(Boolean(a.featured || a.isBestSeller)));
  }, [products, categoryParam, searchQuery, sortBy]);

  const setCategory = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) params.set('category', slug);
    else params.delete('category');
    router.push(`/products${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSortBy('featured');
    router.push('/products');
  };

  const activeCategoryObj = categories.find((c) => (c.slug || c.id) === categoryParam || c.id === categoryParam);

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Page Header */}
      <div className="bg-[#F2F6EC] border-b border-[#D4D8CE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A661B] block mb-1">
            HOMEMADE PANTRY
          </span>
          <h1 className="text-2xl sm:text-4xl font-semibold text-[#111111]">
            {activeCategoryObj ? activeCategoryObj.name : 'Shop All Products'}
          </h1>
          <p className="text-sm text-[#525252] mt-1 max-w-2xl">
            {activeCategoryObj?.description ||
              'Small-batch Indian homemade sweets, stone-ground nut butters, clean protein mixes, and roasted snacks.'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Search + Sort Bar */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <svg
              className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search laddus, peanut butter, almonds, ingredients..."
              className="w-full pl-10 pr-4 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm focus:outline-none focus:border-[#4A661B]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="px-4 py-2.5 rounded-[12px] bg-[#F7F8F5] border border-[#D4D8CE] text-sm font-medium text-[#111111] focus:outline-none focus:border-[#4A661B]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6 border-b border-[#EBEBEB]">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer border ${
              !categoryParam
                ? 'bg-[#4A661B] text-white border-[#4A661B]'
                : 'bg-[#F2F6EC] text-[#1B3B2B] border-[#D4D8CE] hover:border-[#4A661B]'
            }`}
          >
            All Products
          </button>
          {categories.map((cat) => {
            const catSlug = cat.slug || cat.id;
            const isActive = categoryParam === catSlug || categoryParam === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(catSlug)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer border ${
                  isActive
                    ? 'bg-[#4A661B] text-white border-[#4A661B]'
                    : 'bg-[#F2F6EC] text-[#1B3B2B] border-[#D4D8CE] hover:border-[#4A661B]'
                }`}
              >
                {cat.icon ? `${cat.icon} ` : ''}
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Product Grid (Full Width, No Filter Sidebar) */}
        <div>
          <div className="flex items-center justify-between mb-4 text-xs text-[#525252]">
            <span>
              Showing <strong className="text-[#111111] tabular-nums">{filteredProducts.length}</strong> products
            </span>
            {isLoading && <span className="text-[#4A661B] font-medium">Refreshing catalog...</span>}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-12 rounded-[20px] bg-[#F2F6EC] border border-[#D4D8CE] text-center space-y-3">
              <p className="text-lg font-semibold text-[#111111]">No matching products found</p>
              <p className="text-sm text-[#525252]">Try clearing your search or selecting a different category.</p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold cursor-pointer"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <ProductGrid products={filteredProducts} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-white">
          <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
