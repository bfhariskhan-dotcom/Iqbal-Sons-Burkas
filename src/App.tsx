/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, CartItem } from './types';
import { DEFAULT_PRODUCTS, DEFAULT_REVIEWS } from './data/defaultProducts';
import { db, collection, onSnapshot, fetchCollectionsFromRest, mapFirestoreDocToProduct } from './services/firebase';

import { TopBar } from './components/TopBar';
import { DesktopHeader } from './components/DesktopHeader';
import { MobileHeader, MobileBottomNav } from './components/MobileHeader';
import { Hero } from './components/Hero';
import { ShopGrid } from './components/ShopGrid';
import { ProductDetail } from './components/ProductDetail';
import { CartDrawer } from './components/CartDrawer';
import { OrderModal } from './components/OrderModal';
import { ReviewsSection } from './components/ReviewsSection';
import { BrandStorySEO } from './components/BrandStorySEO';
import { TrustStats } from './components/TrustStats';
import { AdminPortal } from './components/AdminPortal';
import { LightboxModal } from './components/LightboxModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { DeliveryLocationsSEO } from './components/DeliveryLocationsSEO';
import { CustomCursor } from './components/CustomCursor';
import { LuxuryBackgroundEffects } from './components/LuxuryBackgroundEffects';
import { 
  initPixel, 
  trackPixelEvent, 
  trackViewContent, 
  trackAddToCart, 
  trackInitiateCheckout 
} from './services/pixel';
import { applyRouteSeo, trackGaEcommerce } from './utils/seo';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  // Initialize from cached real products if available; NEVER flash dummy products
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const cached = localStorage.getItem('iqbal_sons_cached_products');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}
    return [];
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Cart state persisted to localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('iqbal_sons_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState<boolean>(false);
  const [singleBuyItem, setSingleBuyItem] = useState<{
    product: Product;
    selectedImage: string;
    qty: number;
  } | null>(null);

  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    try {
      const cached = localStorage.getItem('iqbal_sons_cached_products');
      if (cached) {
        const parsed = JSON.parse(cached);
        return !(Array.isArray(parsed) && parsed.length > 0);
      }
    } catch {}
    return true;
  });

  // Save cart
  useEffect(() => {
    try {
      localStorage.setItem('iqbal_sons_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  const applyCatalogList = (list: Product[]) => {
    if (list.length > 0) {
      setProducts(list);
      try {
        // Cache lightweight representation (first 40 items) to prevent localStorage quota issues
        const safeCache = list.slice(0, 40).map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          price: p.price,
          oldPrice: p.oldPrice,
          thumbnail: p.thumbnail,
          images: p.images.slice(0, 2),
          sortOrder: p.sortOrder,
          hidden: p.hidden
        }));
        localStorage.setItem('iqbal_sons_cached_products', JSON.stringify(safeCache));
      } catch (err) {
        console.warn('Failed to cache products:', err);
      }
    }
    setIsLoading(false);
  };

  // Initial Storefront Catalog Load via lightweight HTTPS REST (no idle WatchStream timeout)
  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      try {
        const list = await fetchCollectionsFromRest(8000);
        if (active) applyCatalogList(list);
      } catch (err: any) {
        console.warn('Catalog REST fetch notice:', err?.message || err);
        if (active) setIsLoading(false);
      }
    };
    loadCatalog();

    const handleProductsUpdated = () => {
      loadCatalog();
    };
    window.addEventListener('iqbal_products_updated', handleProductsUpdated);
    return () => {
      active = false;
      window.removeEventListener('iqbal_products_updated', handleProductsUpdated);
    };
  }, []);

  // Admin-only real-time listener (uses forced long-polling)
  useEffect(() => {
    if (currentTab !== 'admin' && currentTab !== 'dashboard') return;
    try {
      const unsub = onSnapshot(
        collection(db, 'collections'),
        (snapshot) => {
          if (!snapshot.empty) {
            const list: Product[] = [];
            snapshot.forEach((doc) => {
              list.push(mapFirestoreDocToProduct(doc.id, doc.data()));
            });
            list.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
            applyCatalogList(list);
          }
          setIsLoading(false);
        },
        (error) => {
          console.warn('Firebase admin sync notice:', error.message);
          setIsLoading(false);
        }
      );
      return () => unsub();
    } catch {
      setIsLoading(false);
    }
  }, [currentTab]);

  // Initialize Meta Pixel on app start
  useEffect(() => {
    initPixel();
  }, []);

  const getPathForTab = (tab: string): string => {
    switch (tab) {
      case 'shop':
        return '/shop';
      case 'guide':
        return '/guide';
      case 'reviews':
        return '/reviews';
      case 'delivery-locations':
        return '/delivery-locations';
      case 'admin':
      case 'dashboard':
        return '/admin';
      case 'home':
      default:
        return '/';
    }
  };

  // Sync clean URL path routing (with legacy hash redirect support)
  const syncRouteFromLocation = () => {
    const hash = window.location.hash.replace('#', '');
    const pathname = window.location.pathname.replace(/\/+$/, '') || '/';

    // Migrate legacy hash URLs cleanly to path URLs without page reload
    if (hash) {
      if (hash.startsWith('product=')) {
        const pid = hash.replace('product=', '');
        window.history.replaceState({}, '', `/product/${pid}`);
      } else if (['shop', 'reviews', 'guide', 'delivery-locations', 'admin', 'dashboard'].includes(hash)) {
        window.history.replaceState({}, '', getPathForTab(hash));
      } else if (hash === 'home') {
        window.history.replaceState({}, '', '/');
      }
    }

    const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';

    if (cleanPath === '/admin' || cleanPath === '/dashboard') {
      setCurrentTab('admin');
      setSelectedProduct(null);
      return;
    }

    if (cleanPath === '/delivery-locations') {
      setCurrentTab('delivery-locations');
      setSelectedProduct(null);
      return;
    }

    if (cleanPath.startsWith('/product/')) {
      const pid = decodeURIComponent(cleanPath.replace('/product/', ''));
      const found = products.find((p) => p.id === pid);
      if (found) {
        setSelectedProduct(found);
        setCurrentTab('product');
        trackViewContent(found);
        return;
      }
      if (isLoading || products.length === 0) {
        setSelectedProduct(null);
        setCurrentTab('product-loading');
        return;
      }
      setCurrentTab('shop');
      setSelectedProduct(null);
      return;
    }

    if (cleanPath === '/shop') {
      setCurrentTab('shop');
      setSelectedProduct(null);
    } else if (cleanPath === '/reviews') {
      setCurrentTab('reviews');
      setSelectedProduct(null);
    } else if (cleanPath === '/guide' || cleanPath === '/about') {
      setCurrentTab('guide');
      setSelectedProduct(null);
    } else {
      setCurrentTab('home');
      setSelectedProduct(null);
    }
  };

  useEffect(() => {
    syncRouteFromLocation();
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, [products]);

  // Apply complete dynamic SEO + OpenGraph + Schema.org + GA4 pageview per route
  useEffect(() => {
    applyRouteSeo({ tab: currentTab, product: selectedProduct, products });
  }, [currentTab, selectedProduct, products]);

  // Fire Meta Pixel PageView only on actual route/product view changes
  useEffect(() => {
    trackPixelEvent('PageView');
  }, [currentTab, selectedProduct?.id]);

  const navigateTo = (tab: string) => {
    setCurrentTab(tab);
    setSelectedProduct(null);
    const nextPath = getPathForTab(tab);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectProduct = (prod: Product) => {
    setSelectedProduct(prod);
    setCurrentTab('product');
    const nextPath = `/product/${encodeURIComponent(prod.id)}`;
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    trackViewContent(prod);
  };

  // Cart operations
  const handleAddToCart = (product: Product, selectedImage?: string, qty = 1) => {
    const img = selectedImage || product.thumbnail || product.images[0];
    trackAddToCart(product, qty);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id && item.image === img);
      if (existing) {
        return prev.map((item) =>
          item === existing ? { ...item, qty: item.qty + qty } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: img,
          qty
        }
      ];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (index: number, delta: number) => {
    setCart((prev) => {
      const next = [...prev];
      const newQty = next[index].qty + delta;
      if (newQty <= 0) {
        next.splice(index, 1);
      } else {
        next[index].qty = newQty;
      }
      return next;
    });
  };

  const handleRemoveFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleBuyNow = (product: Product, selectedImage?: string, qty = 1) => {
    const img = selectedImage || product.thumbnail || product.images[0];
    trackAddToCart(product, qty);
    setSingleBuyItem({ product, selectedImage: img, qty });
    setIsOrderModalOpen(true);
  };

  const handleProceedCartCheckout = () => {
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    trackInitiateCheckout(totalAmount, totalItems);
    trackGaEcommerce('begin_checkout', {
      value: totalAmount,
      items: cart.map((item) => ({ item_id: item.id, item_name: item.name, price: item.price, quantity: item.qty }))
    });
    setSingleBuyItem(null);
    setIsOrderModalOpen(true);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-[#FCFBF8] via-[#FAFAFA] to-[#F7F3EA] text-[#111111]">
      {/* Luxury Color Drip & Ambient Firefly Starlight Background */}
      <LuxuryBackgroundEffects />

      {/* Luxury Mouse Cursor Effect */}
      <CustomCursor />

      {/* Top Announcement Bar */}
      <TopBar />

      {/* Desktop Header Navigation */}
      <DesktopHeader
        currentTab={currentTab}
        onNavigate={navigateTo}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Mobile Top Header with Three-Line Menu Drawer */}
      {currentTab === 'product' && selectedProduct ? (
        <MobileHeader
          title={selectedProduct.name}
          showBack={true}
          onBack={() => navigateTo('shop')}
          currentTab={currentTab}
          onNavigate={navigateTo}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />
      ) : currentTab === 'shop' ? (
        <MobileHeader
          title="Burkas & Abayas"
          subtitle="Printed Abaya • Fancy Abaya"
          currentTab={currentTab}
          onNavigate={navigateTo}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />
      ) : currentTab === 'reviews' ? (
        <MobileHeader
          title="Client Reviews"
          subtitle="Verified Testimonials"
          currentTab={currentTab}
          onNavigate={navigateTo}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />
      ) : currentTab === 'guide' ? (
        <MobileHeader
          title="Fabric & Size Guide"
          subtitle="Korean Nida & Size Chart"
          currentTab={currentTab}
          onNavigate={navigateTo}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />
      ) : currentTab === 'delivery-locations' ? (
        <MobileHeader
          title="Delivery in 250+ Cities"
          subtitle="Nationwide Coverage"
          showBack={true}
          onBack={() => navigateTo('home')}
          currentTab={currentTab}
          onNavigate={navigateTo}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />
      ) : (currentTab === 'admin' || currentTab === 'dashboard') ? (
        <MobileHeader
          title="Admin Portal"
          subtitle="Store Owner Console"
          currentTab={currentTab}
          onNavigate={navigateTo}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />
      ) : (
        <MobileHeader
          title="Iqbal Sons Burkas"
          currentTab={currentTab}
          onNavigate={navigateTo}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />
      )}

      {/* Main Page Routing */}
      <main className="flex-1 w-full">
        {currentTab === 'delivery-locations' ? (
          <DeliveryLocationsSEO
            onBack={() => navigateTo('home')}
            onNavigateToShop={() => navigateTo('shop')}
          />
        ) : currentTab === 'product-loading' ? (
          <div className="max-w-4xl mx-auto px-4 py-20 text-center">
            <div className="w-9 h-9 border-2 border-[#C59B41] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs uppercase tracking-widest text-[#8C681B] font-bold">
              Loading Abaya Details...
            </p>
          </div>
        ) : currentTab === 'product' && selectedProduct ? (
          <ProductDetail
            product={selectedProduct}
            onBack={() => navigateTo('shop')}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onOpenLightbox={(img) => setLightboxImage(img)}
            allProducts={products}
            onSelectProduct={handleSelectProduct}
          />
        ) : currentTab === 'shop' ? (
          <div className="py-1 sm:py-2">
            <ShopGrid
              products={products}
              isLoading={isLoading}
              isHomePage={false}
              onSelectProduct={handleSelectProduct}
              onAddToCart={(p) => handleAddToCart(p, p.thumbnail || p.images[0], 1)}
              searchQuery={searchQuery}
            />
          </div>
        ) : currentTab === 'reviews' ? (
          <ReviewsSection reviews={DEFAULT_REVIEWS} />
        ) : currentTab === 'guide' ? (
          <BrandStorySEO />
        ) : (currentTab === 'admin' || currentTab === 'dashboard') ? (
          <AdminPortal products={products} />
        ) : (
          /* Home View */
          <div>
            <Hero onNavigate={navigateTo} />
            
            {/* Featured Collection Section */}
            <div className="max-w-7xl mx-auto px-1.5 sm:px-4 pt-5 sm:pt-7">
              <div className="text-center max-w-xl mx-auto mb-1 sm:mb-2 px-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8C681B] block">
                  Handcrafted Atelier
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] uppercase tracking-wider mt-1">
                  Signature Abayas
                </h2>
                <p className="text-[11px] sm:text-xs text-[#777777] mt-0.5">
                  100% real studio photoshoots of our Korean Nida, Printed &amp; Fancy Collections.
                </p>
              </div>

              <ShopGrid
                products={products}
                isLoading={isLoading}
                isHomePage={true}
                onSelectProduct={handleSelectProduct}
                onAddToCart={(p) => handleAddToCart(p, p.thumbnail || p.images[0], 1)}
                searchQuery={searchQuery}
              />
            </div>

            {/* Dynamic Counter Section - Trusted by Our Customers */}
            <TrustStats />

            {/* Live Customer Reviews Banner */}
            <ReviewsSection reviews={DEFAULT_REVIEWS} />

            {/* Modest Fashion Guide & FAQ (Strong SEO footprint) */}
            <BrandStorySEO />
          </div>
        )}
      </main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={handleProceedCartCheckout}
      />

      {/* WhatsApp Checkout Modal */}
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        cart={cart}
        singleProduct={singleBuyItem}
        onOrderSuccess={() => {
          if (!singleBuyItem) setCart([]);
        }}
      />

      {/* Image Lightbox for High-Res Zoom & Download */}
      <LightboxModal
        isOpen={!!lightboxImage}
        imageUrl={lightboxImage || ''}
        onClose={() => setLightboxImage(null)}
      />

      {/* Floating WhatsApp Action Button */}
      <FloatingWhatsApp />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        currentTab={currentTab}
        onNavigate={navigateTo}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Global Footer */}
      <Footer onNavigate={navigateTo} />
    </div>
  );
}
