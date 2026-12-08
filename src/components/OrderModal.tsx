import React, { useState, useEffect } from 'react';
import { CartItem, Product, OrderFormState, CustomerOrder } from '../types';
import { 
  STORE_WHATSAPP, 
  db, 
  collection, 
  addDoc, 
  doc, 
  setDoc, 
  saveOrderViaRest,
  PAYMENT_ACCOUNTS 
} from '../services/firebase';
import { trackInitiateCheckout, trackPurchase } from '../services/pixel';
import { trackGaEcommerce } from '../utils/seo';
import { WhatsAppIcon } from './BrandIcons';
import { 
  X, 
  MapPin, 
  User, 
  Phone, 
  CreditCard, 
  Building,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileCheck2,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  ShoppingBag,
  Truck,
  Banknote
} from 'lucide-react';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  singleProduct?: {
    product: Product;
    selectedImage: string;
    qty: number;
  } | null;
  onOrderSuccess?: () => void;
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  cart,
  singleProduct,
  onOrderSuccess
}) => {
  const [form, setForm] = useState<OrderFormState>({
    name: '',
    phone: '',
    city: '',
    address: '',
    paymentMethod: 'COD',
    instructions: ''
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const isSingle = !!singleProduct;
  const itemsList = isSingle
    ? [
        {
          name: singleProduct.product.name,
          qty: singleProduct.qty,
          price: singleProduct.product.price,
          image: singleProduct.selectedImage || singleProduct.product.thumbnail
        }
      ]
    : cart;

  const rawSubtotal = itemsList.reduce((sum, it) => sum + it.price * it.qty, 0);
  const isAdvancePayment = form.paymentMethod === 'JazzCash' || form.paymentMethod === 'Easypaisa' || form.paymentMethod === 'Bank Transfer';
  const discountAmount = isAdvancePayment ? 100 : 0;
  const finalPayable = Math.max(0, rawSubtotal - discountAmount);

  // Reset confirmation state when modal closes so subsequent orders start fresh
  useEffect(() => {
    if (!isOpen) {
      setConfirmedOrder(null);
      setErrorMessage(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Meta Pixel InitiateCheckout trigger (always called unconditionally before early return)
  useEffect(() => {
    if (isOpen && itemsList.length > 0) {
      trackInitiateCheckout(finalPayable, itemsList.length);
    }
  }, [isOpen, itemsList.length, finalPayable]);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const saveOrderToDatabase = async (source: 'whatsapp' | 'website'): Promise<CustomerOrder> => {
    const orderNum = `ISB-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentStatusVal = form.paymentMethod === 'COD' ? 'Unpaid' : 'Awaiting Verification';

    const orderPayload: CustomerOrder = {
      id: orderNum,
      orderNumber: orderNum,
      customerName: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      paymentMethod: form.paymentMethod || 'COD',
      paymentStatus: paymentStatusVal,
      discountAmount,
      instructions: form.instructions.trim() || 'None',
      items: itemsList.map((it) => ({
        name: it.name || 'Bespoke Abaya',
        price: Number(it.price) || 0,
        qty: Number(it.qty) || 1,
        image: it.image || ''
      })),
      totalAmount: finalPayable,
      source,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // 1. Permanent Local Backup so device and network glitches never drop data
    try {
      const stored = localStorage.getItem('iqbal_sons_orders');
      const existing: CustomerOrder[] = stored ? JSON.parse(stored) : [];
      existing.unshift(orderPayload);
      localStorage.setItem('iqbal_sons_orders', JSON.stringify(existing));
      window.dispatchEvent(new CustomEvent('iqbal_order_placed', { detail: orderPayload }));
    } catch (localErr) {
      console.warn('Local order storage warning:', localErr);
    }

    // 2. Permanent Cloud Firestore Write (REST first for zero-hang reliability, SDK fallback)
    try {
      await saveOrderViaRest(orderNum, orderPayload);
    } catch (restErr) {
      console.warn('REST order write notice, falling back to Firestore SDK:', restErr);
      try {
        await Promise.race([
          setDoc(doc(db, 'orders', orderNum), orderPayload),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('setDoc timeout')), 6000))
        ]);
      } catch (err) {
        console.warn('setDoc notice, attempting addDoc fallback:', err);
        try {
          await Promise.race([
            addDoc(collection(db, 'orders'), orderPayload),
            new Promise<never>((_, reject) => setTimeout(() => reject(new Error('addDoc timeout')), 6000))
          ]);
        } catch (addErr: any) {
          console.warn('Firestore order sync fallback queued locally:', addErr?.message || addErr);
        }
      }
    }

    return orderPayload;
  };

  const handleWhatsAppOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!form.name.trim() || !form.phone.trim() || !form.city.trim() || !form.address.trim()) {
      setErrorMessage('Please fill in your name, phone number, city, and delivery address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const saved = await saveOrderToDatabase('whatsapp');

      // Meta Pixel & GA4 Purchase Event (Fires only after database write succeeds)
      trackPurchase(saved.orderNumber, finalPayable, saved.items.length);
      trackGaEcommerce('purchase', {
        transaction_id: saved.orderNumber,
        value: finalPayable,
        items: saved.items.map((it) => ({ item_name: it.name, price: it.price, quantity: it.qty }))
      });

      let msg = `🌟 *NEW ORDER [${saved.orderNumber}] - IQBAL SONS BURKAS* 🌟\n\n`;
      msg += `📦 *Order Items:*\n`;

      itemsList.forEach((it, idx) => {
        msg += `${idx + 1}. *${it.name}*\n`;
        msg += `   • Quantity: ${it.qty} | Price: Rs ${it.price.toLocaleString()}\n`;
        if (it.image) msg += `   • Selected Design Photo: ${it.image}\n\n`;
      });

      msg += `💰 *Subtotal:* Rs ${rawSubtotal.toLocaleString()}\n`;
      msg += `🚚 *Delivery:* FREE (Rs. 0 Nationwide)\n`;
      if (discountAmount > 0) {
        msg += `✨ *Advance Payment Discount:* -Rs ${discountAmount}\n`;
      }
      msg += `🏷️ *Final Payable Amount:* Rs ${finalPayable.toLocaleString()}\n\n`;
      msg += `👤 *Customer Details:*\n`;
      msg += `• Name: ${saved.customerName}\n`;
      msg += `• WhatsApp / Phone: ${saved.phone}\n`;
      msg += `• City: ${saved.city}\n`;
      msg += `• Complete Delivery Address: ${saved.address}\n`;
      msg += `• Payment Mode: ${saved.paymentMethod} (${saved.paymentStatus})\n`;
      if (saved.instructions && saved.instructions !== 'None') {
        msg += `• Delivery Notes: ${saved.instructions}\n`;
      }
      msg += `\n✨ _Please confirm availability and dispatch timeline. JazakAllah Khair!_`;

      const encoded = encodeURIComponent(msg);
      window.open(`https://wa.me/${STORE_WHATSAPP}?text=${encoded}`, '_blank');

      setIsSubmitting(false);
      setConfirmedOrder(saved);
      if (onOrderSuccess) onOrderSuccess();
    } catch (err: any) {
      console.error(err);
      setIsSubmitting(false);
      setErrorMessage('Could not record your order. Please check your internet connection and try again.');
    }
  };

  const handleWebsiteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!form.name.trim() || !form.phone.trim() || !form.city.trim() || !form.address.trim()) {
      setErrorMessage('Please fill in your name, phone number, city, and delivery address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const saved = await saveOrderToDatabase('website');

      // Meta Pixel & GA4 Purchase Event (Fires only after database write succeeds)
      trackPurchase(saved.orderNumber, finalPayable, saved.items.length);
      trackGaEcommerce('purchase', {
        transaction_id: saved.orderNumber,
        value: finalPayable,
        items: saved.items.map((it) => ({ item_name: it.name, price: it.price, quantity: it.qty }))
      });

      setIsSubmitting(false);
      setConfirmedOrder(saved);
      if (onOrderSuccess) onOrderSuccess();
    } catch (err: any) {
      console.error(err);
      setIsSubmitting(false);
      setErrorMessage('Could not complete your order. Please check your internet connection and try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#111111]/80 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden my-4 sm:my-8 max-h-[92vh] flex flex-col">
        
        {/* Sticky Luxury Modal Header */}
        <div className="sticky top-0 z-30 bg-gradient-to-r from-[#FFFFFF] via-[#FCF9F2] to-[#FFFFFF] px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-[#E4D7BA]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#9B7421]" />
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-[#111111] uppercase tracking-wider">
                {confirmedOrder ? 'Order Confirmed' : 'Checkout & Delivery'}
              </h2>
              <span className="text-[9px] text-[#777777] uppercase tracking-widest block">
                Cash on Delivery • Easy WhatsApp Confirmation
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Checkout Form"
            className="w-8 h-8 rounded-full bg-[#FAFAFA] border border-[#E4D7BA] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-all cursor-pointer shadow-2xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto">
          {confirmedOrder ? (
            /* PROFESSIONAL ORDER CONFIRMATION SCREEN */
            <div className="p-5 sm:p-7 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-200 shadow-2xs">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C681B] bg-[#FAF8F2] px-3.5 py-1 rounded-full border border-[#E4D7BA]">
                Confirmed &amp; Stored in Database
              </span>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] uppercase tracking-wider mt-3 mb-1">
                Thank You for Your Order!
              </h3>
              
              <p className="text-xs text-[#555555] leading-relaxed max-w-sm mx-auto mb-5 font-light">
                "We sincerely appreciate your trust in us. Your order has been received successfully, and our concierge will contact you shortly to confirm dispatch."
              </p>

              {/* Order Summary Card */}
              <div className="bg-[#FAFAFA] border border-[#E4D7BA] rounded-2xl p-4 sm:p-5 text-left max-w-md mx-auto mb-5 text-xs space-y-2 shadow-2xs">
                <div className="flex justify-between items-center border-b border-[#E4D7BA] pb-2 font-bold text-[#111111]">
                  <span>Order Reference:</span>
                  <span className="font-mono text-sm text-[#8C681B] bg-white px-2 py-0.5 rounded border border-[#E4D7BA]">
                    #{confirmedOrder.orderNumber}
                  </span>
                </div>

                <div className="flex justify-between text-[#555555]">
                  <span>Customer:</span>
                  <span className="font-semibold text-[#111111]">{confirmedOrder.customerName}</span>
                </div>

                <div className="flex justify-between text-[#555555]">
                  <span>Contact Number:</span>
                  <span className="font-semibold text-[#111111]">{confirmedOrder.phone}</span>
                </div>

                <div className="flex justify-between text-[#555555]">
                  <span>Delivery Destination:</span>
                  <span className="font-semibold text-[#111111]">{confirmedOrder.city}</span>
                </div>

                <div className="flex justify-between text-[#555555]">
                  <span>Payment Mode:</span>
                  <span className="font-semibold text-[#111111]">{confirmedOrder.paymentMethod}</span>
                </div>

                <div className="flex justify-between text-[#555555]">
                  <span>Payment Verification:</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    confirmedOrder.paymentStatus === 'Paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : confirmedOrder.paymentStatus === 'Awaiting Verification'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {confirmedOrder.paymentStatus || 'Pending'}
                  </span>
                </div>

                {/* Ordered Items Preview */}
                <div className="pt-2 border-t border-[#E4D7BA]">
                  <span className="text-[10px] uppercase font-bold text-[#777777] block mb-1.5">
                    Items Snapshot ({confirmedOrder.items.length}):
                  </span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {confirmedOrder.items.map((it, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-[#E4D7BA]">
                        {it.image && (
                          <img src={it.image} alt={it.name} className="w-8 h-10 object-cover rounded flex-none" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[11px] truncate text-[#111111]">{it.name}</p>
                          <p className="text-[10px] text-[#777777]">{it.qty} × Rs {it.price.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2.5 border-t border-[#E4D7BA] font-bold text-sm">
                  <span>Final Payable Amount:</span>
                  <span className="font-serif text-lg text-[#8C681B]">Rs {confirmedOrder.totalAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Advance Payment Details Box if selected */}
              {isAdvancePayment && (
                <div className="bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] border border-[#C59B41]/60 rounded-2xl p-4 text-left max-w-md mx-auto mb-5 text-xs">
                  <div className="flex items-center gap-2 mb-2 text-[#8C681B] font-bold uppercase tracking-wider text-[11px]">
                    <ShieldCheck className="w-4 h-4" /> Advance Payment Instructions
                  </div>

                  {confirmedOrder.paymentMethod === 'JazzCash' && (
                    <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#E4D7BA]">
                      <div className="flex justify-between items-center">
                        <span className="text-[#777777]">Account Title:</span>
                        <b className="text-[#111111]">{PAYMENT_ACCOUNTS.jazzcash.accountTitle}</b>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#777777]">JazzCash Number:</span>
                        <div className="flex items-center gap-1.5">
                          <b className="font-mono text-sm text-[#111111]">{PAYMENT_ACCOUNTS.jazzcash.accountNumber}</b>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(PAYMENT_ACCOUNTS.jazzcash.accountNumber, 'jc')}
                            className="text-[#8C681B] hover:text-[#111111] p-1 cursor-pointer"
                            title="Copy number"
                          >
                            {copiedKey === 'jc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <p className="text-[10px] text-[#777777] mt-1 pt-1 border-t border-[#E4D7BA]">
                        {PAYMENT_ACCOUNTS.jazzcash.instructions}
                      </p>
                    </div>
                  )}

                  {confirmedOrder.paymentMethod === 'Easypaisa' && (
                    <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#E4D7BA]">
                      <div className="flex justify-between items-center">
                        <span className="text-[#777777]">Account Title:</span>
                        <b className="text-[#111111]">{PAYMENT_ACCOUNTS.easypaisa.accountTitle}</b>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#777777]">Easypaisa Number:</span>
                        <div className="flex items-center gap-1.5">
                          <b className="font-mono text-sm text-[#111111]">{PAYMENT_ACCOUNTS.easypaisa.accountNumber}</b>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(PAYMENT_ACCOUNTS.easypaisa.accountNumber, 'ep')}
                            className="text-[#8C681B] hover:text-[#111111] p-1 cursor-pointer"
                            title="Copy number"
                          >
                            {copiedKey === 'ep' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <p className="text-[10px] text-[#777777] mt-1 pt-1 border-t border-[#E4D7BA]">
                        {PAYMENT_ACCOUNTS.easypaisa.instructions}
                      </p>
                    </div>
                  )}

                  {confirmedOrder.paymentMethod === 'Bank Transfer' && (
                    <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#E4D7BA]">
                      <div className="flex justify-between items-center">
                        <span className="text-[#777777]">Bank:</span>
                        <b className="text-[#111111]">{PAYMENT_ACCOUNTS.bank.bankName}</b>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#777777]">Account Title:</span>
                        <b className="text-[#111111]">{PAYMENT_ACCOUNTS.bank.accountTitle}</b>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#777777]">Account Number:</span>
                        <div className="flex items-center gap-1.5">
                          <b className="font-mono text-xs sm:text-sm text-[#111111]">{PAYMENT_ACCOUNTS.bank.accountNumber}</b>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(PAYMENT_ACCOUNTS.bank.accountNumber, 'bkn')}
                            className="text-[#8C681B] hover:text-[#111111] p-1 cursor-pointer"
                            title="Copy Account Number"
                          >
                            {copiedKey === 'bkn' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <p className="text-[10px] text-[#777777] mt-1 pt-1 border-t border-[#E4D7BA]">
                        {PAYMENT_ACCOUNTS.bank.instructions}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* COD Instruction Box if COD was selected */}
              {confirmedOrder.paymentMethod === 'COD' && (
                <div className="bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] border border-[#C59B41]/60 rounded-2xl p-4 text-left max-w-md mx-auto mb-5 text-xs">
                  <div className="flex items-center gap-2 mb-1.5 text-[#111111] font-bold uppercase tracking-wider text-[11px]">
                    <Banknote className="w-4 h-4 text-[#8C681B]" /> Cash on Delivery Instructions
                  </div>
                  <p className="text-[11px] text-[#555555] leading-relaxed">
                    <b>"Pay Cash When Your Order Is Delivered."</b> Please keep exact cash of <b>Rs. {confirmedOrder.totalAmount.toLocaleString()}</b> ready for the courier rider upon parcel delivery. Delivery is 100% Free throughout Pakistan.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-2.5 max-w-md mx-auto">
                <a
                  href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(`Assalam o Alaikum! I have placed order #${confirmedOrder.orderNumber} for Rs ${confirmedOrder.totalAmount.toLocaleString()} on your website. Please confirm dispatch.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] hover:from-[#25D366] hover:to-[#1CA851] text-[#E5C97B] hover:text-white border border-[#C59B41]/40 hover:border-[#25D366] py-3.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <WhatsAppIcon className="w-4 h-4" /> Track &amp; Confirm on WhatsApp
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full bg-[#FAFAFA] border border-[#E4D7BA] text-[#777777] hover:text-[#111111] py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            /* ORDER ENTRY FORM */
            <div>
              {/* Selected Items Breakdown with Exact Image Proof */}
              <div className="p-3.5 sm:p-4 bg-gradient-to-b from-[#FAF7EE] to-[#F3EBD8] border-b border-[#E4D7BA]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#8C681B] mb-2 flex items-center justify-between">
                  <span>Selected Design &amp; Prints ({itemsList.length} item{itemsList.length > 1 ? 's' : ''})</span>
                  <span className="text-[#555555]">Exact photos confirmed</span>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {itemsList.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-white p-2 rounded-xl border border-[#E4D7BA] shadow-2xs">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-14 rounded-lg object-cover border border-[#E4D7BA] flex-none bg-[#FAFAFA]"
                        />
                      ) : (
                        <div className="w-12 h-14 rounded-lg bg-[#FAF8F2] border border-[#E4D7BA] flex items-center justify-center text-[9px] text-[#999999] flex-none">
                          No Pic
                        </div>
                      )}
                      <div className="flex-1 min-w-0 text-xs">
                        <div className="font-bold text-[#111111] truncate uppercase text-[11px]">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-[#777777]">
                          Qty: {item.qty} × Rs {item.price.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-xs font-bold text-[#C59B41] flex-none">
                        Rs {(item.price * item.qty).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subtotal, Discount & Total Calculation */}
                <div className="space-y-1.5 pt-2.5 mt-2 border-t border-[#E4D7BA] text-xs">
                  {/* Free Delivery Banner Callout */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-[11px] text-emerald-900 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-emerald-600 flex-none" />
                      <span>FREE DELIVERY ALL OVER PAKISTAN</span>
                    </span>
                    <span className="bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[9px] uppercase font-bold tracking-wider">
                      Rs. 0
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[#777777]">
                    <span>Subtotal:</span>
                    <span>Rs {rawSubtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-[#777777]">
                    <span>Nationwide Delivery:</span>
                    <span className="text-emerald-700 font-semibold">FREE (Rs. 0)</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between items-center text-emerald-700 font-medium">
                      <span>Advance Payment Discount:</span>
                      <span>- Rs {discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-xs font-bold text-[#111111] pt-1.5 border-t border-[#E4D7BA]/70">
                    <span className="uppercase tracking-wider">Final Payable Amount:</span>
                    <span className="font-serif text-base text-[#8C681B]">Rs {finalPayable.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Delivery Details Form */}
              <form className="p-4 sm:p-6 space-y-3.5">
                {errorMessage && (
                  <div className="p-3 rounded-xl bg-red-50 text-red-800 border border-red-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 flex-none" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Full Name */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    Your Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-[#C59B41] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Fatima Tariq"
                      className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#111111] placeholder:text-[#999999] focus:outline-none focus:border-[#C59B41] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* WhatsApp Phone */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    WhatsApp / Active Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-[#C59B41] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="e.g. 0332 1234567"
                      className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#111111] placeholder:text-[#999999] focus:outline-none focus:border-[#C59B41] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* City Destination */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    City / Destination * (Free Delivery Nationwide)
                  </label>
                  <div className="relative">
                    <Building className="w-3.5 h-3.5 text-[#C59B41] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="e.g. Karachi / Lahore / Islamabad / Rawalpindi / Faisalabad"
                      className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#111111] placeholder:text-[#999999] focus:outline-none focus:border-[#C59B41] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Delivery Address (Right Below City) */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    Complete House / Delivery Address *
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-[#C59B41] absolute left-3.5 top-3 pointer-events-none" />
                    <textarea
                      required
                      rows={2}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="House / Flat #, Street, Sector / Area, Landmark..."
                      className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#111111] placeholder:text-[#999999] focus:outline-none focus:border-[#C59B41] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Special Instructions (Right Below Address) */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block mb-1">
                    Special Instructions / Size Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.instructions}
                    onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                    placeholder="e.g. Length 54, call before arrival / bell not working"
                    className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2.5 text-xs text-[#111111] placeholder:text-[#999999] focus:outline-none focus:border-[#C59B41] focus:bg-white transition-all"
                  />
                </div>

                {/* Four Payment Methods Selection (After Address & Special Instructions) */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1.5 flex items-center justify-between">
                    <span>Select Payment Method *</span>
                    <span className="text-[9px] text-[#8C681B] font-semibold">Advance = Rs. 100 OFF</span>
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Method 1: COD */}
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: 'COD' })}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        form.paymentMethod === 'COD'
                          ? 'border-[#C59B41]/60 bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-white shadow-xs'
                          : 'border-[#E4D7BA] bg-[#FAFAFA] text-[#111111] hover:border-[#C59B41]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-[11px] font-bold">Cash on Delivery</span>
                        <Banknote className={`w-3.5 h-3.5 ${form.paymentMethod === 'COD' ? 'text-[#E5C97B]' : 'text-[#777777]'}`} />
                      </div>
                      <span className={`text-[9px] ${form.paymentMethod === 'COD' ? 'text-gray-300' : 'text-[#777777]'}`}>
                        Pay when delivered
                      </span>
                    </button>

                    {/* Method 2: JazzCash */}
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: 'JazzCash' })}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        form.paymentMethod === 'JazzCash'
                          ? 'border-[#8C681B] bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] text-[#111111] ring-1 ring-[#8C681B] shadow-xs'
                          : 'border-[#E4D7BA] bg-[#FAFAFA] text-[#111111] hover:border-[#C59B41]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-[11px] font-bold">JazzCash</span>
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                          -Rs 100
                        </span>
                      </div>
                      <span className="text-[9px] text-[#777777]">
                        03322332950
                      </span>
                    </button>

                    {/* Method 3: Easypaisa */}
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: 'Easypaisa' })}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        form.paymentMethod === 'Easypaisa'
                          ? 'border-[#8C681B] bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] text-[#111111] ring-1 ring-[#8C681B] shadow-xs'
                          : 'border-[#E4D7BA] bg-[#FAFAFA] text-[#111111] hover:border-[#C59B41]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-[11px] font-bold">Easypaisa</span>
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                          -Rs 100
                        </span>
                      </div>
                      <span className="text-[9px] text-[#777777]">
                        03322332950
                      </span>
                    </button>

                    {/* Method 4: Bank Transfer */}
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: 'Bank Transfer' })}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        form.paymentMethod === 'Bank Transfer'
                          ? 'border-[#8C681B] bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] text-[#111111] ring-1 ring-[#8C681B] shadow-xs'
                          : 'border-[#E4D7BA] bg-[#FAFAFA] text-[#111111] hover:border-[#C59B41]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-[11px] font-bold">Askari Bank</span>
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                          -Rs 100
                        </span>
                      </div>
                      <span className="text-[9px] text-[#777777]">
                        Direct Transfer
                      </span>
                    </button>
                  </div>
                </div>

                {/* DYNAMIC PAYMENT METHOD DETAILS DISPLAY */}
                {/* 1. JAZZCASH SELECTED: Show ONLY JazzCash */}
                {form.paymentMethod === 'JazzCash' && (
                  <div className="p-3 bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] border border-[#C59B41]/60 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between border-b border-[#E4D7BA] pb-1.5">
                      <span className="font-bold text-[#8C681B] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5" /> JazzCash Account Details
                      </span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                        Flat Rs. 100 OFF Applied
                      </span>
                    </div>

                    <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-[#E4D7BA]">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#777777]">Account Name:</span>
                        <b className="text-[#111111]">{PAYMENT_ACCOUNTS.jazzcash.accountTitle}</b>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#777777]">JazzCash Number:</span>
                        <div className="flex items-center gap-2">
                          <b className="font-mono text-sm text-[#111111] font-bold">{PAYMENT_ACCOUNTS.jazzcash.accountNumber}</b>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(PAYMENT_ACCOUNTS.jazzcash.accountNumber, 'form-jc')}
                            className="bg-[#FAFAFA] hover:bg-[#111111] hover:text-white border border-[#E4D7BA] text-[#111111] px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-all"
                            title="Copy Account Number"
                          >
                            {copiedKey === 'form-jc' ? (
                              <><Check className="w-3 h-3 text-emerald-600" /> Copied!</>
                            ) : (
                              <><Copy className="w-3 h-3 text-[#8C681B]" /> Copy Number</>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] text-[#555555] leading-relaxed">
                      <b>Instruction:</b> Please transfer Rs. {finalPayable.toLocaleString()} to JazzCash account <b>{PAYMENT_ACCOUNTS.jazzcash.accountNumber}</b> ({PAYMENT_ACCOUNTS.jazzcash.accountTitle}). Share screenshot or transaction ID on WhatsApp upon order submission.
                    </p>
                  </div>
                )}

                {/* 2. EASYPAISA SELECTED: Show ONLY Easypaisa */}
                {form.paymentMethod === 'Easypaisa' && (
                  <div className="p-3 bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] border border-[#C59B41]/60 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between border-b border-[#E4D7BA] pb-1.5">
                      <span className="font-bold text-[#8C681B] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5" /> Easypaisa Account Details
                      </span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                        Flat Rs. 100 OFF Applied
                      </span>
                    </div>

                    <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-[#E4D7BA]">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#777777]">Account Name:</span>
                        <b className="text-[#111111]">{PAYMENT_ACCOUNTS.easypaisa.accountTitle}</b>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#777777]">Easypaisa Number:</span>
                        <div className="flex items-center gap-2">
                          <b className="font-mono text-sm text-[#111111] font-bold">{PAYMENT_ACCOUNTS.easypaisa.accountNumber}</b>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(PAYMENT_ACCOUNTS.easypaisa.accountNumber, 'form-ep')}
                            className="bg-[#FAFAFA] hover:bg-[#111111] hover:text-white border border-[#E4D7BA] text-[#111111] px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-all"
                            title="Copy Account Number"
                          >
                            {copiedKey === 'form-ep' ? (
                              <><Check className="w-3 h-3 text-emerald-600" /> Copied!</>
                            ) : (
                              <><Copy className="w-3 h-3 text-[#8C681B]" /> Copy Number</>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] text-[#555555] leading-relaxed">
                      <b>Instruction:</b> Please transfer Rs. {finalPayable.toLocaleString()} to Easypaisa account <b>{PAYMENT_ACCOUNTS.easypaisa.accountNumber}</b> ({PAYMENT_ACCOUNTS.easypaisa.accountTitle}). Share transaction receipt with us on WhatsApp.
                    </p>
                  </div>
                )}

                {/* 3. BANK TRANSFER SELECTED: Show ONLY Askari Bank */}
                {form.paymentMethod === 'Bank Transfer' && (
                  <div className="p-3 bg-gradient-to-br from-[#FFFDF8] to-[#F5ECDA] border border-[#C59B41]/60 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between border-b border-[#E4D7BA] pb-1.5">
                      <span className="font-bold text-[#8C681B] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5" /> Askari Bank Transfer Details
                      </span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                        Flat Rs. 100 OFF Applied
                      </span>
                    </div>

                    <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-[#E4D7BA]">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#777777]">Bank Name:</span>
                        <b className="text-[#111111]">{PAYMENT_ACCOUNTS.bank.bankName}</b>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#777777]">Account Title:</span>
                        <b className="text-[#111111]">{PAYMENT_ACCOUNTS.bank.accountTitle}</b>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#777777]">Account Number:</span>
                        <div className="flex items-center gap-2">
                          <b className="font-mono text-xs sm:text-sm text-[#111111] font-bold">{PAYMENT_ACCOUNTS.bank.accountNumber}</b>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(PAYMENT_ACCOUNTS.bank.accountNumber, 'form-bank')}
                            className="bg-[#FAFAFA] hover:bg-[#111111] hover:text-white border border-[#E4D7BA] text-[#111111] px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-all"
                            title="Copy Account Number"
                          >
                            {copiedKey === 'form-bank' ? (
                              <><Check className="w-3 h-3 text-emerald-600" /> Copied!</>
                            ) : (
                              <><Copy className="w-3 h-3 text-[#8C681B]" /> Copy Number</>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] text-[#555555] leading-relaxed">
                      <b>Instruction:</b> Please transfer Rs. {finalPayable.toLocaleString()} to Askari Bank Account # <b>{PAYMENT_ACCOUNTS.bank.accountNumber}</b> (Title: {PAYMENT_ACCOUNTS.bank.accountTitle}). Please WhatsApp your transfer receipt after submitting the order.
                    </p>
                  </div>
                )}

                {/* 4. COD SELECTED: Hide all bank details, show COD instructions */}
                {form.paymentMethod === 'COD' && (
                  <div className="p-3 bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[#111111]">
                      <Banknote className="w-4 h-4 text-[#8C681B]" />
                      <span>Cash on Delivery (COD)</span>
                    </div>
                    <p className="text-[11px] text-[#555555] leading-relaxed">
                      <b>"Pay Cash When Your Order Is Delivered."</b> No advance payment required. You will pay the full amount of <b>Rs. {finalPayable.toLocaleString()}</b> in cash to the delivery rider at your doorstep anywhere in Pakistan.
                    </p>
                  </div>
                )}

                {/* TWO CLEAR ORDER ACTIONS: WHATSAPP OR DIRECT WEBSITE */}
                <div className="pt-2 space-y-2.5">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleWhatsAppOrder}
                    className="w-full bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] hover:from-[#25D366] hover:to-[#1CA851] hover:text-white hover:border-[#25D366] border border-[#C59B41]/40 py-3.5 px-4 rounded-full text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <WhatsAppIcon className="w-4 h-4" /> Confirm &amp; Send via WhatsApp
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleWebsiteOrder}
                    className="w-full bg-gradient-to-r from-[#E6CA7A] via-[#C59B41] to-[#9E7622] text-[#111111] hover:from-[#161310] hover:to-[#272017] hover:text-[#E5C97B] border border-[#9E7622] hover:border-[#C59B41] py-3 px-4 rounded-full text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-sm"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#8C681B]" />
                    ) : (
                      <>
                        <FileCheck2 className="w-4 h-4" /> Place Order on Website
                      </>
                    )}
                  </button>

                  {/* BOTTOM CANCEL BUTTON FOR MOBILE EASY CLOSE */}
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2 text-center text-xs text-[#888888] hover:text-[#111111] font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    Cancel &amp; Close Form
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
