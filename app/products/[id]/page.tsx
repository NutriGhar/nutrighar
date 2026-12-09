'use client';

import { useState, useEffect, use } from 'react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Product } from '@/types/product';
import ProductCard from '@/components/ProductCard';
import ProductWhatsAppInquiryModal from '@/components/ProductWhatsAppInquiryModal';
import { useLiveCatalog } from '@/hooks/useLiveCatalog';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  const router = useRouter();
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { products: liveProducts, isLoaded: isCatalogLoaded } = useLiveCatalog();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [showAddedMessage, setShowAddedMessage] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProduct() {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/products/${productId}?t=${Date.now()}`, { cache: 'no-store' });
        const data = await res.json();

        if (data.success && data.data) {
          const p = data.data;
          const normalized: Product = {
            ...p,
            category: p.categorySlug || p.category,
            reviews: p.reviewCount || p.reviews || 0,
            featured: p.isFeatured !== undefined ? p.isFeatured : p.featured,
          };
          setProduct(normalized);
          setActiveImage(normalized.image);

          const relRes = await fetch(
            `/api/products?category=${p.categorySlug || p.category}&active=true&t=${Date.now()}`,
            { cache: 'no-store' }
          );
          const relData = await relRes.json();
          if (relData.success && relData.data) {
            setRelatedProducts(
              relData.data.filter((item: any) => item.id !== p.id && item.slug !== p.slug).slice(0, 4)
            );
          }
        } else {
          setError('Product not found or has been discontinued.');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load product');
      } finally {
        setIsLoading(false);
      }
    }
    loadProduct();
  }, [productId]);

  useEffect(() => {
    if (!isCatalogLoaded) return;

    const updatedProduct = liveProducts.find(
      (item) => item.id === productId || item.slug === productId
    );
    if (!updatedProduct) {
      setProduct(null);
      setError('Product not found or has been discontinued.');
      return;
    }

    setError(null);
    setProduct(updatedProduct);
    setRelatedProducts(
      liveProducts
        .filter((item) => item.id !== updatedProduct.id && item.categorySlug === updatedProduct.categorySlug)
        .slice(0, 4)
    );
  }, [isCatalogLoaded, liveProducts, productId]);

  useEffect(() => {
    if (product?.image) setActiveImage(product.image);
  }, [product?.image]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] bg-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-4 border-[#4A661B] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest text-[#525252] font-semibold">
            Loading Product Details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[60vh] bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-[20px] bg-[#F2F6EC] border border-[#D4D8CE] text-center space-y-4">
          <h1 className="text-xl font-semibold text-[#111111]">Product Not Found</h1>
          <p className="text-sm text-[#525252]">{error || 'This product is unavailable.'}</p>
          <Link
            href="/products"
            className="inline-block px-6 py-2.5 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
          >
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  const galleryImages = Array.from(new Set([product.image, ...(product.images || [])].filter(Boolean)));
  const isOutOfStock = product.stockQuantity !== undefined && product.stockQuantity <= 0;
  const wishlisted = isInWishlist(product.id);
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;
  const nutritionInfo = (product as any).nutritionInfo as Record<string, string> | null | undefined;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product, quantity);
    setShowAddedMessage(true);
    setTimeout(() => setShowAddedMessage(false), 1800);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addItem(product, quantity);
    router.push('/checkout');
  };

  return (
    <div className="bg-white text-[#111111] pb-20 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#525252] flex items-center gap-2 mb-6">
          <Link href="/" className="hover:text-[#4A661B]">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#4A661B]">Shop</Link>
          <span>/</span>
          <span className="text-[#111111] font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-square rounded-[20px] bg-[#F2F6EC] border border-[#D4D8CE] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {discountPercent && (
                <span className="absolute top-4 left-4 bg-[#B45309] text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {discountPercent}% Off
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${
                  wishlisted
                    ? 'bg-[#4A661B] text-white border-[#4A661B]'
                    : 'bg-white/95 text-[#525252] border-[#D4D8CE]'
                }`}
              >
                <svg className="w-5 h-5" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
              </button>
            </div>

            {galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {galleryImages.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 rounded-[12px] overflow-hidden border-2 shrink-0 cursor-pointer ${
                      activeImage === img ? 'border-[#4A661B]' : 'border-[#D4D8CE]'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#F2F6EC] text-[#4A661B] text-xs font-semibold uppercase tracking-wider">
                  {product.categorySlug || product.category || 'Homemade Pantry'}
                </span>
                {product.weight && (
                  <span className="px-3 py-1 rounded-full bg-[#F7F8F5] border border-[#D4D8CE] text-xs font-semibold text-[#111111]">
                    Pack: {product.weight}
                  </span>
                )}
                <span className="px-3 py-1 rounded-full bg-[#F7F8F5] border border-[#D4D8CE] text-xs font-semibold text-[#111111]">
                  ★ {product.rating || 4.8} ({product.reviewCount || product.reviews || 0} reviews)
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-semibold text-[#111111] tracking-tight">
                {product.name}
              </h1>
              <p className="text-sm sm:text-base text-[#525252] leading-relaxed">{product.description}</p>
            </div>

            {/* Price & Stock */}
            <div className="p-4 rounded-[16px] bg-[#F7F8F5] border border-[#D4D8CE] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-baseline gap-2.5 tabular-nums">
                <span className="text-3xl font-semibold text-[#111111]">₹{product.price}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-base text-[#737373] line-through">₹{product.originalPrice}</span>
                )}
                <span className="text-xs text-[#525252]">Inclusive of all taxes</span>
              </div>
              {isOutOfStock ? (
                <span className="px-3 py-1 rounded-full bg-[#FFDAD6] text-[#BA1A1A] text-xs font-semibold">
                  Out of Stock
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-[#E9F2DA] text-[#1B3B2B] text-xs font-semibold">
                  In Stock ({product.stockQuantity ?? 50} available)
                </span>
              )}
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-[#111111]">Quantity</span>
                <div className="inline-flex items-center rounded-full border border-[#D4D8CE] bg-[#F7F8F5]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-lg font-semibold text-[#111111] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-10 h-10 flex items-center justify-center text-lg font-semibold text-[#111111] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="py-3.5 px-6 rounded-[12px] bg-[#4A661B] hover:bg-[#3B5215] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isOutOfStock ? 'Out of Stock' : showAddedMessage ? '✓ Added to Cart' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="py-3.5 px-6 rounded-[12px] bg-[#1B3B2B] hover:bg-[#111111] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  Buy Now
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsInquiryOpen(true)}
                className="w-full py-2.5 px-4 rounded-[12px] bg-[#F2F6EC] border border-[#D4D8CE] hover:border-[#4A661B] text-[#1B3B2B] text-xs font-semibold cursor-pointer"
              >
                Ask a Kitchen Question on WhatsApp
              </button>
            </div>

            {/* Ingredients */}
            {product.ingredients && product.ingredients.length > 0 && (
              <div className="p-5 rounded-[16px] bg-[#F7F8F5] border border-[#D4D8CE] space-y-2.5">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#111111]">
                  Pure Ingredients
                </h2>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="px-3 py-1 rounded-full bg-white border border-[#D4D8CE] text-xs font-medium text-[#111111]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Benefits */}
            {product.benefits && product.benefits.length > 0 && (
              <div className="p-5 rounded-[16px] bg-[#F2F6EC] border border-[#D4D8CE] space-y-2.5">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#1B3B2B]">
                  Key Benefits
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs sm:text-sm text-[#111111]">
                      <span className="text-[#4A661B] font-bold">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Optional Nutritional Info (only if present in DB) */}
            {nutritionInfo && Object.keys(nutritionInfo).length > 0 && (
              <div className="p-5 rounded-[16px] bg-white border border-[#D4D8CE] space-y-2.5">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#111111]">
                  Nutritional Information
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {Object.entries(nutritionInfo).map(([k, v]) => (
                    <div key={k} className="p-2.5 rounded-[8px] bg-[#F7F8F5] border border-[#EBEBEB]">
                      <p className="text-[#525252]">{k}</p>
                      <p className="font-semibold text-[#111111] tabular-nums">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#EBEBEB]">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#111111] mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Add-to-Cart Bar */}
      <div className="lg:hidden fixed bottom-16 left-0 right-0 z-30 bg-white border-t border-[#D4D8CE] px-4 py-2.5 flex items-center justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-[#111111] tabular-nums">₹{product.price * quantity}</p>
          <p className="text-[11px] text-[#525252]">{product.weight || '500g'} × {quantity}</p>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1 max-w-[220px] py-2.5 px-4 rounded-[12px] bg-[#4A661B] text-white text-sm font-semibold"
        >
          {isOutOfStock ? 'Out of Stock' : showAddedMessage ? '✓ Added' : 'Add to Cart'}
        </button>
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
