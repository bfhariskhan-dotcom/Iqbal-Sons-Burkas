import React from 'react';
import { ShieldCheck, Phone, MapPin } from 'lucide-react';
import { InstagramIcon, FacebookIcon, YoutubeIcon } from './BrandIcons';

interface FooterProps {
  onNavigate: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#111111] text-[#FAFAFA] border-t border-[#222222] pt-8 pb-20 md:pb-8 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-8 border-b border-[#222222]">
          
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-3.5">
              <img
                src="https://i.ibb.co/SXc9Z0cD/Whats-App-Image-2026-02-18-at-3-42-18-PM.jpg"
                alt="Iqbal Sons Burkas Logo"
                title="Iqbal Sons Burkas"
                loading="lazy"
                className="w-16 h-16 rounded-full border-2 border-[#BFB27E] p-0.5 object-cover shrink-0"
              />
              <span className="font-serif text-xl font-bold text-[#BFB27E] tracking-wider uppercase">
                Iqbal Sons Burkas
              </span>
            </div>
            <p className="text-[11px] text-[#888888] leading-relaxed font-light">
              Pakistan's premier destination for bespoke luxury burkas, printed abayas, and bridal Farasha couture. Tailored with care using authentic Korean Nida &amp; Saudi Crepe fabrics.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.instagram.com/iqbal_sons_burkas"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#222222] text-[#BFB27E] hover:bg-[#BFB27E] hover:text-[#111111] flex items-center justify-center transition-colors"
                title="Instagram"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.facebook.com/iqbal.sons.burkas"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#222222] text-[#BFB27E] hover:bg-[#BFB27E] hover:text-[#111111] flex items-center justify-center transition-colors"
                title="Facebook"
                aria-label="Facebook"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.youtube.com/@iqbalsonsburkas"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#222222] text-[#BFB27E] hover:bg-[#BFB27E] hover:text-[#111111] flex items-center justify-center transition-colors"
                title="YouTube"
                aria-label="YouTube"
              >
                <YoutubeIcon className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#BFB27E]">
              Collections &amp; Shop
            </h4>
            <ul className="space-y-1.5 text-[11px] text-[#999999]">
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#BFB27E] transition-colors cursor-pointer">
                  Printed Abaya Series
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#BFB27E] transition-colors cursor-pointer">
                  Fancy Bridal &amp; Party Abayas
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#BFB27E] transition-colors cursor-pointer">
                  Korean Nida Classic Range
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#BFB27E] transition-colors cursor-pointer">
                  Everyday Linen &amp; Front-Open Coats
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#BFB27E]">
              Help &amp; Sizing
            </h4>
            <ul className="space-y-1.5 text-[11px] text-[#999999]">
              <li>
                <button onClick={() => onNavigate('delivery-locations')} className="hover:text-[#BFB27E] transition-colors cursor-pointer text-left">
                  Delivery in 250+ Pakistan Cities
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('guide')} className="hover:text-[#BFB27E] transition-colors cursor-pointer text-left">
                  Fabric Care &amp; Washing Guide
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('reviews')} className="hover:text-[#BFB27E] transition-colors cursor-pointer text-left">
                  Verified Client Testimonials
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('guide')} className="hover:text-[#BFB27E] transition-colors cursor-pointer text-left">
                  Cash on Delivery &amp; Shipping Terms
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Concierge */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#BFB27E]">
              WhatsApp Concierge
            </h4>
            <div className="space-y-2 text-[11px] text-[#999999]">
              <div className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-[#BFB27E] mt-0.5 flex-none" />
                <span>+92 332 2332950 (Orders &amp; Inquiries)</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#BFB27E] mt-0.5 flex-none" />
                <span>Karachi, Sindh, Pakistan</span>
              </div>
              <div className="pt-2 text-[10px] text-[#BFB27E] font-semibold">
                Rs. 100 Discount on Advance Payment
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright & payment methods */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-[#666666]">
          <div className="flex items-center gap-3">
            <p>© {new Date().getFullYear()} Iqbal Sons Burkas. All rights reserved.</p>
            <span>•</span>
            <button
              onClick={() => onNavigate('admin')}
              className="text-[#888888] hover:text-[#BFB27E] transition-colors cursor-pointer flex items-center gap-1 uppercase tracking-wider text-[9px] font-medium"
              title="Store Owner Portal"
            >
              <ShieldCheck className="w-3 h-3 text-[#BFB27E]" /> Admin
            </button>
          </div>

          {/* Mobile Payment Methods */}
          <div className="w-full md:hidden py-2.5 border-t border-b border-[#222222]/80 my-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] text-[#AAAAAA] tracking-wider uppercase font-medium">
            <span>Cash on Delivery</span>
            <span className="text-[#BFB27E]">JazzCash (Rs 100 Off)</span>
            <span>Easypaisa</span>
            <span>Bank Transfer</span>
          </div>

          {/* Desktop Payment Methods Row */}
          <div className="hidden md:flex items-center gap-4 uppercase tracking-widest text-[#888888] whitespace-nowrap">
            <span>Cash on Delivery</span>
            <span>•</span>
            <span className="text-[#BFB27E]">JazzCash (Rs 100 Off)</span>
            <span>•</span>
            <span>Easypaisa</span>
            <span>•</span>
            <span>Bank Transfer</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
