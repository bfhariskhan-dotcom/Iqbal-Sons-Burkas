import React from 'react';
import { Users, Award, Layers, CheckCircle2, Camera } from 'lucide-react';

export const TrustStats: React.FC = () => {
  const stats = [
    {
      id: 'served',
      value: '1.2',
      suffix: 'M+',
      label: 'Delighted Customers',
      sublabel: 'Delivered Across Pakistan',
      icon: <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#C59B41]" />
    },
    {
      id: 'satisfaction',
      value: '100',
      suffix: '%',
      label: 'Real Photoshoots',
      sublabel: 'Zero AI Images · Exact Article',
      icon: <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-[#C59B41]" />
    },
    {
      id: 'designs',
      value: '150',
      suffix: '+',
      label: 'Exclusive Designs',
      sublabel: 'Handcrafted Abayas & Burkas',
      icon: <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-[#C59B41]" />
    }
  ];

  return (
    <section
      aria-label="Trusted by Our Customers"
      className="max-w-7xl mx-auto px-2 sm:px-4 py-5 md:py-8"
    >
      <div className="bg-gradient-to-b from-[#FFFFFF] via-[#FBF7EE] to-[#F3E9D2] border border-[#E4D7BA] rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xs text-center">
        {/* Section Header */}
        <div className="max-w-xl mx-auto mb-5 sm:mb-7">
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8C681B] inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#8C681B]" /> Crafted Excellence
          </span>
          <h2 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#111111] uppercase tracking-wider mt-1">
            Trusted by Our Customers
          </h2>
          <p className="text-xs text-[#777777] mt-1 font-light">
            100% original studio photoshoots — what you see is exactly what gets delivered.
          </p>
        </div>

        {/* 3 Compact Metric Cards */}
        <div className="grid grid-cols-3 gap-2 sm:gap-5">
          {stats.map((item) => (
            <div
              key={item.id}
              className="bg-gradient-to-b from-[#FFFFFF] to-[#FCF9F3] border border-[#E4D7BA] rounded-xl sm:rounded-2xl p-3 sm:p-5 flex flex-col items-center justify-center text-center shadow-2xs hover:border-[#C59B41] transition-colors"
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#FFFDF8] to-[#EFE1C4] border border-[#C59B41]/35 flex items-center justify-center mb-2">
                {item.icon}
              </div>

              <div className="font-serif text-xl sm:text-3xl font-bold text-[#111111] tracking-tight tabular-nums leading-none">
                <span>{item.value}</span>
                <span className="text-[#8C681B] ml-0.5">{item.suffix}</span>
              </div>

              <h3 className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#111111] mt-1.5 leading-tight">
                {item.label}
              </h3>
              <p className="text-[9px] sm:text-[11px] text-[#777777] mt-0.5 leading-tight">
                {item.sublabel}
              </p>
            </div>
          ))}
        </div>

        {/* Trust Points Bar */}
        <div className="mt-5 pt-4 border-t border-[#E4D7BA]/80 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:gap-8 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#777777]">
          <span className="inline-flex items-center gap-1 text-[#111111]">
            <Award className="w-3 h-3 text-[#C59B41]" /> Original Photoshoots (No AI Images)
          </span>
          <span aria-hidden="true">·</span>
          <span>250+ Pakistan Cities Covered</span>
          <span aria-hidden="true">·</span>
          <span>Custom Lengths 50"–58"</span>
        </div>
      </div>
    </section>
  );
};
