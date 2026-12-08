import React, { useState } from 'react';
import { ReviewItem } from '../types';
import { Star, CheckCircle2, MessageSquareHeart, ExternalLink } from 'lucide-react';

interface ReviewsSectionProps {
  reviews: ReviewItem[];
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ reviews }) => {
  const [showAll, setShowAll] = useState(false);
  const visibleReviews = showAll ? reviews : reviews.slice(0, 4);

  return (
    <section aria-label="Customer Reviews and Testimonials" className="max-w-6xl mx-auto px-2 sm:px-4 py-6 md:py-8">
      {/* Compact Title & Trust Header */}
      <div className="text-center max-w-xl mx-auto mb-5 px-2">
        <h2 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#111111] uppercase tracking-wider mb-1.5">
          Customer Reviews
        </h2>

        <div className="flex items-center justify-center gap-2 text-xs">
          <div className="flex text-[#C59B41]">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-current" />
            ))}
          </div>
          <span className="font-bold text-[#111111] tabular-nums">4.9 / 5.0</span>
          <span className="text-[#777777]">· 180+ Verified Pakistan Buyers</span>
        </div>
      </div>

      {/* Compact Responsive Review Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {visibleReviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-gradient-to-b from-[#FFFFFF] to-[#FCF9F3] border border-[#E4D7BA] rounded-xl sm:rounded-2xl p-3.5 sm:p-4 shadow-2xs text-left hover:border-[#C59B41] transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#161310] to-[#2B2217] text-[#E5C97B] border border-[#C59B41]/35 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {rev.author[0]}
                  </div>
                  <div className="min-w-0">
                    <b className="text-xs font-bold text-[#111111] block leading-tight truncate">
                      {rev.author}
                    </b>
                    <span className="text-[9px] text-[#777777] uppercase tracking-wider block truncate">
                      {rev.city}, PK
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <div className="flex text-[#C59B41]">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-2.5 h-2.5 fill-current" />
                    ))}
                  </div>
                  {rev.verified && (
                    <span title="Verified Buyer" className="inline-flex">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 ml-0.5" />
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-[#555555] leading-relaxed line-clamp-3">
                "{rev.comment}"
              </p>
            </div>

            {rev.date && (
              <div className="text-[9px] text-[#999999] text-right mt-2 pt-1.5 border-t border-[#F4F1EA] font-medium">
                {rev.date}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Show More + Review CTA */}
      <div className="text-center mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {reviews.length > 4 && (
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-5 py-2.5 rounded-full border border-[#E4D7BA] bg-white hover:border-[#C59B41] text-[#111111] text-[11px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
          >
            {showAll ? 'Show Fewer' : `View All ${reviews.length} Reviews`}
          </button>
        )}

        <a
          href="https://g.page/r/CdqlOWsapCVjEAI/review"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 hover:from-[#E6CA7A] hover:via-[#C59B41] hover:to-[#9E7622] hover:text-[#111111] hover:border-[#C59B41] px-6 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all shadow-sm"
        >
          <MessageSquareHeart className="w-3.5 h-3.5" /> Write Google Review <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </section>
  );
};
