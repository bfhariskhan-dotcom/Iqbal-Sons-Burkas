import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Home,
  Store,
  ShoppingBag,
  Heart,
  Menu,
  X,
  BookOpen,
  MapPin,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { STORE_WHATSAPP } from '../services/firebase';
import { WhatsAppIcon } from './BrandIcons';

interface MobileHeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  currentTab?: string;
  onNavigate?: (tab: string) => void;
  cartCount?: number;
  onOpenCart?: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  title = 'Iqbal Sons Burkas',
  subtitle,
  showBack = false,
  onBack,
  currentTab = 'home',
  onNavigate,
  cartCount = 0,
  onOpenCart
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close drawer whenever route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [currentTab, title]);

  const handleDrawerNav = (tab: string) => {
    setMenuOpen(false);
    if (onNavigate) onNavigate(tab);
  };

  const isBrandTitle = title === 'Iqbal Sons Burkas';

  return (
    <>
      <header className="md:hidden bg-white border-b border-[#E4D7BA] px-3 py-2.5 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
        {/* Left: Back Button or Brand Logo */}
        <div className="flex items-center shrink-0">
          {showBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go Back"
              className="w-10 h-10 rounded-full bg-[#FAFAFA] border border-[#E4D7BA] flex items-center justify-center text-[#111111] hover:bg-[#C59B41] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('home')}
              aria-label="Iqbal Sons Burkas Home"
              className="shrink-0 cursor-pointer p-0.5 rounded-full bg-gradient-to-tr from-[#9E7622] via-[#E5C97B] to-[#C59B41]"
            >
              <img
                src="https://i.ibb.co/SXc9Z0cD/Whats-App-Image-2026-02-18-at-3-42-18-PM.jpg"
                alt="Iqbal Sons Burkas Logo"
                title="Iqbal Sons Burkas"
                className="w-9 h-9 rounded-full object-cover bg-white"
              />
            </button>
          )}
        </div>

        {/* Center: Larger Brand Wordmark or Page Title */}
        <div className="text-center flex-1 px-2 min-w-0">
          <span
            onClick={() => onNavigate && onNavigate('home')}
            className={`font-serif font-bold text-[#111111] tracking-wide uppercase truncate block cursor-pointer ${
              isBrandTitle ? 'text-[19px] leading-tight' : 'text-[16px] leading-tight'
            }`}
          >
            {title}
          </span>
          {subtitle && (
            <p className="text-[9px] text-[#777777] uppercase tracking-widest truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>

        {/* Right: Three-Line Hamburger Menu Button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open Navigation Menu"
            aria-expanded={menuOpen}
            className="w-10 h-10 rounded-xl bg-[#FAFAFA] border border-[#E4D7BA] flex items-center justify-center text-[#111111] hover:border-[#C59B41] hover:text-[#8C681B] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Slide-Over Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/50 transition-opacity"
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <aside
            aria-label="Mobile Menu"
            className="relative w-[82%] max-w-xs bg-white h-full shadow-2xl border-l border-[#E4D7BA] flex flex-col justify-between z-10 overflow-y-auto"
          >
            <div>
              {/* Drawer Header */}
              <div className="px-4 py-4 border-b border-[#E4D7BA] flex items-center justify-between bg-[#FAF8F2]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src="https://i.ibb.co/SXc9Z0cD/Whats-App-Image-2026-02-18-at-3-42-18-PM.jpg"
                    alt="Iqbal Sons Burkas Logo"
                    className="w-10 h-10 rounded-full border border-[#C59B41] p-0.5 object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="font-serif text-base font-bold text-[#111111] uppercase tracking-wider block truncate">
                      Iqbal Sons Burkas
                    </span>
                    <span className="text-[9px] text-[#8C681B] uppercase tracking-widest block">
                      Burkas &amp; Abayas Atelier
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close Menu"
                  className="w-9 h-9 rounded-full bg-white border border-[#E4D7BA] flex items-center justify-center text-[#111111] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav aria-label="Mobile Drawer Links" className="p-3 space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleDrawerNav('home')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    currentTab === 'home'
                      ? 'bg-[#111111] text-[#C59B41]'
                      : 'text-[#111111] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Home className="w-4 h-4 text-[#C59B41]" />
                    Home
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDrawerNav('shop')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    currentTab === 'shop'
                      ? 'bg-[#111111] text-[#C59B41]'
                      : 'text-[#111111] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Store className="w-4 h-4 text-[#C59B41]" />
                    Shop All Abayas
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDrawerNav('guide')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    currentTab === 'guide'
                      ? 'bg-[#111111] text-[#C59B41]'
                      : 'text-[#111111] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-[#C59B41]" />
                    About &amp; Size Guide
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDrawerNav('reviews')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    currentTab === 'reviews'
                      ? 'bg-[#111111] text-[#C59B41]'
                      : 'text-[#111111] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-[#C59B41]" />
                    Customer Reviews
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDrawerNav('delivery-locations')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    currentTab === 'delivery-locations'
                      ? 'bg-[#111111] text-[#C59B41]'
                      : 'text-[#111111] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#C59B41]" />
                    Free Delivery Cities
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>

                {onOpenCart && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenCart();
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#FAF8F2] transition-colors cursor-pointer border-t border-[#F0ECE1] mt-2 pt-3.5"
                  >
                    <span className="flex items-center gap-3">
                      <ShoppingBag className="w-4 h-4 text-[#C59B41]" />
                      Shopping Cart
                    </span>
                    <span className="bg-[#C59B41] text-[#111111] text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums">
                      {cartCount}
                    </span>
                  </button>
                )}
              </nav>

              {/* Original Photos Guarantee Note */}
              <div className="mx-3 mt-2 p-3 rounded-xl bg-[#FAF8F2] border border-[#E4D7BA] text-[11px] text-[#555555]">
                <div className="flex items-center gap-1.5 font-bold text-[#111111] uppercase tracking-wider text-[10px] mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8C681B]" />
                  <span>100% Real Photoshoots</span>
                </div>
                <p className="leading-relaxed text-[10px]">
                  No AI images used. Every abaya shown is our real studio shoot — exact article delivered.
                </p>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-[#E4D7BA] bg-gradient-to-b from-[#FFFFFF] to-[#F7F1E3] space-y-2">
              <a
                href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent('Assalam o Alaikum! I need help choosing an abaya.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#161310] via-[#2A2217] to-[#161310] text-[#E5C97B] border border-[#C59B41]/30 py-3 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp Support</span>
              </a>
              <p className="text-[10px] text-center text-[#777777]">
                100% Free Delivery All Over Pakistan
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

interface MobileBottomNavProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onNavigate,
  cartCount,
  onOpenCart
}) => {
  return (
    <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-3 left-3 right-3 h-14 bg-gradient-to-r from-[#12100E] via-[#221B12] to-[#12100E] rounded-full flex justify-around items-center z-40 shadow-xl border border-[#C59B41]/35 px-2">
      <button
        onClick={() => onNavigate('home')}
        className={`flex-1 flex flex-col items-center justify-center transition-colors ${
          currentTab === 'home' ? 'text-[#E5C97B]' : 'text-white/60 hover:text-white/90'
        }`}
      >
        <Home className="w-4.5 h-4.5" />
        <span className="text-[8px] tracking-wider uppercase font-medium mt-1">Home</span>
      </button>

      <button
        onClick={() => onNavigate('shop')}
        className={`flex-1 flex flex-col items-center justify-center transition-colors ${
          currentTab === 'shop' ? 'text-[#E5C97B]' : 'text-white/60 hover:text-white/90'
        }`}
      >
        <Store className="w-4.5 h-4.5" />
        <span className="text-[8px] tracking-wider uppercase font-medium mt-1">Shop</span>
      </button>

      <button
        onClick={onOpenCart}
        className="flex-1 flex flex-col items-center justify-center relative text-white/60 hover:text-white/90 transition-colors"
      >
        <ShoppingBag className="w-4.5 h-4.5" />
        <span className="text-[8px] tracking-wider uppercase font-medium mt-1">Cart</span>
        {cartCount > 0 && (
          <span className="absolute top-0 right-1/4 bg-gradient-to-br from-[#E5C97B] via-[#C59B41] to-[#9E7622] text-[#111111] font-bold text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center tabular-nums">
            {cartCount}
          </span>
        )}
      </button>

      <button
        onClick={() => onNavigate('reviews')}
        className={`flex-1 flex flex-col items-center justify-center transition-colors ${
          currentTab === 'reviews' ? 'text-[#E5C97B]' : 'text-white/60 hover:text-white/90'
        }`}
      >
        <Heart className="w-4.5 h-4.5" />
        <span className="text-[8px] tracking-wider uppercase font-medium mt-1">Reviews</span>
      </button>
    </nav>
  );
};
