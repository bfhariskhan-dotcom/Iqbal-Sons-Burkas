import React from 'react';

export const TopBar: React.FC = () => {
  const marqueeItems = [
    'FREE DELIVERY ALL OVER PAKISTAN ON ALL ORDERS',
    'RS. 100 OFF ON ADVANCE PAYMENT VIA JAZZCASH / EASYPAISA / BANK',
    'CASH ON DELIVERY (COD) AVAILABLE ALL OVER PAKISTAN',
    '100% PREMIUM ORIGINAL KOREAN NIDA BURKAS & LUXURY ABAYAS',
    'FAST DISPATCH ACROSS 250+ CITIES IN PAKISTAN',
    '24/7 WHATSAPP CONCIERGE: +92 332 2332950'
  ];

  return (
    <div
      className="bg-gradient-to-r from-[#111111] via-[#261E14] to-[#111111] text-[#E5C97B] py-2 text-[10px] sm:text-xs font-medium tracking-widest uppercase border-b border-[#C59B41]/30 relative z-40 overflow-hidden select-none"
      style={{ contain: 'layout paint' }}
    >
      <div className="flex animate-marquee-scroll whitespace-nowrap">
        {/* Track 1 */}
        <div className="flex items-center gap-8 px-4 flex-none">
          {marqueeItems.map((item, idx) => (
            <span key={`m1-${idx}`} className="inline-flex items-center gap-2">
              <span>{item}</span>
              <span className="text-[#8C681B] opacity-40">•</span>
            </span>
          ))}
        </div>

        {/* Track 2 */}
        <div className="flex items-center gap-8 px-4 flex-none">
          {marqueeItems.map((item, idx) => (
            <span key={`m2-${idx}`} className="inline-flex items-center gap-2">
              <span>{item}</span>
              <span className="text-[#8C681B] opacity-40">•</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
