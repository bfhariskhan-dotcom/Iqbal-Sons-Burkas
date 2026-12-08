import React, { useState, useEffect, useRef } from 'react';
import {
  Truck,
  Award,
  Shield,
  RefreshCw,
  ShoppingBag,
  Heart,
  ChevronLeft,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { STORE_WHATSAPP } from '../services/firebase';
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from './BrandIcons';

import desktopBanner1 from '../assets/images/banner_desktop_luxury_nida_1796563149802.jpg';
import desktopBanner2 from '../assets/images/banner_desktop_printed_abaya_1796563150036.jpg';
import desktopBanner3 from '../assets/images/banner_desktop_bridal_kaftan_1796563151528.jpg';

import mobileBanner1 from '../assets/images/banner_mobile_luxury_nida_1796563153058.jpg';
import mobileBanner2 from '../assets/images/banner_mobile_printed_abaya_1796563151301.jpg';
import mobileBanner3 from '../assets/images/banner_mobile_bridal_kaftan_1796563154009.jpg';

interface HeroProps {
  onNavigate: (tab: string) => void;
}

interface BannerSlide {
  id: number;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  desktopImage: string;
  mobileImage: string;
  imageAlt: string;
}

const HERO_SLIDES: BannerSlide[] = [
  {
    id: 0,
    kicker: 'Signature Atelier • Since 2012',
    title: 'Timeless Korean Nida Burkas & Abayas',
    subtitle:
      'Handcrafted matte Korean Nida silhouettes with delicate champagne-gold embroidery and 100% free delivery across Pakistan.',
    ctaLabel: 'Shop Signature Collection',
    desktopImage: desktopBanner1,
    mobileImage: mobileBanner1,
    imageAlt: 'Iqbal Sons Burkas luxury matte black Korean Nida abaya with champagne gold cuff embroidery'
  },
  {
    id: 1,
    kicker: 'Seasonal Couture',
    title: 'Breathable Printed Silk-Crepe Abayas',
    subtitle:
      'Fluid botanical prints and tailored everyday cuts engineered for effortless elegance in every Pakistani climate.',
    ctaLabel: 'Explore Printed Abayas',
    desktopImage: desktopBanner2,
    mobileImage: mobileBanner2,
    imageAlt: 'Printed silk-crepe abaya in warm sand and ivory botanical tones by Iqbal Sons Burkas'
  },
  {
    id: 2,
    kicker: 'Festive & Bridal Edit',
    title: 'Embellished Farasha & Party Burkas',
    subtitle:
      'Artisanal zari and crystal stonework tailored in Karachi for weddings, Eid gatherings, and cherished occasions.',
    ctaLabel: 'View Festive Edit',
    desktopImage: desktopBanner3,
    mobileImage: mobileBanner3,
    imageAlt: 'Embellished charcoal-espresso farasha kaftan abaya with antique gold embroidery'
  }
];

export const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const quickLinksRef = useRef<HTMLDivElement | null>(null);

  const scrollQuickLinksRight = () => {
    if (quickLinksRef.current) {
      quickLinksRef.current.scrollBy({ left: 220, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const goToPrev = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goToNext = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goToNext();
      else goToPrev();
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  return (
    <section aria-label="Iqbal Sons Burkas Featured Collections" className="w-full">
      {/* 3-Slide Responsive Hero Banner Carousel */}
      <div
        className="relative w-full overflow-hidden bg-[#141210] border-b border-[#E4D7BA] select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative w-full h-[450px] sm:h-[500px] md:h-[460px] lg:h-[540px]">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlide;
            const HeadingTag = idx === 0 ? 'h1' : 'h2';

            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                {/* Dedicated Desktop Widescreen Image (16:9) */}
                <img
                  src={slide.desktopImage}
                  alt={slide.imageAlt}
                  title={slide.title}
                  referrerPolicy="no-referrer"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className="hidden md:block w-full h-full object-cover object-center"
                />

                {/* Dedicated Mobile Portrait Image (3:4) */}
                <img
                  src={slide.mobileImage}
                  alt={slide.imageAlt}
                  title={slide.title}
                  referrerPolicy="no-referrer"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className="block md:hidden w-full h-full object-cover object-top"
                />

                {/* Measured Contrast Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/92 via-[#111111]/45 to-transparent md:bg-gradient-to-r md:from-[#111111]/88 md:via-[#111111]/50 md:to-transparent" />

                {/* Editorial Banner Content */}
                <div className="absolute inset-0 max-w-7xl mx-auto px-5 sm:px-8 md:px-12 flex flex-col justify-end md:justify-center pb-16 md:pb-0">
                  <div className="max-w-lg text-left">
                    <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.22em] text-[#EBD083] block mb-2">
                      {slide.kicker}
                    </span>

                    <HeadingTag className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.12] tracking-tight text-balance mb-3">
                      {slide.title}
                    </HeadingTag>

                    <p className="text-xs sm:text-sm text-[#EAE6DC] leading-relaxed font-light max-w-md mb-5">
                      {slide.subtitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate('shop')}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#E6CA7A] via-[#C59B41] to-[#A67D24] hover:from-[#F0D68A] hover:to-[#B88D30] text-[#111111] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer shadow-lg whitespace-nowrap"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate('guide')}
                        className="inline-flex items-center bg-white/12 hover:bg-white/22 text-white border border-white/30 px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors duration-200 cursor-pointer whitespace-nowrap"
                      >
                        Fabric &amp; Sizing
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom-Left Slide Indicators */}
        <div className="absolute bottom-5 left-5 sm:left-8 md:left-12 z-20 flex items-center gap-2">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Go to banner slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                idx === activeSlide
                  ? 'w-7 bg-gradient-to-r from-[#E6CA7A] to-[#C59B41]'
                  : 'w-2 bg-white/45 hover:bg-white/80'
              }`}
            />
          ))}
        </div>

        {/* Bottom-Right Previous / Next Controls */}
        <div className="absolute bottom-4 right-4 sm:bottom-5 sm:right-8 md:right-12 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous banner slide"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#111111]/75 hover:bg-[#C59B41] text-white hover:text-[#111111] border border-white/25 flex items-center justify-center transition-colors duration-200 cursor-pointer shadow-md"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={goToNext}
            aria-label="Next banner slide"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#111111]/75 hover:bg-[#C59B41] text-white hover:text-[#111111] border border-white/25 flex items-center justify-center transition-colors duration-200 cursor-pointer shadow-md"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Feature Highlights Banner */}
      <div className="bg-gradient-to-b from-[#FAF6EC] to-[#FAFAFA] border-b border-[#E4D7BA] py-4 px-3 md:px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
          <div className="bg-white border border-[#E4D7BA] p-3 rounded-xl text-center flex flex-col items-center justify-center">
            <Truck className="w-4 h-4 text-[#C59B41] mb-1.5" />
            <b className="text-[10px] text-[#111111] uppercase tracking-wider block">100% Free Delivery</b>
            <span className="text-[9px] text-[#777777]">All Over Pakistan • Rs. 0 Shipping</span>
          </div>

          <div className="bg-white border border-[#E4D7BA] p-3 rounded-xl text-center flex flex-col items-center justify-center">
            <Award className="w-4 h-4 text-[#C59B41] mb-1.5" />
            <b className="text-[10px] text-[#111111] uppercase tracking-wider block">100% Premium Fabrics</b>
            <span className="text-[9px] text-[#777777]">Original Korean Nida &amp; Saudi Crepe</span>
          </div>

          <div className="bg-white border border-[#E4D7BA] p-3 rounded-xl text-center flex flex-col items-center justify-center">
            <Shield className="w-4 h-4 text-[#C59B41] mb-1.5" />
            <b className="text-[10px] text-[#111111] uppercase tracking-wider block">Boutique Quality Stitch</b>
            <span className="text-[9px] text-[#777777]">Neat stone work &amp; custom fits</span>
          </div>

          <div className="bg-white border border-[#E4D7BA] p-3 rounded-xl text-center flex flex-col items-center justify-center">
            <RefreshCw className="w-4 h-4 text-[#C59B41] mb-1.5" />
            <b className="text-[10px] text-[#111111] uppercase tracking-wider block">Easy Size Exchange</b>
            <span className="text-[9px] text-[#777777]">Hassle-free size replacement</span>
          </div>
        </div>
      </div>

      {/* Quick Action Boxes */}
      <div className="max-w-5xl mx-auto px-2.5 sm:px-4 py-3.5 md:py-5">
        <div
          ref={quickLinksRef}
          className="flex overflow-x-auto no-scrollbar gap-2 pb-1 sm:grid sm:grid-cols-5 sm:gap-3 sm:pb-0 scroll-smooth"
        >
          <button
            onClick={() => onNavigate('shop')}
            className="flex-none w-[108px] sm:w-auto bg-white border border-[#E4D7BA] p-2.5 sm:p-3.5 rounded-2xl text-center flex flex-col items-center justify-center gap-1.5 hover:border-[#C59B41] transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FAF8F2] border border-[#E4D7BA] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#C59B41]" />
            </div>
            <span className="text-[10px] font-semibold text-[#111111] uppercase tracking-wider whitespace-nowrap">Shop Now</span>
          </button>

          <button
            onClick={() => onNavigate('reviews')}
            className="flex-none w-[108px] sm:w-auto bg-white border border-[#E4D7BA] p-2.5 sm:p-3.5 rounded-2xl text-center flex flex-col items-center justify-center gap-1.5 hover:border-[#C59B41] transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FAF8F2] border border-[#E4D7BA] flex items-center justify-center">
              <Heart className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#C59B41]" />
            </div>
            <span className="text-[10px] font-semibold text-[#111111] uppercase tracking-wider whitespace-nowrap">Reviews</span>
          </button>

          <a
            href="https://www.instagram.com/iqbal_sons_burkas"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-none w-[108px] sm:w-auto bg-white border border-[#E4D7BA] p-2.5 sm:p-3.5 rounded-2xl text-center flex flex-col items-center justify-center gap-1.5 hover:border-[#C59B41] transition-colors"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FAF8F2] border border-[#E4D7BA] flex items-center justify-center">
              <InstagramIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#C59B41]" />
            </div>
            <span className="text-[10px] font-semibold text-[#111111] uppercase tracking-wider whitespace-nowrap">Instagram</span>
          </a>

          <a
            href="https://www.facebook.com/iqbal.sons.burkas"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-none w-[108px] sm:w-auto bg-white border border-[#E4D7BA] p-2.5 sm:p-3.5 rounded-2xl text-center flex flex-col items-center justify-center gap-1.5 hover:border-[#C59B41] transition-colors"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FAF8F2] border border-[#E4D7BA] flex items-center justify-center">
              <FacebookIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#C59B41]" />
            </div>
            <span className="text-[10px] font-semibold text-[#111111] uppercase tracking-wider whitespace-nowrap">Facebook</span>
          </a>

          <a
            href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent('Assalam o Alaikum! I would like to order or inquire about abayas.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-none w-[108px] sm:w-auto bg-white border border-[#E4D7BA] p-2.5 sm:p-3.5 rounded-2xl text-center flex flex-col items-center justify-center gap-1.5 hover:border-[#C59B41] transition-colors"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FAF8F2] border border-[#E4D7BA] flex items-center justify-center">
              <WhatsAppIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#25D366]" />
            </div>
            <span className="text-[10px] font-semibold text-[#111111] uppercase tracking-wider whitespace-nowrap">WhatsApp</span>
          </a>
        </div>

        {/* Mobile Swipe Cue + Right Arrow */}
        <div className="sm:hidden flex items-center justify-between mt-1.5 px-1">
          <span className="text-[9px] text-[#777777] uppercase tracking-wider font-medium">
            Quick Links &amp; Socials
          </span>
          <button
            type="button"
            onClick={scrollQuickLinksRight}
            aria-label="Swipe right for Facebook and WhatsApp"
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8C681B] hover:text-[#111111] cursor-pointer"
          >
            <span>Swipe for Facebook &amp; WhatsApp</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
