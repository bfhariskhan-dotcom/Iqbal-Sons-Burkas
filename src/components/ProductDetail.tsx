import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { trackViewContent, trackAddToCart } from '../services/pixel';
import { trackGaEcommerce } from '../utils/seo';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ShoppingBag,
  Zap,
  Share2,
  Check,
  Truck,
  ShieldCheck,
  Layers,
  ArrowLeft,
  CheckCircle2,
  Ruler
} from 'lucide-react';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, selectedImage: string, qty: number) => void;
  onBuyNow: (product: Product, selectedImage: string, qty: number) => void;
  onOpenLightbox: (imageUrl: string) => void;
  allProducts: Product[];
  onSelectProduct: (product: Product) => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  onBack,
  onAddToCart,
  onBuyNow,
  onOpenLightbox,
  allProducts,
  onSelectProduct
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Reset image selection when product changes & trigger Meta Pixel + GA4 ViewContent
  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product) {
      trackViewContent(product);
      trackGaEcommerce('view_item', {
        value: product.price,
        items: [{ item_id: product.id, item_name: product.name, item_category: product.category, price: product.price }]
      });
    }
  }, [product]);

  const currentImage = product.images[selectedImageIndex] || product.thumbnail;
  const fabricDisplay = product.fabric || 'Original Korean Nida (Breathable & Opaque)';

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.images.length <= 1) return;
    setSelectedImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.images.length <= 1) return;
    setSelectedImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const handleShare = () => {
    const url = `${window.location.origin}/product/${product.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Related products
  const related = allProducts
    .filter((p) => !p.hidden && p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  const discountAmount = product.oldPrice ? product.oldPrice - product.price : 0;

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen pb-24 md:pb-20">
      {/* Top SEO Breadcrumb & Back */}
      <div className="max-w-6xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C59B41] transition-colors cursor-pointer bg-white px-3.5 py-1.5 rounded-full border border-[#E4D7BA] shadow-2xs shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collection
          </button>

          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#777777] truncate">
            <button type="button" onClick={onBack} className="hover:text-[#111111] cursor-pointer">
              Shop
            </button>
            <span aria-hidden="true">/</span>
            <button type="button" onClick={onBack} className="hover:text-[#111111] cursor-pointer">
              {product.category}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#111111] font-medium truncate">{product.name}</span>
          </nav>
        </div>

        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 text-xs text-[#777777] hover:text-[#111111] transition-colors bg-white px-3 py-1.5 rounded-full border border-[#E4D7BA] cursor-pointer shrink-0"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-[10px] text-emerald-600 font-semibold uppercase">Link Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-[#C59B41]" />
              <span className="text-[10px] uppercase font-medium">Share</span>
            </>
          )}
        </button>
      </div>

      {/* Main Product Container with Semantic Schema Microdata */}
      <article
        itemScope
        itemType="https://schema.org/Product"
        className="max-w-6xl mx-auto px-3 md:px-4"
      >
        <meta itemProp="sku" content={product.id} />
        <meta itemProp="category" content={product.category} />
        <div itemProp="brand" itemScope itemType="https://schema.org/Brand">
          <meta itemProp="name" content="Iqbal Sons Burkas" />
        </div>

        <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl p-4 md:p-10 shadow-sm flex flex-col md:flex-row gap-6 md:gap-10 lg:gap-12">
          
          {/* LEFT: Full Uncropped Image Gallery on Soft Studio Gradient */}
          <div className="w-full md:w-[48%] flex-none">
            <div className="relative w-full h-[390px] sm:h-[480px] md:h-[540px] rounded-xl md:rounded-2xl overflow-hidden border border-[#E4D7BA] bg-[radial-gradient(circle_at_50%_35%,#FFFDF8_0%,#F5EDE0_62%,#EADCC1_100%)] flex items-center justify-center p-1 sm:p-2 group select-none shadow-2xs">
              <img
                itemProp="image"
                src={currentImage}
                alt={`${product.name} - ${product.category} in ${fabricDisplay} | Iqbal Sons Burkas (Photo ${selectedImageIndex + 1})`}
                title={`${product.name} - Iqbal Sons Burkas`}
                onClick={() => onOpenLightbox(currentImage)}
                decoding="async"
                className="max-w-full max-h-full w-auto h-auto object-contain cursor-zoom-in transition-transform duration-300"
              />

              {/* Slider Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    aria-label="Previous Image"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 md:w-9 md:h-9 rounded-full bg-white/95 border border-[#E4D7BA] text-[#111111] flex items-center justify-center shadow-md hover:bg-gradient-to-r hover:from-[#E6CA7A] hover:to-[#C59B41] hover:text-[#111111] transition-all cursor-pointer z-10"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    aria-label="Next Image"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 md:w-9 md:h-9 rounded-full bg-white/95 border border-[#E4D7BA] text-[#111111] flex items-center justify-center shadow-md hover:bg-gradient-to-r hover:from-[#E6CA7A] hover:to-[#C59B41] hover:text-[#111111] transition-all cursor-pointer z-10"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Zoom Trigger Button */}
              <button
                onClick={() => onOpenLightbox(currentImage)}
                className="absolute bottom-2.5 right-2.5 bg-white/95 w-8 h-8 md:w-9 md:h-9 rounded-full border border-[#E4D7BA] flex items-center justify-center text-[#111111] shadow-md hover:bg-gradient-to-r hover:from-[#E6CA7A] hover:to-[#C59B41] hover:text-[#111111] transition-all cursor-pointer"
                title="Zoom image in full screen"
              >
                <ZoomIn className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </button>

              {/* Advance Pay Tag */}
              <div className="absolute top-2.5 left-2.5 bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 text-[8px] md:text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-md">
                Rs. 100 OFF on Advance Pay
              </div>
            </div>

            {/* Thumbnail Selection Row (Uncropped on White) */}
            {product.images.length > 1 && (
              <div className="mt-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] uppercase tracking-wider mb-2 font-medium px-1">
                  <span className="font-semibold text-[#111111]">
                    Selected Print: Photo {selectedImageIndex + 1} of {product.images.length}
                  </span>
                  <span className="text-[#8C681B] flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3 h-3 text-[#C59B41] flex-none" /> Tap photo to choose design
                  </span>
                </div>
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-16 h-20 md:w-18 md:h-22 rounded-xl overflow-hidden flex-none border-2 bg-gradient-to-b from-[#FAF7F0] to-[#EAE1D0] flex items-center justify-center transition-all cursor-pointer ${
                        selectedImageIndex === idx
                          ? 'border-[#111111] ring-2 ring-[#C59B41] opacity-100 shadow-md'
                          : 'border-[#E4D7BA] opacity-65 hover:opacity-100 hover:border-[#C59B41]'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} variant ${idx + 1}`}
                        title={`${product.name} - Photo ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                      {selectedImageIndex === idx && (
                        <span className="absolute bottom-1 right-1 bg-[#111111] text-[#C59B41] text-[8px] font-bold px-1.5 py-0.2 rounded-full">
                          Active
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Product Details & Purchase Form */}
          <div className="w-full md:w-[52%] flex flex-col justify-between">
            <div>
              {/* Category Label */}
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C681B] inline-block mb-1.5">
                {product.category}
              </span>

              {/* H1 Title */}
              <h1
                itemProp="name"
                className="font-serif text-xl md:text-3xl lg:text-4xl font-bold text-[#111111] leading-tight mb-2 text-balance"
              >
                {product.name}
              </h1>

              {/* Price Row with Offer Schema */}
              <div
                itemProp="offers"
                itemScope
                itemType="https://schema.org/Offer"
                className="flex items-center gap-3 mb-4 md:mb-5"
              >
                <meta itemProp="priceCurrency" content="PKR" />
                <meta itemProp="price" content={String(product.price)} />
                <link itemProp="availability" href="https://schema.org/InStock" />
                <link itemProp="itemCondition" href="https://schema.org/NewCondition" />

                <span className="font-serif text-2xl md:text-3xl font-bold text-[#9B7421] tabular-nums">
                  Rs {product.price.toLocaleString()}
                </span>
                {product.oldPrice && (
                  <span className="text-sm md:text-base text-[#999999] line-through tabular-nums">
                    Rs {product.oldPrice.toLocaleString()}
                  </span>
                )}
                {discountAmount > 0 && (
                  <span className="bg-gradient-to-r from-[#F9F1DC] to-[#EFE0BA] border border-[#C59B41]/35 text-[#8C681B] text-[9px] md:text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider tabular-nums">
                    Save Rs {discountAmount.toLocaleString()}
                  </span>
                )}
              </div>

              {/* Selected Print Confirmation */}
              <div className="bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] border border-[#E4D7BA] rounded-xl p-2.5 mb-4 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-12 rounded-lg bg-[radial-gradient(circle_at_50%_35%,#FFFDF8_0%,#F2E8D5_100%)] border border-[#C59B41]/45 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={currentImage}
                      alt={`Selected design for ${product.name}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-[#777777] uppercase tracking-wider block">Selected Print for Order</span>
                    <b className="text-[11px] text-[#111111] uppercase">This exact photo design will be added to your order</b>
                  </div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-[#9B7421] flex-none" />
              </div>

              {/* Fabric Specs */}
              <div className="bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl p-3 mb-5 flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-[#C59B41] mt-0.5 flex-none" />
                <div className="text-xs">
                  <b className="text-[#111111] uppercase tracking-wider text-[10px] block">Fabric &amp; Material</b>
                  <span itemProp="material" className="text-[#666666] leading-relaxed">
                    {fabricDisplay}
                  </span>
                </div>
              </div>

              {/* Quantity selector */}
              <div className="mb-6 flex items-center gap-3">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  Quantity:
                </label>
                <div className="flex items-center border border-[#E4D7BA] rounded-full bg-[#FAFAFA] p-0.5 md:p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-full bg-white text-[#111111] font-bold text-xs flex items-center justify-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-9 text-center text-xs font-bold text-[#111111] tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-7 h-7 rounded-full bg-white text-[#111111] font-bold text-xs flex items-center justify-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 md:gap-3 mb-6 md:mb-8">
                <button
                  type="button"
                  onClick={() => {
                    trackAddToCart(product, quantity);
                    trackGaEcommerce('add_to_cart', {
                      value: product.price * quantity,
                      items: [{ item_id: product.id, item_name: product.name, price: product.price, quantity }]
                    });
                    onAddToCart(product, currentImage, quantity);
                  }}
                  className="flex-1 bg-gradient-to-r from-[#FFFFFF] to-[#FAF4E6] border border-[#C59B41]/60 text-[#111111] hover:from-[#161310] hover:to-[#272017] hover:text-[#E5C97B] hover:border-[#C59B41] py-3.5 px-3 md:px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </button>

                <button
                  type="button"
                  onClick={() => {
                    trackAddToCart(product, quantity);
                    onBuyNow(product, currentImage, quantity);
                  }}
                  className="flex-1 bg-gradient-to-r from-[#E6CA7A] via-[#C59B41] to-[#9E7622] border border-[#9E7622] text-[#111111] hover:from-[#161310] hover:via-[#2A2217] hover:to-[#111111] hover:text-[#E5C97B] hover:border-[#C59B41] py-3.5 px-3 md:px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-4 h-4 fill-current" /> Buy Now
                </button>
              </div>

              {/* Description Box */}
              <div className="border-t border-[#E4D7BA] pt-4 md:pt-5">
                <h2 className="text-[11px] md:text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Product Description &amp; Details
                </h2>
                <p
                  itemProp="description"
                  className="text-[11px] md:text-xs text-[#666666] leading-relaxed whitespace-pre-line font-light"
                >
                  {product.desc}
                </p>
              </div>

              {/* Per-Product Sizing, Quality & Nationwide Delivery Specs (SEO Rich Structured Text) */}
              <div className="mt-4 bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl p-3.5 space-y-2 text-[11px] text-[#555555]">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-[#C59B41]" /> Sizing, Craftsmanship &amp; Delivery Details
                </h3>
                <ul className="space-y-1 text-[11px] leading-relaxed">
                  <li>
                    <b className="text-[#111111]">100% Real Photoshoot (No AI Images):</b> Every photo is captured from our real studio stock — the exact abaya design you order is what gets delivered.
                  </li>
                  <li>
                    <b className="text-[#111111]">Available Lengths:</b> 50", 52", 54", 56", and 58" (custom sizing available in order notes) with hassle-free size exchange.
                  </li>
                  <li>
                    <b className="text-[#111111]">Nationwide Shipping:</b> 100% Free Delivery across 250+ cities in Pakistan (Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan) in 2–4 working days.
                  </li>
                  <li>
                    <b className="text-[#111111]">Payment Options:</b> Cash on Delivery (COD) nationwide, or Rs. 100 instant discount via JazzCash, Easypaisa &amp; Askari Bank Transfer.
                  </li>
                </ul>
              </div>

              {/* 100% Free Nationwide Delivery & Guarantee Callout */}
              <div className="mt-4 bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] border border-[#C59B41]/60 rounded-xl p-3 text-[10px] md:text-xs text-[#111111] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#8C681B] uppercase tracking-wider text-[11px] md:text-xs">
                  <Truck className="w-4 h-4 text-[#C59B41] flex-none" />
                  <span>FREE DELIVERY ALL OVER PAKISTAN</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] text-[#555555] pt-1.5 border-t border-[#E4D7BA]">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 flex-none" />
                    <span>Rs. 0 Shipping Charges Nationwide</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#C59B41] flex-none" />
                    <span>Cash on Delivery (COD) Available</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Abayas (Uncropped on Soft Studio Gradient) */}
        {related.length > 0 && (
          <div className="mt-10 md:mt-12">
            <h3 className="font-serif text-xl md:text-2xl font-bold text-[#111111] text-center uppercase tracking-wider mb-5 md:mb-6">
              You May Also Love
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
              {related.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => onSelectProduct(rel)}
                  className="bg-gradient-to-b from-white to-[#FCF9F3] rounded-2xl border border-[#E4D7BA] p-2.5 md:p-3 overflow-hidden cursor-pointer hover:border-[#C59B41] transition-colors group"
                >
                  <div className="aspect-[3/4] rounded-xl overflow-hidden mb-2 bg-[radial-gradient(circle_at_50%_35%,#FFFDF8_0%,#F5EDE0_62%,#EADCC1_100%)] flex items-center justify-center border border-[#E4D7BA]">
                    <img
                      src={rel.thumbnail || rel.images[0]}
                      alt={`${rel.name} - ${rel.category} | Iqbal Sons Burkas`}
                      title={rel.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform"
                    />
                  </div>
                  <h4 className="text-[11px] md:text-xs font-bold text-[#111111] uppercase tracking-wide truncate">
                    {rel.name}
                  </h4>
                  <p className="text-[11px] md:text-xs font-bold text-[#9B7421] mt-0.5 tabular-nums">
                    Rs {rel.price.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
};
