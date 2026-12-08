import React from 'react';
import { ShieldCheck, Phone, MapPin } from 'lucide-react';
import { InstagramIcon, FacebookIcon, YoutubeIcon } from './BrandIcons';

interface FooterProps {
  onNavigate: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-gradient-to-b from-[#161310] via-[#111111] to-[#0B0907] text-[#FAFAFA] border-t-2 border-[#C59B41]/45 pt-8 pb-20 md:pb-8 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-8 border-b border-[#2C2419]">
          
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-[#E6CA7A] via-[#C59B41] to-[#8C681B] shrink-0 shadow-md">
                <img
                  src="https://i.ibb.co/SXc9Z0cD/Whats-App-Image-2026-02-18-at-3-42-18-PM.jpg"
                  alt="Iqbal Sons Burkas Logo"
                  title="Iqbal Sons Burkas"
                  loading="lazy"
                  className="w-full h-full rounded-full object-cover bg-[#111111]"
                />
              </div>
              <span className="font-serif text-xl font-bold text-[#E5C97B] tracking-wider uppercase">
                Iqbal Sons Burkas
              </span>
            </div>
            <p className="text-[11px] text-[#9A948A] leading-relaxed font-light">
              Pakistan's premier destination for bespoke luxury burkas, printed abayas, and bridal Farasha couture. Tailored with care using authentic Korean Nida &amp; Saudi Crepe fabrics.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.instagram.com/iqbal_sons_burkas"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-gradient-to-br from-[#272017] to-[#161310] border border-[#C59B41]/30 text-[#E5C97B] hover:from-[#E6CA7A] hover:to-[#C59B41] hover:text-[#111111] flex items-center justify-center transition-all"
                title="Instagram"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.facebook.com/iqbal.sons.burkas"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-gradient-to-br from-[#272017] to-[#161310] border border-[#C59B41]/30 text-[#E5C97B] hover:from-[#E6CA7A] hover:to-[#C59B41] hover:text-[#111111] flex items-center justify-center transition-all"
                title="Facebook"
                aria-label="Facebook"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.youtube.com/@iqbalsonsburkas"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-gradient-to-br from-[#272017] to-[#161310] border border-[#C59B41]/30 text-[#E5C97B] hover:from-[#E6CA7A] hover:to-[#C59B41] hover:text-[#111111] flex items-center justify-center transition-all"
                title="YouTube"
                aria-label="YouTube"
              >
                <YoutubeIcon className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#E5C97B]">
              Collections &amp; Shop
            </h4>
            <ul className="space-y-1.5 text-[11px] text-[#A8A196]">
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#E5C97B] transition-colors cursor-pointer">
                  Printed Abaya Series
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#E5C97B] transition-colors cursor-pointer">
                  Fancy Bridal &amp; Party Abayas
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#E5C97B] transition-colors cursor-pointer">
                  Korean Nida Classic Range
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-[#E5C97B] transition-colors cursor-pointer">
                  Everyday Linen &amp; Front-Open Coats
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#E5C97B]">
              Help &amp; Sizing
            </h4>
            <ul className="space-y-1.5 text-[11px] text-[#A8A196]">
              <li>
                <button onClick={() => onNavigate('delivery-locations')} className="hover:text-[#E5C97B] transition-colors cursor-pointer text-left">
                  Delivery in 250+ Pakistan Cities
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('guide')} className="hover:text-[#E5C97B] transition-colors cursor-pointer text-left">
                  Fabric Care &amp; Washing Guide
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('reviews')} className="hover:text-[#E5C97B] transition-colors cursor-pointer text-left">
                  Verified Client Testimonials
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('guide')} className="hover:text-[#E5C97B] transition-colors cursor-pointer text-left">
                  Cash on Delivery &amp; Shipping Terms
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Concierge */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#E5C97B]">
              WhatsApp Concierge
            </h4>
            <div className="space-y-2 text-[11px] text-[#A8A196]">
              <div className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-[#E5C97B] mt-0.5 flex-none" />
                <span>+92 332 2332950 (Orders &amp; Inquiries)</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E5C97B] mt-0.5 flex-none" />
                <span>Karachi, Sindh, Pakistan</span>
              </div>
              <div className="pt-2 text-[10px] text-[#E5C97B] font-semibold">
                Rs. 100 Discount on Advance Payment
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright & payment methods */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-[#7D766C]">
          <div className="flex items-center gap-3">
            <p>© {new Date().getFullYear()} Iqbal Sons Burkas. All rights reserved.</p>
            <span>•</span>
            <button
              onClick={() => onNavigate('admin')}
              className="text-[#A8A196] hover:text-[#E5C97B] transition-colors cursor-pointer flex items-center gap-1 uppercase tracking-wider text-[9px] font-medium"
              title="Store Owner Portal"
            >
              <ShieldCheck className="w-3 h-3 text-[#E5C97B]" /> Admin
            </button>
          </div>

          {/* Mobile Payment Methods */}
          <div className="w-full md:hidden py-2.5 border-t border-b border-[#2C2419]/80 my-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] text-[#B8B0A4] tracking-wider uppercase font-medium">
            <span>Cash on Delivery</span>
            <span className="text-[#E5C97B]">JazzCash (Rs 100 Off)</span>
            <span>Easypaisa</span>
            <span>Bank Transfer</span>
          </div>

          {/* Desktop Payment Methods Row */}
          <div className="hidden md:flex items-center gap-4 uppercase tracking-widest text-[#9A948A] whitespace-nowrap">
            <span>Cash on Delivery</span>
            <span>•</span>
            <span className="text-[#E5C97B]">JazzCash (Rs 100 Off)</span>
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
