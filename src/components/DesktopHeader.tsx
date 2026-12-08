import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface DesktopHeaderProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({
  currentTab,
  onNavigate,
  cartCount,
  onOpenCart
}) => {
  return (
    <header className="hidden md:block bg-white border-b border-[#E4D7BA] sticky top-0 z-30 shadow-2xs">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-8">
        {/* Enlarged Brand Logo & Name */}
        <div
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3.5 cursor-pointer group select-none shrink-0"
        >
          <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#9E7622] via-[#E5C97B] to-[#C59B41] shadow-2xs shrink-0">
            <img
              src="https://i.ibb.co/SXc9Z0cD/Whats-App-Image-2026-02-18-at-3-42-18-PM.jpg"
              alt="Iqbal Sons Burkas Logo"
              title="Iqbal Sons Burkas"
              className="w-13 h-13 rounded-full object-cover bg-white"
            />
          </div>
          <span className="font-serif text-2xl font-bold text-[#111111] tracking-wider uppercase whitespace-nowrap">
            Iqbal Sons Burkas
          </span>
        </div>

        {/* Nav Links */}
        <nav aria-label="Main Navigation" className="flex items-center gap-8 shrink-0">
          <button
            onClick={() => onNavigate('home')}
            className={`text-[11px] font-semibold uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
              currentTab === 'home' ? 'text-[#8C681B] border-b-2 border-[#C59B41] pb-0.5' : 'text-[#111111] hover:text-[#9B7421]'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onNavigate('shop')}
            className={`text-[11px] font-semibold uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
              currentTab === 'shop' ? 'text-[#8C681B] border-b-2 border-[#C59B41] pb-0.5' : 'text-[#111111] hover:text-[#9B7421]'
            }`}
          >
            Shop All
          </button>
          <button
            onClick={() => onNavigate('guide')}
            className={`text-[11px] font-semibold uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
              currentTab === 'guide' ? 'text-[#8C681B] border-b-2 border-[#C59B41] pb-0.5' : 'text-[#111111] hover:text-[#9B7421]'
            }`}
          >
            Fabric &amp; Sizing Guide
          </button>
          <button
            onClick={() => onNavigate('reviews')}
            className={`text-[11px] font-semibold uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
              currentTab === 'reviews' ? 'text-[#8C681B] border-b-2 border-[#C59B41] pb-0.5' : 'text-[#111111] hover:text-[#9B7421]'
            }`}
          >
            Client Reviews
          </button>
        </nav>

        {/* Cart Button */}
        <button
          onClick={onOpenCart}
          aria-label="View Shopping Cart"
          className="relative p-2 text-[#111111] hover:text-[#9B7421] transition-colors flex items-center justify-center cursor-pointer shrink-0"
        >
          <ShoppingBag className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-gradient-to-br from-[#E5C97B] via-[#C59B41] to-[#9E7622] text-[#111111] font-bold text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white shadow-2xs tabular-nums">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
