import React, { useState, useMemo } from 'react';
import { 
  PAKISTAN_ALL_CITIES, 
  PAKISTAN_MAJOR_CITY_AREAS, 
  TOTAL_CITIES_COUNT 
} from '../data/pakistanLocations';
import { STORE_WHATSAPP } from '../services/firebase';
import { WhatsAppIcon } from './BrandIcons';
import { 
  Search, 
  MapPin, 
  Truck, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  ArrowLeft,
  Building2,
  PackageCheck
} from 'lucide-react';

interface DeliveryLocationsSEOProps {
  onBack: () => void;
  onNavigateToShop: () => void;
}

export const DeliveryLocationsSEO: React.FC<DeliveryLocationsSEOProps> = ({
  onBack,
  onNavigateToShop
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvince, setSelectedProvince] = useState<string>('All');

  // Filtered Cities
  const filteredGroups = useMemo(() => {
    return PAKISTAN_ALL_CITIES.map((group) => {
      if (selectedProvince !== 'All' && !group.province.startsWith(selectedProvince)) {
        return { ...group, cities: [] };
      }
      if (!searchQuery.trim()) return group;
      
      const q = searchQuery.toLowerCase();
      const matched = group.cities.filter((c) => c.toLowerCase().includes(q));
      return { ...group, cities: matched };
    }).filter((group) => group.cities.length > 0);
  }, [searchQuery, selectedProvince]);

  // Filtered Areas
  const filteredAreas = useMemo(() => {
    if (!searchQuery.trim()) return PAKISTAN_MAJOR_CITY_AREAS;
    const q = searchQuery.toLowerCase();
    return PAKISTAN_MAJOR_CITY_AREAS.filter((ca) => 
      ca.city.toLowerCase().includes(q) || 
      ca.areas.some((a) => a.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen pb-20">
      {/* Top Navigation Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between border-b border-[#EAE5D9]/60">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#BFB27E] transition-colors cursor-pointer bg-white px-3.5 py-1.5 rounded-full border border-[#EAE5D9] shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
        </button>

        <button
          onClick={onNavigateToShop}
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#BFB27E] hover:text-[#111111] transition-colors bg-[#111111] text-white px-4 py-1.5 rounded-full shadow-xs cursor-pointer"
        >
          Browse Collections <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header Hero Banner for SEO */}
        <div className="bg-white border border-[#EAE5D9] rounded-3xl p-6 md:p-12 mb-8 shadow-xs text-center relative overflow-hidden">
          <div className="inline-flex items-center gap-2 bg-[#FAF8F2] border border-[#EAE5D9] px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#8C7E4B] mb-4">
            <Truck className="w-3.5 h-3.5 text-[#BFB27E]" /> Nationwide Express Delivery Network
          </div>

          <h1 className="font-serif text-3xl md:text-5xl font-bold text-[#111111] tracking-tight leading-tight mb-4">
            Abaya & Burka Delivery in {TOTAL_CITIES_COUNT}+ Cities Across Pakistan
          </h1>

          <p className="text-xs md:text-sm text-[#666666] leading-relaxed max-w-2xl mx-auto mb-8 font-light">
            Iqbal Sons Burkas proudly delivers luxury Korean Nida abayas, printed casual wear, and wedding burkas to over <b>250+ cities, towns, and districts across all four provinces</b>, Islamabad Capital Territory, Azad Kashmir, and Gilgit-Baltistan with 100% Cash on Delivery (COD) service.
          </p>

          {/* Quick Perks */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
            <div className="bg-[#FAFAFA] border border-[#EAE5D9] p-3.5 rounded-2xl">
              <Truck className="w-4 h-4 text-[#BFB27E] mb-1.5" />
              <b className="text-[11px] text-[#111111] uppercase tracking-wider block">2 - 4 Working Days</b>
              <span className="text-[9px] text-[#777777]">Fast dispatch via TCS, Leopards & Trax</span>
            </div>
            <div className="bg-[#FAFAFA] border border-[#EAE5D9] p-3.5 rounded-2xl">
              <ShieldCheck className="w-4 h-4 text-[#BFB27E] mb-1.5" />
              <b className="text-[11px] text-[#111111] uppercase tracking-wider block">Cash On Delivery</b>
              <span className="text-[9px] text-[#777777]">Pay upon physical parcel receipt</span>
            </div>
            <div className="bg-[#FAFAFA] border border-[#EAE5D9] p-3.5 rounded-2xl">
              <PackageCheck className="w-4 h-4 text-[#BFB27E] mb-1.5" />
              <b className="text-[11px] text-[#111111] uppercase tracking-wider block">100% Free Delivery</b>
              <span className="text-[9px] text-[#777777]">Rs. 0 shipping across all Pakistan cities</span>
            </div>
            <div className="bg-[#FAFAFA] border border-[#EAE5D9] p-3.5 rounded-2xl">
              <Clock className="w-4 h-4 text-[#BFB27E] mb-1.5" />
              <b className="text-[11px] text-[#111111] uppercase tracking-wider block">Rs. 100 OFF Advance</b>
              <span className="text-[9px] text-[#777777]">Via JazzCash, Easypaisa & Bank</span>
            </div>
          </div>
        </div>

        {/* Search & Province Filter Bar */}
        <div className="bg-white border border-[#EAE5D9] rounded-2xl p-4 mb-8 shadow-2xs">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#BFB27E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your city or area (e.g. DHA, Faisalabad)..."
                className="w-full bg-[#FAFAFA] border border-[#EAE5D9] rounded-xl pl-9 pr-4 py-2 text-xs text-[#111111] placeholder:text-[#999999] focus:outline-none focus:border-[#BFB27E] focus:bg-white"
              />
            </div>

            {/* Province Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full md:w-auto pb-1 md:pb-0">
              {['All', 'Punjab', 'Sindh', 'Khyber', 'Balochistan', 'Islamabad', 'Azad', 'Gilgit'].map((prov) => (
                <button
                  key={prov}
                  onClick={() => setSelectedProvince(prov)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                    selectedProvince === prov
                      ? 'bg-[#111111] text-[#BFB27E]'
                      : 'bg-[#FAFAFA] text-[#777777] border border-[#EAE5D9] hover:border-[#BFB27E]'
                  }`}
                >
                  {prov === 'All' ? 'All Pakistan' : prov}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Major Metropolitan City Neighborhoods & Sectors (SEO Magnet) */}
        <div className="bg-white border border-[#EAE5D9] rounded-3xl p-6 md:p-8 mb-8 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-5 h-5 text-[#BFB27E]" />
            <h2 className="font-serif text-xl md:text-2xl font-bold text-[#111111] uppercase tracking-wider">
              Major Metropolitan Delivery Areas
            </h2>
          </div>
          <p className="text-xs text-[#777777] mb-6">
            Direct doorstep courier service to prominent housing societies, residential blocks, and cantt zones:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAreas.map((item, idx) => (
              <div key={idx} className="bg-[#FAFAFA] border border-[#EAE5D9] rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#111111] mb-2 pb-2 border-b border-[#EAE5D9]">
                  <MapPin className="w-3.5 h-3.5 text-[#BFB27E]" />
                  <span>{item.city} Key Coverage</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {item.areas.map((area, aIdx) => (
                    <span 
                      key={aIdx} 
                      className="bg-white border border-[#EAE5D9] text-[#555555] text-[10px] px-2.5 py-0.5 rounded-md"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Complete 250+ Cities Directory by Province */}
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C7E4B] bg-white border border-[#EAE5D9] px-3.5 py-1 rounded-full">
              Full Nationwide Index
            </span>
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-[#111111] uppercase tracking-wider mt-2">
              Complete List of Delivery Cities in Pakistan
            </h2>
          </div>

          {filteredGroups.map((group, gIdx) => (
            <div key={gIdx} className="bg-white border border-[#EAE5D9] rounded-3xl p-5 md:p-8 shadow-xs">
              <div className="flex items-center justify-between border-b border-[#EAE5D9] pb-3 mb-4">
                <h3 className="font-serif text-lg md:text-xl font-bold text-[#111111] uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#BFB27E]"></span>
                  {group.province}
                </h3>
                <span className="text-[10px] font-bold bg-[#FAFAFA] border border-[#EAE5D9] text-[#777777] px-2.5 py-1 rounded-full">
                  {group.cities.length} Cities
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 text-xs">
                {group.cities.map((city, cIdx) => (
                  <div
                    key={cIdx}
                    className="bg-[#FAFAFA] hover:bg-[#FAF8F2] border border-[#EAE5D9] hover:border-[#BFB27E] p-2.5 rounded-xl flex items-center justify-between text-[#333333] transition-colors"
                  >
                    <span className="font-medium truncate">{city}</span>
                    <CheckCircle2 className="w-3 h-3 text-[#BFB27E] flex-none" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Delivery Concierge CTA */}
        <div className="mt-12 bg-[#111111] text-white rounded-3xl p-8 md:p-12 text-center border border-[#BFB27E]/30 relative overflow-hidden">
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-[#BFB27E] uppercase tracking-wider mb-2">
            Is Your City Or Village Not Listed?
          </h3>
          <p className="text-xs md:text-sm text-[#CCCCCC] max-w-xl mx-auto leading-relaxed mb-6 font-light">
            Don't worry! We ship to remote tehsils, villages, and postal zones through Pakistan Post EMS and specialized rural courier networks. Contact our WhatsApp concierge to arrange custom delivery.
          </p>

          <a
            href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent("Assalam o Alaikum! I would like to check delivery availability and timeline for my city in Pakistan.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#BFB27E] hover:bg-white text-[#111111] px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-xl cursor-pointer"
          >
            <WhatsAppIcon className="w-4 h-4" /> Check Delivery for Your City on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};
