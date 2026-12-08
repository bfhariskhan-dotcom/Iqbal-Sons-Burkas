import React from 'react';
import { STORE_WHATSAPP } from '../services/firebase';
import { WhatsAppIcon } from './BrandIcons';

export const FloatingWhatsApp: React.FC = () => {
  const defaultMsg = encodeURIComponent(
    'Assalam o Alaikum! I would like to inquire about your latest abaya collection at Iqbal Sons Burkas.'
  );

  return (
    <a
      href={`https://wa.me/${STORE_WHATSAPP}?text=${defaultMsg}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-20 md:bottom-8 left-4 md:left-6 z-40 w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-[#1A1611] via-[#2B2216] to-[#111111] hover:from-[#25D366] hover:to-[#1DA851] text-[#E5C97B] hover:text-white rounded-full flex items-center justify-center shadow-xl border-2 border-[#C59B41]/60 hover:border-transparent transition-colors duration-200 group cursor-pointer"
    >
      <WhatsAppIcon className="w-6 h-6 md:w-7 md:h-7" />

      {/* Tooltip on desktop hover */}
      <span className="hidden md:group-hover:flex absolute left-16 bg-gradient-to-r from-[#161310] to-[#261E14] text-[#E5C97B] text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap border border-[#C59B41]/50">
        Chat with WhatsApp Concierge
      </span>
    </a>
  );
};
