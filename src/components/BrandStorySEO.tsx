import React, { useState } from 'react';
import { BRAND_FAQS } from '../data/defaultProducts';
import { ChevronDown, Award, BookOpen, Layers, Ruler, ShieldCheck, Camera } from 'lucide-react';

export const BrandStorySEO: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section aria-label="Modest Fashion Guide and Brand Heritage" className="max-w-6xl mx-auto px-2 sm:px-4 py-6 md:py-8">
      {/* Compact 100% Real Photoshoot Guarantee + Heritage Banner */}
      <div className="bg-gradient-to-b from-[#FFFFFF] via-[#FCF9F3] to-[#F7F0E1] border border-[#E4D7BA] rounded-2xl sm:rounded-3xl p-4 sm:p-7 mb-5 sm:mb-7 shadow-2xs">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#FFFDF8] to-[#F5ECDA] border border-[#E4D7BA] px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#8C681B] mb-2">
            <Award className="w-3 h-3 text-[#C59B41]" /> The Iqbal Sons Legacy
          </div>

          <h2 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#111111] uppercase tracking-wider mb-2.5">
            Original Photoshoots &amp; Modest Craftsmanship
          </h2>

          <p className="text-xs text-[#666666] leading-relaxed font-light max-w-2xl mx-auto mb-5">
            At <b>Iqbal Sons Burkas</b>, every abaya is tailored in Karachi using authentic imported Korean Nida and Saudi Silk-Crepe. <b>We never use AI-generated product photos</b> — every image comes from our own real studio photoshoots so the exact fabric, fall, and stitching you see online is 100% what gets delivered to your door.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 sm:gap-3.5 text-left pt-4 border-t border-[#E4D7BA]">
            <div className="bg-gradient-to-br from-[#FFFDF8] to-[#F4EAD4] p-3.5 rounded-xl border border-[#C59B41]/55">
              <Camera className="w-4 h-4 text-[#8C681B] mb-1.5" />
              <h3 className="text-[11px] font-bold uppercase text-[#111111] tracking-wider mb-0.5">
                100% Real Photoshoots
              </h3>
              <p className="text-[10px] text-[#666666] leading-relaxed">
                Zero AI images. Real in-house photography of our actual stock — exact article delivered.
              </p>
            </div>

            <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-[#E4D7BA]">
              <Layers className="w-4 h-4 text-[#C59B41] mb-1.5" />
              <h3 className="text-[11px] font-bold uppercase text-[#111111] tracking-wider mb-0.5">
                Authentic Korean Nida
              </h3>
              <p className="text-[10px] text-[#777777] leading-relaxed">
                Ultra-soft, opaque, lint-resistant, and breathable fabric crafted for Pakistan's climate.
              </p>
            </div>

            <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-[#E4D7BA]">
              <Ruler className="w-4 h-4 text-[#C59B41] mb-1.5" />
              <h3 className="text-[11px] font-bold uppercase text-[#111111] tracking-wider mb-0.5">
                Tailored Lengths 50–58"
              </h3>
              <p className="text-[10px] text-[#777777] leading-relaxed">
                Accurate height sizing with wudhu-friendly cuffs and comfortable chest rooms.
              </p>
            </div>

            <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-[#E4D7BA]">
              <ShieldCheck className="w-4 h-4 text-[#C59B41] mb-1.5" />
              <h3 className="text-[11px] font-bold uppercase text-[#111111] tracking-wider mb-0.5">
                Artisanal Handwork
              </h3>
              <p className="text-[10px] text-[#777777] leading-relaxed">
                Neat stone setting, metallic zari embroidery, and double-stitched seams built to last.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Fabric Guide + FAQ Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Fabric Guide */}
        <div className="bg-gradient-to-b from-[#FFFFFF] to-[#FAF5E9] border border-[#E4D7BA] rounded-2xl p-4 sm:p-6">
          <h3 className="font-serif text-lg sm:text-xl font-bold text-[#111111] uppercase tracking-wider mb-3.5">
            Abaya Fabric Guide
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
            <div className="bg-white p-3 rounded-xl border border-[#E4D7BA]">
              <b className="font-bold text-[#9B7421] block mb-0.5 uppercase tracking-wider text-[10px]">
                1. Korean Nida
              </b>
              <p className="text-[#666666] leading-relaxed">
                Fluid, matte, 100% opaque, and cool on skin for daily &amp; formal wear.
              </p>
            </div>

            <div className="bg-white p-3 rounded-xl border border-[#E4D7BA]">
              <b className="font-bold text-[#9B7421] block mb-0.5 uppercase tracking-wider text-[10px]">
                2. Saudi Zoom Crepe
              </b>
              <p className="text-[#666666] leading-relaxed">
                Lustrous weave with majestic fall for Farasha, bridal &amp; party abayas.
              </p>
            </div>

            <div className="bg-white p-3 rounded-xl border border-[#E4D7BA]">
              <b className="font-bold text-[#9B7421] block mb-0.5 uppercase tracking-wider text-[10px]">
                3. Printed Crepe
              </b>
              <p className="text-[#666666] leading-relaxed">
                Air-permeable, non-fading floral &amp; geometric digital prints for summer.
              </p>
            </div>

            <div className="bg-white p-3 rounded-xl border border-[#E4D7BA]">
              <b className="font-bold text-[#9B7421] block mb-0.5 uppercase tracking-wider text-[10px]">
                4. Turkish Georgette
              </b>
              <p className="text-[#666666] leading-relaxed">
                Wrinkle-resistant double-layered drape for effortless royal movement.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="bg-white border border-[#E4D7BA] rounded-2xl p-4 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-[#8C681B]">
                <BookOpen className="w-3 h-3 text-[#C59B41]" /> FAQ
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#111111] uppercase tracking-wider">
                Ordering &amp; Care Guide
              </h3>
            </div>
          </div>

          <div className="space-y-2">
            {BRAND_FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="border border-[#E4D7BA] rounded-xl overflow-hidden bg-[#FAFAFA]"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-3.5 py-2.5 text-left flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#111111] hover:text-[#9B7421] cursor-pointer"
                >
                  <span className="pr-2">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#C59B41] shrink-0 transition-transform duration-200 ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openFaq === idx && (
                  <div className="px-3.5 pb-3 text-[11px] text-[#666666] leading-relaxed font-light border-t border-[#E4D7BA]/60 pt-2 bg-white">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
