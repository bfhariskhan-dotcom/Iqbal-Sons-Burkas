import React, { useState, useMemo, useEffect } from 'react';
import { Product } from '../types';
import { ShoppingBag, Eye, Search, ArrowUpDown, ChevronDown } from 'lucide-react';
import { trackAddToCart } from '../services/pixel';
import { trackGaEcommerce } from '../utils/seo';

interface ShopGridProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  searchQuery: string;
  isLoading?: boolean;
  isHomePage?: boolean;
}

const CATEGORIES = ['All', 'Printed Abaya', 'Fancy Abaya'];

// Restrict public storefront strictly to Burkas and Abayas
function isBurkaOrAbaya(p: Product): boolean {
  const name = (p.name || '').toLowerCase();
  const cat = (p.category || '').toLowerCase();

  const unsupported = ['hijab', 'scarf', 'scarves', 'stole', 'naqab'];
  if (unsupported.some((u) => cat === u || cat === `${u}s` || cat === `pure ${u}`)) {
    return false;
  }

  if (
    (name.startsWith('hijab ') || name.startsWith('scarf ') || name.startsWith('stole ') || name.startsWith('naqab ')) &&
    !name.includes('abaya') &&
    !name.includes('burka')
  ) {
    return false;
  }

  return true;
}

export const ShopGrid: React.FC<ShopGridProps> = ({
  products,
  onSelectProduct,
  onAddToCart,
  searchQuery,
  isLoading = false,
  isHomePage = false
}) => {
  const initialPageSize = isHomePage ? 8 : 16;
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high'>('featured');
  const [visibleCount, setVisibleCount] = useState<number>(initialPageSize);

  const categoriesList = CATEGORIES;

  useEffect(() => {
    setVisibleCount(initialPageSize);
  }, [activeCategory, searchQuery, sortBy, initialPageSize]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => !p.hidden && isBurkaOrAbaya(p));

    if (activeCategory !== 'All') {
      list = list.filter(
        (p) =>
          p.category.toLowerCase() === activeCategory.toLowerCase() ||
          p.category.toLowerCase().includes(activeCategory.toLowerCase().replace(' abaya', ''))
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.desc.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.fabric && p.fabric.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price-low') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else {
      list = [...list].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    }

    return list;
  }, [products, activeCategory, searchQuery, sortBy]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const hasMore = filteredProducts.length > displayedProducts.length;
  const remainingCount = filteredProducts.length - displayedProducts.length;

  return (
    <section aria-label="Abaya Collections and Catalogue" className="max-w-7xl mx-auto px-1.5 sm:px-4 py-4 sm:py-7">
      {/* Category Tabs & Controls */}
      <div className="bg-gradient-to-r from-[#FFFFFF] via-[#FCF9F2] to-[#FFFFFF] border border-[#E4D7BA] rounded-xl sm:rounded-2xl p-2.5 sm:p-4 mb-4 sm:mb-7 shadow-2xs">
        <div className="flex flex-col md:flex-row items-center justify-between gap-2.5 sm:gap-4">
          {/* Category Tabs (3 Main Tabs on Homepage, All Categories on Shop All) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full md:w-auto pb-1 md:pb-0">
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-[11px] font-medium uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 shadow-xs font-semibold'
                    : 'bg-[#FAFAFA] text-[#777777] border border-[#E4D7BA] hover:text-[#111111] hover:border-[#C59B41] hover:bg-[#FAF6EC]'
                }`}
              >
                {cat === 'All' ? 'All Collections' : cat}
              </button>
            ))}
          </div>

          {/* Sort selector */}
          <div className="flex items-center justify-between w-full md:w-auto gap-3 text-xs">
            <span className="text-[10px] uppercase tracking-widest text-[#777777] tabular-nums">
              Showing {displayedProducts.length} of {filteredProducts.length} Designs
            </span>

            <div className="flex items-center gap-1.5 bg-[#FAFAFA] border border-[#E4D7BA] rounded-lg px-2.5 py-1.5 text-xs text-[#111111]">
              <ArrowUpDown className="w-3 h-3 text-[#C59B41]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort Abayas"
                className="bg-transparent text-xs focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Abaya Cards */}
      {isLoading && products.length === 0 ? (
        <div className="py-8">
          <div className="flex flex-col items-center justify-center mb-8">
            <div className="w-8 h-8 border-2 border-[#C59B41] border-t-transparent rounded-full animate-spin mb-2"></div>
            <p className="text-xs uppercase tracking-widest text-[#8C681B] font-bold">
              Loading Iqbal Sons Live Abaya Collection...
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-[#E4D7BA] overflow-hidden p-3 animate-pulse shadow-2xs">
                <div className="aspect-[3/4] bg-[#F4F1EA] rounded-xl mb-3"></div>
                <div className="h-4 bg-[#F4F1EA] rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-[#F4F1EA] rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white border border-[#E4D7BA] rounded-2xl p-8">
          <Search className="w-8 h-8 text-[#C59B41] mx-auto mb-3" />
          <h3 className="font-serif text-lg font-bold text-[#111111] uppercase tracking-wider">
            No Designs Matched Your Filter
          </h3>
          <p className="text-xs text-[#777777] mt-1 max-w-sm mx-auto">
            Try selecting another style or explore our "All Collections" tab.
          </p>
          <button
            onClick={() => setActiveCategory('All')}
            className="mt-4 px-6 py-2 bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 text-xs uppercase tracking-widest rounded-full font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-6">
            {displayedProducts.map((product) => (
              <article
                key={product.id}
                itemScope
                itemType="https://schema.org/Product"
                onClick={() => onSelectProduct(product)}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#E4D7BA] overflow-hidden group cursor-pointer hover:shadow-md hover:border-[#C59B41]/80 transition-colors flex flex-col justify-between"
              >
                {/* Card Image Wrapper - Larger full uncropped image on soft champagne spotlight gradient */}
                <div className="relative aspect-[3/4] bg-[radial-gradient(circle_at_50%_35%,#FFFDF8_0%,#F5EDE0_62%,#EADCC1_100%)] overflow-hidden border-b border-[#E4D7BA] flex items-center justify-center">
                  <img
                    itemProp="image"
                    src={product.thumbnail || product.images[0]}
                    alt={`${product.name} - ${product.category} in ${product.fabric || 'Korean Nida'} | Iqbal Sons Burkas`}
                    title={product.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />

                  {/* Price Tag */}
                  <div
                    itemProp="offers"
                    itemScope
                    itemType="https://schema.org/Offer"
                    className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 bg-gradient-to-r from-[#FFFDF8] to-[#F7EEDB] text-[#111111] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold border border-[#C59B41]/55 shadow-2xs z-10 tabular-nums"
                  >
                    <meta itemProp="priceCurrency" content="PKR" />
                    <meta itemProp="price" content={String(product.price)} />
                    <link itemProp="availability" href="https://schema.org/InStock" />
                    Rs {product.price.toLocaleString()}
                  </div>

                  {/* Quick overlay CTA on desktop */}
                  <div className="hidden md:flex absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 items-center justify-center gap-2 z-10">
                    <span className="bg-gradient-to-r from-[#FFFFFF] to-[#FBF5E6] text-[#111111] border border-[#E4D7BA] px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-md flex items-center gap-1.5">
                      <Eye className="w-3 h-3 text-[#8C681B]" /> View Details
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-2 sm:p-3.5 text-center flex-1 flex flex-col justify-between bg-gradient-to-b from-white to-[#FCF9F3]">
                  <div>
                    <span className="inline-block text-[9px] sm:text-[10px] font-semibold text-[#8C681B] uppercase tracking-wider mb-1">
                      {product.category}
                    </span>

                    <h3
                      itemProp="name"
                      className="text-[12px] sm:text-[13px] font-bold text-[#111111] uppercase tracking-wide line-clamp-1 group-hover:text-[#9B7421] transition-colors"
                    >
                      {product.name}
                    </h3>

                    {product.fabric && (
                      <p className="text-[9px] text-[#777777] mt-0.5 line-clamp-1 italic">
                        {product.fabric}
                      </p>
                    )}
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-[#EFE7D6] flex items-center justify-between text-left">
                    <div>
                      <span className="text-[11px] font-bold text-[#9B7421] block tabular-nums">
                        Rs {product.price.toLocaleString()}
                      </span>
                      {product.oldPrice && (
                        <span className="text-[9px] text-[#999999] line-through block tabular-nums">
                          Rs {product.oldPrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        trackAddToCart(product, 1);
                        trackGaEcommerce('add_to_cart', {
                          value: product.price,
                          items: [{ item_id: product.id, item_name: product.name, price: product.price, quantity: 1 }]
                        });
                        onAddToCart(product);
                      }}
                      aria-label={`Add ${product.name} to cart`}
                      className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FAF6EC] to-[#F2E6CD] border border-[#E4D7BA] flex items-center justify-center text-[#111111] hover:from-[#161310] hover:to-[#272017] hover:text-[#E5C97B] hover:border-[#C59B41] transition-all cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center mt-8">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 8)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#161310] via-[#2A2217] to-[#161310] text-[#E5C97B] border border-[#C59B41]/40 hover:from-[#E6CA7A] hover:via-[#C59B41] hover:to-[#9E7622] hover:text-[#111111] hover:border-[#C59B41] px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-sm cursor-pointer"
              >
                <span>Load More Abayas ({Math.min(8, remainingCount)} More)</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
