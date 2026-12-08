import React from 'react';
import { CartItem } from '../types';
import { X, Trash2, ShoppingBag, ArrowRight, Tag, Truck } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout
}) => {
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#111111]/60 transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10 w-full sm:w-auto">
        <div className="w-full sm:w-[420px] max-w-full bg-[#FAFAFA] border-l border-[#E4D7BA] shadow-2xl flex flex-col justify-between h-full">
          
          {/* Drawer Header - Guaranteed Single Line on Mobile */}
          <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-gradient-to-r from-[#FFFFFF] via-[#FCF9F2] to-[#FFFFFF] border-b border-[#E4D7BA] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-[#9B7421] shrink-0" />
              <h2 className="font-serif text-sm sm:text-base md:text-lg font-bold text-[#111111] uppercase tracking-wider whitespace-nowrap">
                Shopping Bag
              </h2>
              <span className="text-[10px] sm:text-[11px] font-bold bg-gradient-to-r from-[#F9F1DC] to-[#EFE0BA] border border-[#C59B41]/35 text-[#8C681B] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </div>

            <button
              onClick={onClose}
              aria-label="Close Shopping Bag"
              className="w-8 h-8 rounded-full bg-[#FAFAFA] border border-[#E4D7BA] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Content / Items */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-full bg-white border border-[#E4D7BA] flex items-center justify-center mx-auto mb-4 text-[#C59B41]">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-base font-bold text-[#111111] uppercase tracking-wider">
                  Bag Is Empty
                </h3>
                <p className="text-xs text-[#777777] mt-1 max-w-xs mx-auto">
                  Explore our luxury printed and fancy abaya collection to add items.
                </p>
                <button
                  onClick={onClose}
                  className="mt-5 px-6 py-2.5 bg-gradient-to-r from-[#E6CA7A] via-[#C59B41] to-[#9E7622] text-[#111111] text-xs font-bold uppercase tracking-widest rounded-full cursor-pointer hover:from-[#161310] hover:to-[#272017] hover:text-[#E5C97B] transition-all shadow-sm"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cart.map((item, index) => (
                <div 
                  key={`${item.id}-${index}`}
                  className="bg-white border border-[#E4D7BA] rounded-2xl p-3.5 flex gap-3.5 shadow-2xs"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-24 rounded-xl object-cover border border-[#E4D7BA] flex-none bg-[#FAFAFA]"
                  />

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[#111111] uppercase tracking-wide line-clamp-1">
                        {item.name}
                      </h4>

                      <div className="text-xs font-bold text-[#C59B41] mt-1">
                        Rs {item.price.toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#F5F2EA]">
                      {/* Qty Counter */}
                      <div className="flex items-center border border-[#E4D7BA] rounded-full bg-[#FAFAFA] px-1 py-0.5">
                        <button
                          onClick={() => onUpdateQty(index, -1)}
                          className="w-5 h-5 rounded-full bg-white text-[#111111] text-xs flex items-center justify-center font-bold hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-[#111111]">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => onUpdateQty(index, 1)}
                          className="w-5 h-5 rounded-full bg-white text-[#111111] text-xs flex items-center justify-center font-bold hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => onRemoveItem(index)}
                        className="text-[#E74C3C] hover:text-red-700 text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer */}
          {cart.length > 0 && (
            <div className="p-5 bg-gradient-to-b from-[#FFFFFF] to-[#FAF5E8] border-t border-[#E4D7BA] space-y-3">
              {/* Free Delivery Callout */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between text-xs text-emerald-900 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-emerald-600 flex-none" />
                  <span>FREE DELIVERY ALL OVER PAKISTAN</span>
                </span>
                <span className="bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[9px] uppercase font-bold tracking-wider">
                  Rs. 0
                </span>
              </div>

              {/* Advance Pay discount notice */}
              <div className="bg-gradient-to-r from-[#FFFDF8] to-[#F5ECDA] border border-[#E4D7BA] rounded-xl p-2.5 flex items-center gap-2 text-[11px] text-[#555555]">
                <Tag className="w-4 h-4 text-[#9B7421] flex-none" />
                <span>Pay via <b>JazzCash / Easypaisa / Bank Transfer</b> for flat <b>Rs. 100 OFF</b></span>
              </div>

              <div className="flex items-center justify-between text-xs text-[#666666]">
                <span className="uppercase tracking-wider">Nationwide Shipping:</span>
                <span className="font-semibold text-emerald-700">FREE (Rs. 0)</span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[#E4D7BA]/70">
                <span className="text-xs uppercase font-bold tracking-wider text-[#777777]">
                  Order Total
                </span>
                <span className="font-serif text-xl font-bold text-[#111111]">
                  Rs {totalAmount.toLocaleString()}
                </span>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full bg-gradient-to-r from-[#E6CA7A] via-[#C59B41] to-[#9E7622] text-[#111111] hover:from-[#161310] hover:via-[#272017] hover:to-[#111111] hover:text-[#E5C97B] border border-[#9E7622] hover:border-[#C59B41] py-3.5 px-6 rounded-full text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
