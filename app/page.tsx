'use client';

import { useState, type SyntheticEvent } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { Product } from '@/types/product';
import { useLiveCatalog } from '@/hooks/useLiveCatalog';
import { useContent } from '@/context/ContentContext';
import { DEFAULT_TESTIMONIALS } from '@/types/content';

const STITCH_HERO_IMAGE =
  '/images/dry-fruit-ladoos-banner.jpg';

const STITCH_CATEGORIES = [
  {
    slug: 'mithai',
    filterKey: 'mithai',
    title: 'Dry Fruit Laddus',
    subtitle: 'Dates & Ghee',
    image: '/images/dry-fruit-ladoo-product.jpg',
  },
  {
    slug: 'peanut-butter',
    filterKey: 'peanut-butter',
    title: 'Nut Butters',
    subtitle: 'Stone-Ground',
    image: '/images/peanut-butter-showcase.jpg',
  },
  {
    slug: 'protein-nutrition',
    filterKey: 'protein-nutrition',
    title: 'Traditional Foods',
    subtitle: 'Heirloom Recipes',
    image: '/images/clean-protein-pouch-banner.jpg',
  },
  {
    slug: 'healthy-snacks',
    filterKey: 'healthy-snacks',
    title: 'Homemade Spices',
    subtitle: 'Sun-Dried & Milled',
    image: '/images/nutrighar-infographic.png',
  },
  {
    slug: 'healthy-snacks',
    filterKey: 'healthy-snacks',
    title: 'Healthy Snacks',
    subtitle: 'Roasted Seeds & Bites',
    image: '/images/dry-fruit-ladoos-banner.jpg',
  },
  {
    slug: 'protein-nutrition',
    filterKey: 'protein-nutrition',
    title: 'Seasonal Specials',
    subtitle: 'Limited Batches',
    image: '/images/clean-protein-pouch-banner.jpg',
  },
];

const STORY_IMG_1 =
  '/images/clean-protein-pouch-banner.jpg';
const STORY_IMG_2 =
  '/images/peanut-butter-banner.jpg';
const INGREDIENTS_IMG =
  '/images/dry-fruit-ladoos-banner.jpg';

const SOCIAL_GALLERY = [
  { src: STITCH_HERO_IMAGE, alt: 'Nutrighar kitchen spread' },
  { src: STORY_IMG_1, alt: 'Roasting dry fruits in brass kadhai' },
  { src: STITCH_CATEGORIES[0].image, alt: 'Freshly rolled dry fruit laddus' },
  { src: STITCH_CATEGORIES[1].image, alt: 'Creamy homemade peanut butter' },
  { src: STITCH_CATEGORIES[4].image, alt: 'Roasted makhana and seed mix' },
  { src: INGREDIENTS_IMG, alt: 'Whole natural ingredients' },
];

function getProductImageFallback(product: Product): string {
  const category = (product.categorySlug || product.category || '').toLowerCase();
  if (category.includes('peanut') || category.includes('butter')) {
    return '/images/peanut-butter-product.jpg';
  }
  if (category.includes('protein') || category.includes('nutrition')) {
    return '/images/clean-protein-pouch-product.jpg';
  }
  return '/images/dry-fruit-ladoo-product.jpg';
}

function handleProductImageError(
  event: SyntheticEvent<HTMLImageElement>,
  fallback: string
): void {
  const image = event.currentTarget;
  if (image.getAttribute('src') !== fallback) {
    image.src = fallback;
  }
}

export default function HomePage() {
  const { addItem } = useCart();
  const { products, categories, isLoaded: isCatalogLoaded } = useLiveCatalog();
  const { content } = useContent();
  const testimonials = content?.testimonials || DEFAULT_TESTIMONIALS;
  const homeCategories = isCatalogLoaded
    ? categories.map((category) => {
        const fallback = STITCH_CATEGORIES.find((item) => item.slug === category.slug);
        return {
          slug: category.slug || category.id,
          filterKey: category.slug || category.id,
          title: category.name,
          subtitle: category.description || fallback?.subtitle || '',
          image: category.image || fallback?.image || STITCH_HERO_IMAGE,
        };
      })
    : STITCH_CATEGORIES;
  const mobileCategories = homeCategories.filter(
    (category, index, list) =>
      list.findIndex((item) => item.filterKey === category.filterKey) === index
  );
  const heroImage = content?.hero?.heroImage || STITCH_HERO_IMAGE;
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);

  const displayedProducts = (() => {
    if (activeCategory === 'all') return products.slice(0, 4);
    const matches = products.filter(
      (p) => (p.categorySlug || p.category || '').toLowerCase() === activeCategory.toLowerCase()
    );
    return (matches.length > 0 ? matches : products).slice(0, 4);
  })();

  const handleCategoryClick = (slug: string) => {
    setActiveCategory(slug);
    const targetId = window.matchMedia('(max-width: 767px)').matches
      ? 'mobile-bestsellers'
      : 'bestsellers';
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddToCart = (product: Product) => {
    addItem(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 900);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setNewsletterMsg('Subscribed ✓');
        setNewsletterEmail('');
        setTimeout(() => setNewsletterMsg(null), 2500);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="md:hidden">
        <section className="bg-light-surface-container-low px-md py-lg flex flex-col gap-md">
          <div className="overflow-hidden rounded-xl aspect-video shadow-sm">
            <img
              src={heroImage}
              alt="Nutrighar homemade pantry spread"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-sm">
            <span className="w-fit px-3 py-0.5 rounded-full bg-light-surface-container font-label text-label-sm text-light-secondary">
              {content?.hero?.eyebrow || 'Homemade • No Refined Sugar'}
            </span>
            <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
              {content?.hero?.headline || 'Good Food. Made at Home.'}{' '}
              <span className="text-light-primary">{content?.hero?.headlineItalic || 'Made with Love.'}</span>
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              {content?.hero?.supportingText ||
                'Wholesome dry fruit laddus, stone-ground nut butters, and traditional recipes prepared in small batches.'}
            </p>
            <a
              href="#mobile-bestsellers"
              className="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg text-center hover:bg-light-primary-container transition-colors duration-150"
            >
              {content?.hero?.primaryButtonText || 'Shop Bestsellers'}
            </a>
          </div>
        </section>

        <section className="px-md pt-lg flex flex-col gap-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Shop by Category</h2>
          <div className="flex items-center gap-xs overflow-x-auto pb-xs no-scrollbar" aria-label="Shop by category">
            {[{ title: 'All', filterKey: 'all' }, ...mobileCategories].map((category) => (
              <button
                key={category.filterKey}
                type="button"
                onClick={() => handleCategoryClick(category.filterKey)}
                aria-pressed={activeCategory === category.filterKey}
                className={`shrink-0 px-md py-1.5 rounded-full border font-label text-label-sm whitespace-nowrap transition-colors duration-150 ${
                  activeCategory === category.filterKey
                    ? 'bg-light-secondary border-light-secondary text-light-on-secondary'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                }`}
              >
                {category.title}
              </button>
            ))}
          </div>
        </section>

        <section id="mobile-bestsellers" className="px-md pt-lg flex flex-col gap-md">
          <div className="flex items-center justify-between gap-sm">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Bestsellers</h2>
            <Link href="/products" className="shrink-0 font-label text-label-sm text-light-primary">
              View All »
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-sm items-stretch">
            {displayedProducts.map((product) => (
              <article
                key={product.id}
                className="min-w-0 h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-sm flex flex-col justify-between gap-sm"
              >
                <Link href={`/products/${product.id}`} className="flex min-w-0 flex-col gap-xs">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full aspect-square object-cover rounded-lg"
                    onError={(event) => handleProductImageError(event, getProductImageFallback(product))}
                  />
                  <h3 className="font-title text-title-md text-light-on-surface line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-label-sm text-light-on-surface-variant tabular-nums">
                    {product.weight || '500g'}
                  </p>
                </Link>
                <div className="flex items-center justify-between gap-xs pt-xs">
                  <span className="font-label text-label-lg text-light-secondary tabular-nums">
                    ₹{product.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    aria-label={`${addedId === product.id ? 'Added' : 'Add'} ${product.name} to cart`}
                    className="shrink-0 px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-150"
                  >
                    {addedId === product.id ? 'Added ✓' : 'Add'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="px-md pt-lg pb-lg">
          <div className="rounded-xl bg-light-surface-container p-md flex items-center gap-md">
            <img
              src={content?.brandStory?.storyImage || STORY_IMG_1}
              alt="Home kitchen preparation"
              className="w-20 h-20 rounded-lg object-cover shrink-0"
            />
            <div className="flex flex-col gap-xs">
              <h2 className="font-title text-title-md text-light-secondary">
                {content?.brandStory?.heading || 'From Arpita’s Kitchen'}
              </h2>
              <p className="text-body-md text-light-on-surface-variant">
                {content?.brandStory?.paragraph1 || 'Slow-roasted in small batches without preservatives.'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* C. Hero Section */}
      <section className="relative hidden bg-light-surface-container-low overflow-hidden md:block">
        <div className="max-w-7xl mx-auto px-xl py-2xl lg:py-3xl grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
          <div className="lg:col-span-5 flex flex-col gap-lg z-10">
            <span className="inline-flex items-center gap-xs w-fit px-3.5 py-1 rounded-full bg-light-surface-container font-label text-label-sm text-light-secondary">
              <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">spa</span>
              {content?.hero?.eyebrow || 'Small-Batch Home Kitchen • Honest Ingredients'}
            </span>

            <h1 className="font-display text-display-lg text-light-on-surface text-balance">
              {content?.hero?.headline || 'Good Food. Made at Home.'}{' '}
              <span className="text-light-primary">{content?.hero?.headlineItalic || 'Made with Love.'}</span>
            </h1>

            <p className="text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              {content?.hero?.supportingText ||
                'Discover wholesome homemade goodness, prepared in small batches using carefully selected ingredients.'}
            </p>

            <div className="flex flex-wrap items-center gap-md pt-xs">
              <a
                href="#bestsellers"
                className="inline-flex items-center justify-center gap-sm px-xl py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 shadow-sm"
              >
                <span>{content?.hero?.primaryButtonText || 'Shop Bestsellers'}</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
              </a>
              <a
                href="#our-story"
                className="inline-flex items-center justify-center gap-sm px-lg py-3.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-secondary font-label text-label-lg hover:bg-light-surface-container transition-colors duration-150"
              >
                <span>Explore Our Kitchen</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl bg-light-surface-container-lowest shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                alt="Nutrighar homemade dry fruit laddus, stone-ground peanut butter, chyawanprash, and turmeric in a sunlit kitchen"
                className="w-full h-80 lg:h-[460px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* D. Shop by Category */}
      <section id="categories" className="hidden max-w-7xl w-full mx-auto px-xl pt-3xl pb-xl md:block">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-sm mb-xl">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Curated Pantry</span>
            <h2 className="font-headline text-headline-lg text-light-on-surface mt-xs">Shop by Category</h2>
          </div>
          <Link href="/products" className="inline-flex items-center gap-xs font-label text-label-sm text-light-primary hover:underline">
            <span>View All Categories</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-lg">
          {homeCategories.map((cat) => (
            <button
              key={cat.title}
              type="button"
              onClick={() => handleCategoryClick(cat.filterKey)}
              className="category-card group text-left cursor-pointer"
            >
              <div className="overflow-hidden rounded-xl aspect-square bg-light-surface-container-low mb-sm shadow-sm group-hover:shadow-md transition-shadow duration-150">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              <h3 className="font-title text-label-lg text-light-on-surface group-hover:text-light-primary transition-colors duration-150">
                {cat.title}
              </h3>
              <p className="text-label-sm text-light-on-surface-variant mt-xs line-clamp-2">{cat.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* E. Bestselling Products */}
      <section id="bestsellers" className="hidden max-w-7xl w-full mx-auto px-xl py-2xl md:block">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-sm mb-xl">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Kitchen Favorites</span>
            <h2 className="font-headline text-headline-lg text-light-on-surface mt-xs">Bestselling Products</h2>
            <p className="text-body-md text-light-on-surface-variant mt-xs">
              Prepared fresh in small batches with whole, honest ingredients.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className="w-fit px-md py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-secondary hover:bg-light-surface-container transition-colors duration-150 cursor-pointer"
          >
            Show All Products
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg items-stretch">
          {displayedProducts.map((product) => {
            const discountPct =
              product.originalPrice && product.originalPrice > product.price
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : null;
            return (
              <article
                key={product.id}
                className="product-card group h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-150 flex flex-col"
              >
                <Link href={`/products/${product.id}`} className="relative overflow-hidden block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-200"
                    onError={(event) => handleProductImageError(event, getProductImageFallback(product))}
                  />
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full font-label text-label-sm ${
                      product.isBestSeller || product.featured
                        ? 'bg-light-secondary text-light-on-secondary'
                        : 'bg-light-surface-container text-light-secondary'
                    }`}
                  >
                    {product.isBestSeller || product.featured ? 'Bestseller' : 'Fresh Batch'}
                  </span>
                </Link>
                <div className="p-lg flex-1 flex flex-col justify-between gap-md">
                  <div>
                    <div className="flex items-center justify-between text-label-sm text-light-on-surface-variant mb-xs">
                      <span>{product.weight || '500g Box'}</span>
                      <span className="text-light-on-surface-variant">★ {product.rating || '4.8'}</span>
                    </div>
                    <Link href={`/products/${product.id}`}>
                      <h3 className="font-title text-title-md text-light-on-surface hover:text-light-primary">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-body-md text-light-on-surface-variant mt-xs line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-sm border-t border-light-outline-variant/60">
                    <div className="flex items-baseline gap-xs">
                      <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                        ₹{product.price}
                      </span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <>
                          <span className="text-label-sm text-light-on-surface-variant line-through tabular-nums">
                            ₹{product.originalPrice}
                          </span>
                          {discountPct && (
                            <span className="text-label-sm text-light-tertiary font-semibold">{discountPct}% OFF</span>
                          )}
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="px-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                    >
                      {addedId === product.id ? 'Added ✓' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* F. Why Choose Nutrighar? */}
      <section id="why-nutrighar" className="bg-light-surface-container-low border-y border-light-outline-variant py-2xl px-xl">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-xl">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-primary">
              Our Kitchen Standards
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface mt-xs">Why Choose Nutrighar?</h2>
            <p className="text-body-md text-light-on-surface-variant mt-xs">
              Simple, honest home-kitchen practices you can trust every day.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-md">
            {[
              { icon: 'favorite', title: 'Homemade with Care', desc: 'Prepared in a clean home kitchen using traditional methods.' },
              { icon: 'spa', title: 'Selected Ingredients', desc: 'Whole nuts, dates, spices, and ghee handpicked for quality.' },
              { icon: 'skillet', title: 'Small-Batch Prep', desc: 'Cooked and packed in small batches rather than bulk factory runs.' },
              { icon: 'visibility', title: 'Honest Labels', desc: 'Every jar lists exactly what goes inside—no hidden fillers.' },
              { icon: 'verified', title: 'Freshness & Quality', desc: 'Sealed cleanly right after preparation to lock in natural aroma.' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-md flex flex-col gap-xs"
              >
                <span className="material-symbols-outlined text-[24px] text-light-primary" aria-hidden="true">
                  {item.icon}
                </span>
                <h3 className="font-title text-label-lg text-light-on-surface">{item.title}</h3>
                <p className="text-body-md text-light-on-surface-variant text-balance">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* G. Our Kitchen Story */}
      <section id="our-story" className="max-w-7xl w-full mx-auto px-xl py-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
          <div className="lg:col-span-6 grid grid-cols-12 gap-md items-end">
            <div className="col-span-8 overflow-hidden rounded-xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={STORY_IMG_1}
                alt="Roasting almonds and cashews in a brass kadhai inside the Nutrighar home kitchen"
                className="w-full h-80 lg:h-96 object-cover"
              />
            </div>
            <div className="col-span-4 overflow-hidden rounded-xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={STORY_IMG_2}
                alt="Homemade pantry jars prepared in small batches"
                className="w-full h-60 lg:h-72 object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-md">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
              Our Kitchen Story
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              {content?.brandStory?.heading || 'From Our Home Kitchen to Your Home.'}{' '}
              {content?.brandStory?.headingItalic}
            </h2>
            <p className="text-body-lg text-light-on-surface-variant text-pretty">
              {content?.brandStory?.paragraph1 ||
                'Nutrighar began at our family stove—roasting dry fruits slowly in a brass kadhai, stone-grinding peanuts, and sun-drying whole spices the way Indian mothers have done for generations.'}
            </p>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              {content?.brandStory?.paragraph2 ||
                'Every jar and box is still prepared personally in small weekly batches with clean utensils, measured home recipes, and whole ingredients you can recognize by name.'}
            </p>
            <div className="pt-xs grid grid-cols-1 sm:grid-cols-2 gap-sm">
              <div className="px-md py-sm rounded-xl bg-light-surface-container">
                <p className="font-title text-label-lg text-light-secondary">Made by Our Family Kitchen</p>
                <p className="text-label-sm text-light-on-surface-variant mt-xs">Founder Note • Personal Small-Batch Care</p>
              </div>
              <div className="px-md py-sm rounded-xl bg-light-surface-container">
                <p className="font-title text-label-lg text-light-secondary">Homemade • Wholesome • Hygienic</p>
                <p className="text-label-sm text-light-on-surface-variant mt-xs">Packed fresh after every batch cools</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. Explore Our Ingredients & Kitchen Transparency */}
      <section id="ingredients" className="bg-light-surface-container py-3xl px-xl">
        <div className="max-w-7xl mx-auto flex flex-col gap-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
            <div className="lg:col-span-5 flex flex-col gap-md">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                Honest Ingredient Transparency
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface">Explore Our Ingredients</h2>
              <p className="text-body-md text-light-on-surface-variant">
                What you see on the kitchen counter is what goes into your jar—whole nuts, natural sweeteners, spices, and pure ghee.
              </p>
              <div className="overflow-hidden rounded-xl bg-light-surface-container-lowest shadow-md mt-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={INGREDIENTS_IMG}
                  alt="Whole almonds, cashews, dates, peanuts, turmeric roots, and pure ghee"
                  className="w-full h-56 object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-md">
              {[
                { name: 'Almonds', desc: 'Slow-roasted whole almonds for crunch and natural protein.' },
                { name: 'Cashews', desc: 'Whole creamy cashews toasted lightly in small batches.' },
                { name: 'Dates', desc: 'Soft deseeded dates used as a natural binder and sweetener.' },
                { name: 'Peanuts', desc: 'Selected roasted peanuts stone-ground into nut butter.' },
                { name: 'Whole Spices', desc: 'Sun-dried turmeric roots, cardamom, and traditional spices.' },
                { name: 'Pure Ghee', desc: 'Traditional ghee used in laddus and heirloom recipes.' },
              ].map((ing) => (
                <div key={ing.name} className="rounded-xl bg-light-surface-container-lowest p-md shadow-sm">
                  <h3 className="font-title text-title-md text-light-on-surface">{ing.name}</h3>
                  <p className="text-body-md text-light-on-surface-variant mt-xs">{ing.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-md pt-md border-t border-light-outline-variant/60">
            <div className="rounded-xl bg-light-surface-container-lowest p-lg flex items-start gap-md shadow-sm">
              <span className="material-symbols-outlined text-[24px] text-light-primary shrink-0 mt-0.5" aria-hidden="true">
                skillet
              </span>
              <div>
                <h3 className="font-title text-title-md text-light-on-surface">Preparation Details</h3>
                <p className="text-body-md text-light-on-surface-variant mt-xs">
                  Dry-roasted slowly in small batches and packed cleanly once cooled—exact batch dates are printed on each label.
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-light-surface-container-lowest p-lg flex items-start gap-md shadow-sm">
              <span className="material-symbols-outlined text-[24px] text-light-primary shrink-0 mt-0.5" aria-hidden="true">
                inventory_2
              </span>
              <div>
                <h3 className="font-title text-title-md text-light-on-surface">Storage Information</h3>
                <p className="text-body-md text-light-on-surface-variant mt-xs">
                  Store in an airtight container in a cool, dry place away from direct sunlight. Always use a clean, dry spoon.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* I. Customer Reviews */}
      <section id="reviews" className="max-w-7xl w-full mx-auto px-xl py-3xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-sm mb-xl">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
              {testimonials.eyebrow}
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface mt-xs">
              {testimonials.heading}
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-xs">
              Experiences from homes enjoying Nutri Ghar’s small-batch products.
            </p>
          </div>
          <span className="font-label text-label-sm text-light-on-surface-variant">Shared by our community</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {testimonials.items.slice(0, 3).map((review) => (
            <div key={review.id} className="rounded-xl bg-light-surface-container-low p-lg flex flex-col justify-between gap-md">
              <div>
                <span className="text-label-sm text-light-on-surface-variant">
                  {'★'.repeat(Math.max(0, Math.min(5, review.rating)))} • {review.product}
                </span>
                <p className="text-body-md text-light-on-surface-variant mt-sm italic">“{review.review}”</p>
              </div>
              <div className="pt-sm border-t border-light-outline-variant/60 flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface">{review.name}</span>
                <span className="text-label-sm text-light-on-surface-variant">{review.location}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* J. Instagram / Social Media Gallery */}
      <section id="social" className="max-w-7xl w-full mx-auto px-xl pb-3xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-sm mb-xl">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
              From Our Kitchen Feed
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface mt-xs">Follow @nutrighar2917</h2>
          </div>
          <a
            href="https://instagram.com/nutrighar2917"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-xs font-label text-label-sm text-light-primary hover:underline"
          >
            <span>View Instagram</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-md">
          {SOCIAL_GALLERY.map((item) => (
            <div key={item.alt} className="overflow-hidden rounded-xl aspect-square shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt={item.alt} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* K. Newsletter */}
      <section className="bg-light-surface-container py-2xl px-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {content?.newsletter?.heading || 'Subscribe to Kitchen Updates'}
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-xs">
              {content?.newsletter?.description ||
                'Get notified when fresh small batches and seasonal specials are ready.'}
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="w-full md:w-auto flex flex-col sm:flex-row gap-sm">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for updates"
              className="w-full sm:w-72 px-md py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
            <button
              type="submit"
              className="px-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
            >
              {newsletterMsg || 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
