import React, { useState, useEffect } from 'react';
import { Product, CustomerOrder } from '../types';
import { 
  db, 
  auth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  isAuthorizedAdmin,
  ADMIN_EMAILS,
  ADMIN_UID,
  uploadToImgBB, 
  collection, 
  onSnapshot, 
  addDoc, 
  setDoc,
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  where,
  getDocs,
  User,
  STORE_WHATSAPP,
  PAYMENT_ACCOUNTS
} from '../services/firebase';
import { WhatsAppIcon } from './BrandIcons';
import { 
  ShieldCheck, 
  ShieldAlert, 
  LogOut, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  X,
  Package,
  ShoppingBag,
  Clock,
  Phone,
  MapPin,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Activity,
  Globe,
  Share2,
  FileText,
  Lock,
  KeyRound,
  Save,
  Check,
  Loader2,
  Search,
  Filter,
  CreditCard
} from 'lucide-react';
import { 
  getStoredPixelId, 
  savePixelId, 
  trackPixelEvent, 
  DEFAULT_PIXEL_ID 
} from '../services/pixel';

interface AdminPortalProps {
  products: Product[];
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ products }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'pixel'>('products');

  // Email & Password Auth State
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Pixel settings state
  const [pixelIdInput, setPixelIdInput] = useState<string>(getStoredPixelId());
  const [pixelSavedMessage, setPixelSavedMessage] = useState<string>('');

  // Customer Orders state
  const [orders, setOrders] = useState<CustomerOrder[]>(() => {
    try {
      const deletedStored = localStorage.getItem('iqbal_sons_deleted_orders');
      const deletedSet = new Set<string>(deletedStored ? JSON.parse(deletedStored) : []);
      const stored = localStorage.getItem('iqbal_sons_orders');
      const parsed: CustomerOrder[] = stored ? JSON.parse(stored) : [];
      return parsed.filter((o) => !deletedSet.has(o.id) && !deletedSet.has(o.orderNumber));
    } catch {
      return [];
    }
  });
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);
  const [editingOrder, setEditingOrder] = useState<CustomerOrder | null>(null);
  const [isUpdatingOrder, setIsUpdatingOrder] = useState<boolean>(false);
  const [orderActionMsg, setOrderActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [orderSearchQuery, setOrderSearchQuery] = useState<string>('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Form State
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'Printed Abaya' | 'Fancy Abaya' | 'Classic Nida' | 'Daily Wear'>('Printed Abaya');
  const [price, setPrice] = useState<number | ''>('');
  const [oldPrice, setOldPrice] = useState<number | ''>('');
  const [desc, setDesc] = useState('');
  const [fabric, setFabric] = useState('');
  const [ytLink, setYtLink] = useState('');
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [uploadFiles, setUploadFiles] = useState<FileList | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const getLocalOrders = (): CustomerOrder[] => {
    try {
      const deletedStored = localStorage.getItem('iqbal_sons_deleted_orders');
      const deletedSet = new Set<string>(deletedStored ? JSON.parse(deletedStored) : []);
      const stored = localStorage.getItem('iqbal_sons_orders');
      const parsed: CustomerOrder[] = stored ? JSON.parse(stored) : [];
      return parsed.filter((o) => !deletedSet.has(o.id) && !deletedSet.has(o.orderNumber));
    } catch {
      return [];
    }
  };

  const saveLocalOrders = (orderList: CustomerOrder[]) => {
    try {
      localStorage.setItem('iqbal_sons_orders', JSON.stringify(orderList));
    } catch (e) {
      console.warn(e);
    }
  };

  // Realtime Orders Sync: Firestore + Local Storage
  useEffect(() => {
    if (!currentUser) return;

    // Load initial local orders immediately
    const initialLocal = getLocalOrders();
    if (initialLocal.length > 0) {
      setOrders(initialLocal);
    }

    const handleOrderPlacedEvent = () => {
      const refreshed = getLocalOrders();
      setOrders((prev) => {
        const mergedMap = new Map<string, CustomerOrder>();
        [...refreshed, ...prev].forEach((o) => mergedMap.set(o.orderNumber || o.id, o));
        return Array.from(mergedMap.values());
      });
    };
    window.addEventListener('iqbal_order_placed', handleOrderPlacedEvent);

    try {
      const unsub = onSnapshot(collection(db, 'orders'), (snapshot) => {
        const deletedStored = localStorage.getItem('iqbal_sons_deleted_orders');
        const deletedSet = new Set<string>(deletedStored ? JSON.parse(deletedStored) : []);

        const firestoreList: CustomerOrder[] = [];
        snapshot.forEach((doc) => {
          const d = doc.data() as any;
          const orderNum = d.orderNumber || doc.id.slice(0, 8).toUpperCase();
          if (deletedSet.has(doc.id) || deletedSet.has(orderNum)) {
            return; // Skip permanently deleted orders
          }
          firestoreList.push({
            id: doc.id,
            orderNumber: orderNum,
            customerName: d.customerName || 'Customer',
            phone: d.phone || '',
            city: d.city || '',
            address: d.address || '',
            paymentMethod: d.paymentMethod || 'COD',
            instructions: d.instructions || '',
            items: Array.isArray(d.items) ? d.items : [],
            totalAmount: Number(d.totalAmount) || 0,
            source: d.source || 'website',
            status: d.status || 'pending',
            createdAt: d.createdAt || new Date().toISOString()
          });
        });

        const currentLocal = getLocalOrders();
        const mergedMap = new Map<string, CustomerOrder>();
        
        // Populate from local storage first
        currentLocal.forEach((o) => {
          const key = o.orderNumber || o.id;
          mergedMap.set(key, o);
        });
        
        // Then merge/overwrite with fresh Firestore items
        firestoreList.forEach((o) => {
          const key = o.orderNumber || o.id;
          mergedMap.set(key, o);
        });

        const merged = Array.from(mergedMap.values());
        merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(merged);
        saveLocalOrders(merged);
        setOrdersLoading(false);
      }, (err) => {
        console.warn('Orders Firestore sync fallback to local:', err);
        setOrders(getLocalOrders());
        setOrdersLoading(false);
      });

      return () => {
        unsub();
        window.removeEventListener('iqbal_order_placed', handleOrderPlacedEvent);
      };
    } catch (e) {
      console.warn('Orders sync error:', e);
      setOrders(getLocalOrders());
      setOrdersLoading(false);
    }
  }, [currentUser]);

  const handleEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput.trim()) {
      setLoginError('Please enter both email and password.');
      return;
    }

    try {
      setIsSigningIn(true);
      setLoginError('');
      const res = await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput.trim());
      setCurrentUser(res.user);
    } catch (err: any) {
      console.error(err);
      let msg = 'Failed to sign in. Please verify your credentials.';
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password. Please try again.';
      } else if (err.code === 'auth/user-not-found') {
        msg = 'No account found with this email in Firebase.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many attempts. Please try again later.';
      }
      setLoginError(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
    } catch (err: any) {
      alert(err.message || 'Sign out failed');
    }
  };

  const isAuthorized = !!currentUser && isAuthorizedAdmin(currentUser);

  const handleStartEdit = (p: Product) => {
    setEditId(p.id);
    setName(p.name);
    setCategory((p.category as any) || 'Printed Abaya');
    setPrice(p.price);
    setOldPrice(p.oldPrice || Math.round(p.price * 1.2));
    setDesc(p.desc || '');
    setFabric(p.fabric || '');
    setYtLink(p.ytLink || '');
    setExistingImages(p.images || [p.thumbnail]);
    setUploadFiles(null);
    setActiveTab('products');
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleRemoveExistingImage = (idx: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleToggleHide = async (p: Product) => {
    try {
      const ref = doc(db, 'collections', p.id);
      await updateDoc(ref, { hidden: !p.hidden });
      window.dispatchEvent(new Event('iqbal_products_updated'));
    } catch (err: any) {
      alert(err.message || 'Error updating product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this design permanently?')) return;
    try {
      await deleteDoc(doc(db, 'collections', id));
      window.dispatchEvent(new Event('iqbal_products_updated'));
    } catch (err: any) {
      alert(err.message || 'Error deleting product');
    }
  };

  // Sync Order Updates across React state, LocalStorage, and Firebase Firestore
  const syncOrderUpdate = async (targetOrder: CustomerOrder, updatedFields: Partial<CustomerOrder>) => {
    const updatedOrder: CustomerOrder = {
      ...targetOrder,
      ...updatedFields
    };

    // 1. Immediately update React state for instant UI response
    setOrders((prev) =>
      prev.map((o) =>
        (o.id === targetOrder.id || o.orderNumber === targetOrder.orderNumber) ? updatedOrder : o
      )
    );

    // 2. Immediately persist to Local Storage
    try {
      const currentLocal = getLocalOrders();
      let found = false;
      const updatedLocal = currentLocal.map((o) => {
        if (o.id === targetOrder.id || o.orderNumber === targetOrder.orderNumber) {
          found = true;
          return updatedOrder;
        }
        return o;
      });
      if (!found) {
        updatedLocal.unshift(updatedOrder);
      }
      saveLocalOrders(updatedLocal);
    } catch (err) {
      console.warn('Local storage update warning:', err);
    }

    // 3. Persist to Firestore with comprehensive fallback keys
    const updatePromises: Promise<any>[] = [];

    // Attempt A: By targetOrder.id
    if (targetOrder.id) {
      updatePromises.push(
        setDoc(doc(db, 'orders', targetOrder.id), updatedFields, { merge: true }).catch((err) =>
          console.warn('Firestore setDoc by id error:', err)
        )
      );
    }

    // Attempt B: By targetOrder.orderNumber (if different from id)
    if (targetOrder.orderNumber && targetOrder.orderNumber !== targetOrder.id) {
      updatePromises.push(
        setDoc(doc(db, 'orders', targetOrder.orderNumber), updatedFields, { merge: true }).catch((err) =>
          console.warn('Firestore setDoc by orderNumber error:', err)
        )
      );
    }

    // Attempt C: Search all docs in orders collection where orderNumber matches
    if (targetOrder.orderNumber) {
      try {
        const q = query(collection(db, 'orders'), where('orderNumber', '==', targetOrder.orderNumber));
        const snap = await getDocs(q);
        snap.forEach((d) => {
          updatePromises.push(
            setDoc(doc(db, 'orders', d.id), updatedFields, { merge: true }).catch((err) =>
              console.warn('Firestore query setDoc error on doc', d.id, err)
            )
          );
        });
      } catch (qErr) {
        console.warn('Query lookup warning:', qErr);
      }
    }

    await Promise.all(updatePromises);
  };

  // Sync Order Deletion across React state, LocalStorage, and Firebase Firestore
  const syncOrderDelete = async (targetOrder: CustomerOrder) => {
    const targetId = targetOrder.id;
    const targetNum = targetOrder.orderNumber;

    // 1. Add to permanent deleted blacklist in localStorage so it never resurrects
    try {
      const deletedStored = localStorage.getItem('iqbal_sons_deleted_orders');
      const deletedList: string[] = deletedStored ? JSON.parse(deletedStored) : [];
      if (targetNum && !deletedList.includes(targetNum)) deletedList.push(targetNum);
      if (targetId && !deletedList.includes(targetId)) deletedList.push(targetId);
      localStorage.setItem('iqbal_sons_deleted_orders', JSON.stringify(deletedList));
    } catch (e) {
      console.warn(e);
    }

    // 2. Instantly remove from React state
    setOrders((prev) => prev.filter((o) => o.id !== targetId && o.orderNumber !== targetNum));

    // 3. Instantly remove from Local Storage
    try {
      const currentLocal = getLocalOrders();
      const filtered = currentLocal.filter((o) => o.id !== targetId && o.orderNumber !== targetNum);
      saveLocalOrders(filtered);
    } catch (e) {
      console.warn(e);
    }

    // 4. Delete from Firestore
    const deletePromises: Promise<any>[] = [];

    if (targetId) {
      deletePromises.push(
        deleteDoc(doc(db, 'orders', targetId)).catch((err) =>
          console.warn('Firestore deleteDoc by id error:', err)
        )
      );
    }

    if (targetNum && targetNum !== targetId) {
      deletePromises.push(
        deleteDoc(doc(db, 'orders', targetNum)).catch((err) =>
          console.warn('Firestore deleteDoc by orderNum error:', err)
        )
      );
    }

    if (targetNum) {
      try {
        const q = query(collection(db, 'orders'), where('orderNumber', '==', targetNum));
        const snap = await getDocs(q);
        snap.forEach((d) => {
          deletePromises.push(
            deleteDoc(doc(db, 'orders', d.id)).catch((err) =>
              console.warn('Firestore query deleteDoc error on doc', d.id, err)
            )
          );
        });
      } catch (qErr) {
        console.warn('Query lookup warning for delete:', qErr);
      }
    }

    await Promise.all(deletePromises);
  };

  const handleUpdateOrderStatus = async (targetOrder: CustomerOrder, newStatus: CustomerOrder['status']) => {
    try {
      await syncOrderUpdate(targetOrder, { status: newStatus });
      setOrderActionMsg({ 
        type: 'success', 
        text: `Order #${targetOrder.orderNumber} status changed to ${newStatus.toUpperCase()}` 
      });
      setTimeout(() => setOrderActionMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
      setOrderActionMsg({ 
        type: 'error', 
        text: err.message || 'Failed to update order status' 
      });
    }
  };

  const handleUpdatePaymentStatus = async (targetOrder: CustomerOrder, newPaymentStatus: CustomerOrder['paymentStatus']) => {
    try {
      await syncOrderUpdate(targetOrder, { paymentStatus: newPaymentStatus });
      setOrderActionMsg({ 
        type: 'success', 
        text: `Order #${targetOrder.orderNumber} payment marked as ${newPaymentStatus?.toUpperCase()}` 
      });
      setTimeout(() => setOrderActionMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
      setOrderActionMsg({ 
        type: 'error', 
        text: err.message || 'Failed to update payment status' 
      });
    }
  };

  const handleDeleteOrder = async (targetOrder: CustomerOrder) => {
    if (!window.confirm(`Are you sure you want to permanently delete Order #${targetOrder.orderNumber} for "${targetOrder.customerName}"? This action cannot be undone.`)) {
      return;
    }
    try {
      await syncOrderDelete(targetOrder);
      setOrderActionMsg({ 
        type: 'success', 
        text: `Order #${targetOrder.orderNumber} deleted permanently.` 
      });
      setTimeout(() => setOrderActionMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
      setOrderActionMsg({ 
        type: 'error', 
        text: err.message || 'Error deleting order record' 
      });
    }
  };

  const handleSaveOrderEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;

    if (!editingOrder.customerName.trim() || !editingOrder.phone.trim()) {
      alert('Customer Name and Phone number are required.');
      return;
    }

    setIsUpdatingOrder(true);
    setOrderActionMsg(null);

    try {
      await syncOrderUpdate(editingOrder, {
        customerName: editingOrder.customerName.trim(),
        phone: editingOrder.phone.trim(),
        city: editingOrder.city.trim(),
        address: editingOrder.address.trim(),
        paymentMethod: editingOrder.paymentMethod,
        paymentStatus: editingOrder.paymentStatus || 'Unpaid',
        status: editingOrder.status,
        totalAmount: Number(editingOrder.totalAmount) || 0,
        instructions: editingOrder.instructions || '',
        items: editingOrder.items
      });

      setOrderActionMsg({ 
        type: 'success', 
        text: `Order #${editingOrder.orderNumber} updated successfully and saved to database.` 
      });

      setTimeout(() => {
        setEditingOrder(null);
        setOrderActionMsg(null);
      }, 1200);
    } catch (err: any) {
      console.error(err);
      setOrderActionMsg({ 
        type: 'error', 
        text: err.message || 'Failed to save order modifications.' 
      });
    } finally {
      setIsUpdatingOrder(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || price === '') {
      return alert('Product Name and Price are mandatory.');
    }

    if (!editId && (!uploadFiles || uploadFiles.length === 0) && existingImages.length === 0) {
      return alert('At least one product image is required.');
    }

    setIsSaving(true);
    setStatusMsg('Uploading photos to CDN & saving to Firestore...');

    try {
      const uploadedUrls: string[] = [...existingImages];

      if (uploadFiles && uploadFiles.length > 0) {
        for (let i = 0; i < uploadFiles.length; i++) {
          const url = await uploadToImgBB(uploadFiles[i]);
          uploadedUrls.push(url);
        }
      }

      const payload: any = {
        name,
        category,
        price: Number(price),
        oldPrice: oldPrice ? Number(oldPrice) : Math.round(Number(price) * 1.2),
        desc,
        fabric: fabric || 'Original Korean Nida',
        ytLink,
        images: uploadedUrls,
        thumbnail: uploadedUrls[0] || '',
        updatedAt: new Date().toISOString()
      };

      if (editId) {
        await updateDoc(doc(db, 'collections', editId), payload);
        setStatusMsg('Product updated successfully!');
      } else {
        payload.sortOrder = products.length + 1;
        payload.hidden = false;
        payload.createdAt = new Date().toISOString();
        await addDoc(collection(db, 'collections'), payload);
        setStatusMsg('New product published successfully!');
      }
      window.dispatchEvent(new Event('iqbal_products_updated'));

      // Reset form
      setEditId(null);
      setName('');
      setPrice('');
      setOldPrice('');
      setDesc('');
      setFabric('');
      setYtLink('');
      setExistingImages([]);
      setUploadFiles(null);
    } catch (err: any) {
      alert('Error saving product: ' + err.message);
    } finally {
      setIsSaving(false);
      setTimeout(() => setStatusMsg(''), 3000);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-white border border-[#E4D7BA] rounded-3xl">
        <div className="w-8 h-8 border-2 border-[#C59B41] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs text-[#777777] uppercase tracking-wider font-medium">Checking Owner Authorization...</p>
      </div>
    );
  }

  // Direct Email & Password Firebase Authentication
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto my-12 md:my-20 px-4">
        <div className="bg-white border border-[#E4D7BA] rounded-3xl p-6 md:p-10 shadow-lg">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] flex items-center justify-center mx-auto mb-4 border border-[#C59B41]/45 shadow-md">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <h2 className="font-serif text-2xl md:text-3xl font-bold text-[#111111] uppercase tracking-wider mb-2 text-center">
            Store Owner Sign In
          </h2>
          
          <p className="text-xs text-[#666666] leading-relaxed mb-6 text-center">
            Sign in with your administrator email &amp; password credentials.
          </p>

          <form onSubmit={handleEmailPasswordLogin} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                Owner Email Address
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter admin email address"
                className="w-full bg-[#FAFAFA] border border-[#E4D7BA] focus:border-[#C59B41] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full bg-[#FAFAFA] border border-[#E4D7BA] focus:border-[#C59B41] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] outline-none"
              />
            </div>

            {loginError && (
              <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-xl font-medium text-center">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSigningIn}
              className="w-full bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 hover:from-[#E6CA7A] hover:via-[#C59B41] hover:to-[#9E7622] hover:text-[#111111] py-3.5 px-6 rounded-full text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
            >
              {isSigningIn ? 'Signing In...' : 'Sign In to Owner Portal'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Signed in but unauthorized email
  if (!isAuthorized) {
    return (
      <div className="max-w-md mx-auto my-12 md:my-20 px-4">
        <div className="bg-white border border-red-200 rounded-3xl p-6 md:p-8 text-center shadow-md">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-200">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <h2 className="font-serif text-xl font-bold text-[#111111] uppercase tracking-wider mb-2">
            Access Restricted
          </h2>
          
          <p className="text-xs text-[#666666] leading-relaxed mb-4">
            You are signed in as <b className="text-[#111111]">{currentUser.email || currentUser.uid}</b>. This account is not registered as an authorized store administrator for Iqbal Sons Burkas.
          </p>

          <button
            onClick={handleSignOut}
            className="w-full bg-[#111111] text-[#C59B41] hover:bg-red-600 hover:text-white py-3 rounded-full text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out & Switch Account
          </button>
        </div>
      </div>
    );
  }

  // Authorized Admin Dashboard
  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 md:py-8 w-full overflow-x-hidden">
      {/* Top Admin Status Bar */}
      <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl p-4 md:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs mb-6">
        <div className="flex items-center gap-3">
          {currentUser.photoURL ? (
            <img src={currentUser.photoURL} alt="Admin" className="w-11 h-11 rounded-full border border-[#C59B41] p-0.5 object-cover" />
          ) : (
            <div className="w-11 h-11 rounded-full bg-[#111111] text-[#C59B41] font-bold flex items-center justify-center">
              IS
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-base sm:text-lg font-bold text-[#111111] uppercase tracking-wider">
                Store Owner Portal
              </h2>
              <span className="bg-green-100 text-green-800 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                Authorized
              </span>
            </div>
            <span className="text-[11px] text-[#777777] break-all">
              {currentUser.email || `UID: ${currentUser.uid.slice(0, 10)}...`}
            </span>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-full font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>

      {/* TABS: Responsive 3-Tab Stack on Mobile / 3-Column Grid on Desktop (Zero Horizontal Spacing Overflow) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full mb-6 border-b border-[#E4D7BA] pb-4">
        <button
          onClick={() => setActiveTab('products')}
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'products'
              ? 'bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 shadow-sm'
              : 'bg-white text-[#777777] border border-[#E4D7BA] hover:text-[#111111]'
          }`}
        >
          <Package className="w-4 h-4 flex-none" /> Inventory Catalog ({products.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer relative ${
            activeTab === 'orders'
              ? 'bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 shadow-sm'
              : 'bg-white text-[#777777] border border-[#E4D7BA] hover:text-[#111111]'
          }`}
        >
          <ShoppingBag className="w-4 h-4 flex-none" /> Customer Orders ({orders.length})
          {orders.some((o) => o.status === 'pending') && (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse flex-none"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('pixel')}
          className={`w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'pixel'
              ? 'bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 shadow-sm'
              : 'bg-white text-[#777777] border border-[#E4D7BA] hover:text-[#111111]'
          }`}
        >
          <Activity className="w-4 h-4 flex-none" /> Meta Pixel &amp; SEO Setup
        </button>
      </div>

      {/* TAB CONTENT: CUSTOMER ORDERS */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm">
          {/* Notification Toast Banner */}
          {orderActionMsg && (
            <div
              className={`mb-5 p-3.5 rounded-xl text-xs flex items-center gap-2.5 border transition-all animate-fadeIn ${
                orderActionMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-red-50 text-red-800 border-red-200'
              }`}
            >
              {orderActionMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-none" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-none" />
              )}
              <span className="font-medium">{orderActionMsg.text}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-[#E4D7BA] gap-2">
            <div>
              <h3 className="font-serif text-lg md:text-xl font-bold text-[#111111] uppercase tracking-wider">
                Customer Orders Received
              </h3>
              <p className="text-[11px] text-[#777777] mt-0.5">
                Orders saved via WhatsApp &amp; Website checkout sync here in real time. Edit details, change status, or delete records below.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-[#FAF8F2] border border-[#E4D7BA] text-[#8C681B] px-3 py-1 rounded-full whitespace-nowrap">
                {orders.length} Total Orders
              </span>
            </div>
          </div>

          {/* Search & Status Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]" />
              <input
                type="text"
                value={orderSearchQuery}
                onChange={(e) => setOrderSearchQuery(e.target.value)}
                placeholder="Search by customer, phone, city, or order #..."
                className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#C59B41] text-[#111111]"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
              {(['all', 'pending', 'confirmed', 'dispatched', 'delivered', 'completed', 'cancelled'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-all ${
                    orderStatusFilter === st
                      ? 'bg-[#111111] text-[#C59B41] shadow-2xs'
                      : 'bg-[#FAFAFA] text-[#777777] border border-[#E4D7BA] hover:text-[#111111]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {ordersLoading ? (
            <div className="text-center py-12">
              <div className="w-7 h-7 border-2 border-[#C59B41] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs text-[#777777]">Loading customer orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 bg-[#FAFAFA] rounded-2xl border border-[#E4D7BA] p-6">
              <ShoppingBag className="w-12 h-12 text-[#C59B41] mx-auto mb-3" />
              <h4 className="font-serif text-base font-bold text-[#111111] uppercase tracking-wider">
                No Orders Yet
              </h4>
              <p className="text-xs text-[#777777] mt-1 max-w-sm mx-auto">
                Customer orders placed on the website or confirmed via WhatsApp will appear here automatically.
              </p>
            </div>
          ) : (() => {
            const filteredOrders = orders.filter((o) => {
              const matchesFilter = orderStatusFilter === 'all' || o.status === orderStatusFilter;
              if (!matchesFilter) return false;
              if (!orderSearchQuery.trim()) return true;
              const q = orderSearchQuery.toLowerCase();
              return (
                (o.orderNumber && o.orderNumber.toLowerCase().includes(q)) ||
                (o.customerName && o.customerName.toLowerCase().includes(q)) ||
                (o.phone && o.phone.toLowerCase().includes(q)) ||
                (o.city && o.city.toLowerCase().includes(q)) ||
                (o.address && o.address.toLowerCase().includes(q))
              );
            });

            if (filteredOrders.length === 0) {
              return (
                <div className="text-center py-12 bg-[#FAFAFA] rounded-2xl border border-[#E4D7BA] p-6">
                  <p className="text-xs text-[#777777]">No orders match the selected search or status filter.</p>
                  <button
                    onClick={() => {
                      setOrderSearchQuery('');
                      setOrderStatusFilter('all');
                    }}
                    className="mt-3 text-xs font-bold text-[#C59B41] underline cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              );
            }

            return (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id || order.orderNumber}
                    className="bg-[#FAFAFA] border border-[#E4D7BA] rounded-2xl p-4 md:p-5 shadow-2xs hover:border-[#C59B41] transition-all"
                  >
                    {/* Top order summary header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E4D7BA] pb-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-[#111111] bg-white px-2 py-0.5 rounded-md border border-[#E4D7BA]">
                            #{order.orderNumber}
                          </span>
                          <span
                            className={`text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                              order.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                : order.status === 'delivered'
                                ? 'bg-green-100 text-green-800 border-green-200'
                                : order.status === 'dispatched'
                                ? 'bg-blue-100 text-blue-800 border-blue-200'
                                : order.status === 'confirmed'
                                ? 'bg-purple-100 text-purple-800 border-purple-200'
                                : order.status === 'cancelled'
                                ? 'bg-red-100 text-red-800 border-red-200'
                                : 'bg-amber-100 text-amber-800 border-amber-200'
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-[10px] text-[#777777] bg-white px-2 py-0.5 rounded-md border border-[#E4D7BA]">
                            via {order.source === 'whatsapp' ? 'WhatsApp' : 'Website'}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#888888] mt-1 block">
                          Received on: {new Date(order.createdAt).toLocaleString('en-PK')}
                        </span>
                      </div>

                      <div className="text-right flex items-center justify-between sm:justify-end gap-3">
                        <div>
                          <span className="text-[10px] text-[#777777] uppercase block">Total Amount</span>
                          <span className="font-serif text-base font-bold text-[#C59B41]">
                            Rs {order.totalAmount.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Customer Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mb-3.5 bg-white p-3 rounded-xl border border-[#E4D7BA]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-[#111111]">
                          <span>Customer:</span> {order.customerName}
                        </div>
                        <div className="flex items-center gap-1.5 text-[#555555]">
                          <Phone className="w-3.5 h-3.5 text-[#C59B41]" />
                          <span>{order.phone}</span>
                          <a
                            href={`https://wa.me/${order.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Assalam o Alaikum ${order.customerName}! We received your order #${order.orderNumber} at Iqbal Sons Burkas.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-2 text-[10px] bg-[#25D366] text-white px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1 hover:opacity-90"
                          >
                            <WhatsAppIcon className="w-3 h-3" /> Chat
                          </a>
                        </div>
                        <div className="text-[11px] text-[#777777] flex items-center gap-1.5 flex-wrap">
                          <span>Payment: <b>{order.paymentMethod}</b></span>
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                            order.paymentStatus === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.paymentStatus === 'Awaiting Verification'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {order.paymentStatus || (order.paymentMethod === 'COD' ? 'Unpaid' : 'Awaiting Verification')}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-start gap-1.5 text-[#555555]">
                          <MapPin className="w-3.5 h-3.5 text-[#C59B41] mt-0.5 flex-none" />
                          <span><b>{order.city}</b>: {order.address}</span>
                        </div>
                        {order.instructions && order.instructions !== 'None' && (
                          <div className="text-[10px] text-[#888888] italic">
                            Notes: {order.instructions}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Purchased Items with Exact Photo Confirmation */}
                    <div className="mb-3.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block mb-1.5">
                        Ordered Design Photos:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex items-center gap-2.5 bg-white p-2 rounded-xl border border-[#E4D7BA]">
                            {it.image ? (
                              <img
                                src={it.image}
                                alt={it.name}
                                className="w-12 h-14 rounded-lg object-cover border border-[#E4D7BA] flex-none bg-[#FAFAFA]"
                              />
                            ) : (
                              <div className="w-12 h-14 rounded-lg bg-[#FAF8F2] border border-[#E4D7BA] flex items-center justify-center text-[9px] text-[#999999] flex-none">
                                No Photo
                              </div>
                            )}
                            <div className="min-w-0 flex-1 text-xs">
                              <b className="text-[11px] text-[#111111] truncate block">{it.name}</b>
                              <span className="text-[10px] text-[#777777]">
                                Qty: {it.qty} × Rs {it.price.toLocaleString()}
                              </span>
                            </div>
                            {it.image && (
                              <a
                                href={it.image}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#C59B41] hover:text-[#111111] p-1"
                                title="View Full Resolution Photo"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions: Status Dropdown, Payment Status, Edit Button, Delete Button */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2.5 border-t border-[#E4D7BA] gap-2.5 text-xs">
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase text-[#777777]">Order:</span>
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order, e.target.value as any)}
                            className="bg-white border border-[#E4D7BA] rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-[#C59B41] cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="dispatched">Dispatched</option>
                            <option value="delivered">Delivered</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase text-[#777777]">Payment:</span>
                          <select
                            value={order.paymentStatus || (order.paymentMethod === 'COD' ? 'Unpaid' : 'Awaiting Verification')}
                            onChange={(e) => handleUpdatePaymentStatus(order, e.target.value as any)}
                            className={`border rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none cursor-pointer ${
                              order.paymentStatus === 'Paid'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : order.paymentStatus === 'Awaiting Verification'
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-white text-[#555555] border-[#E4D7BA]'
                            }`}
                          >
                            <option value="Unpaid">Unpaid</option>
                            <option value="Awaiting Verification">Awaiting Verification</option>
                            <option value="Paid">Paid</option>
                            <option value="Refunded">Refunded</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setEditingOrder(JSON.parse(JSON.stringify(order)))}
                          className="text-[#111111] hover:text-[#C59B41] bg-white border border-[#E4D7BA] hover:border-[#C59B41] px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#C59B41]" /> Edit Order
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order)}
                          className="text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* EDIT ORDER MODAL */}
          {editingOrder && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
              <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#E4D7BA] overflow-hidden">
                {/* Modal Header */}
                <div className="px-5 py-4 border-b border-[#E4D7BA] flex items-center justify-between bg-[#FAF8F2]">
                  <div className="flex items-center gap-2.5">
                    <Edit3 className="w-4 h-4 text-[#C59B41]" />
                    <div>
                      <h3 className="font-serif text-base font-bold text-[#111111] uppercase tracking-wider">
                        Edit Order #{editingOrder.orderNumber}
                      </h3>
                      <p className="text-[10px] text-[#777777]">
                        Changes are saved immediately to both Firebase and local database.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingOrder(null)}
                    className="text-[#888888] hover:text-[#111111] p-1.5 rounded-lg hover:bg-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Body Form */}
                <form onSubmit={handleSaveOrderEdit} className="p-5 overflow-y-auto space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                        Customer Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingOrder.customerName}
                        onChange={(e) => setEditingOrder({ ...editingOrder, customerName: e.target.value })}
                        className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B41]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingOrder.phone}
                        onChange={(e) => setEditingOrder({ ...editingOrder, phone: e.target.value })}
                        className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B41]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                        City / Destination *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingOrder.city}
                        onChange={(e) => setEditingOrder({ ...editingOrder, city: e.target.value })}
                        className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B41]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                        Payment Mode
                      </label>
                      <select
                        value={editingOrder.paymentMethod}
                        onChange={(e) => setEditingOrder({ ...editingOrder, paymentMethod: e.target.value })}
                        className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B41] cursor-pointer"
                      >
                        <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                        <option value="JazzCash">JazzCash</option>
                        <option value="Easypaisa">Easypaisa</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                        Order Status
                      </label>
                      <select
                        value={editingOrder.status}
                        onChange={(e) => setEditingOrder({ ...editingOrder, status: e.target.value as any })}
                        className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#C59B41] cursor-pointer"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="delivered">Delivered</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                        Payment Status
                      </label>
                      <select
                        value={editingOrder.paymentStatus || 'Unpaid'}
                        onChange={(e) => setEditingOrder({ ...editingOrder, paymentStatus: e.target.value as any })}
                        className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#C59B41] cursor-pointer"
                      >
                        <option value="Unpaid">Unpaid</option>
                        <option value="Awaiting Verification">Awaiting Verification</option>
                        <option value="Paid">Paid</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                        Total Order Amount (Rs) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={editingOrder.totalAmount}
                        onChange={(e) => setEditingOrder({ ...editingOrder, totalAmount: Number(e.target.value) || 0 })}
                        className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs font-bold text-[#C59B41] focus:outline-none focus:border-[#C59B41]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                      Complete Delivery Address
                    </label>
                    <textarea
                      rows={2}
                      value={editingOrder.address}
                      onChange={(e) => setEditingOrder({ ...editingOrder, address: e.target.value })}
                      className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B41]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                      Special Notes / Delivery Instructions
                    </label>
                    <input
                      type="text"
                      value={editingOrder.instructions || ''}
                      onChange={(e) => setEditingOrder({ ...editingOrder, instructions: e.target.value })}
                      placeholder="e.g. Call before delivery, handle with care"
                      className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B41]"
                    />
                  </div>

                  {/* Ordered Items Editable List */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                        Ordered Items ({editingOrder.items.length})
                      </label>
                    </div>
                    <div className="space-y-2 border border-[#E4D7BA] rounded-xl p-3 bg-[#FAFAFA]">
                      {editingOrder.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-[#E4D7BA]">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-10 h-12 object-cover rounded-md border border-[#E4D7BA] flex-none"
                            />
                          ) : (
                            <div className="w-10 h-12 rounded-md bg-[#FAF8F2] border border-[#E4D7BA] flex items-center justify-center text-[8px] text-[#999999] flex-none">
                              No Pic
                            </div>
                          )}
                          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => {
                                const updatedItems = [...editingOrder.items];
                                updatedItems[idx] = { ...item, name: e.target.value };
                                setEditingOrder({ ...editingOrder, items: updatedItems });
                              }}
                              placeholder="Item Name"
                              className="bg-[#FAFAFA] border border-[#E4D7BA] rounded-md px-2 py-1 text-xs"
                            />
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-[#777777]">Qty:</span>
                              <input
                                type="number"
                                min="1"
                                value={item.qty}
                                onChange={(e) => {
                                  const newQty = Math.max(1, parseInt(e.target.value) || 1);
                                  const updatedItems = [...editingOrder.items];
                                  updatedItems[idx] = { ...item, qty: newQty };
                                  const newTotal = updatedItems.reduce((acc, curr) => acc + curr.price * curr.qty, 0);
                                  setEditingOrder({ ...editingOrder, items: updatedItems, totalAmount: newTotal });
                                }}
                                className="w-16 bg-[#FAFAFA] border border-[#E4D7BA] rounded-md px-2 py-1 text-xs"
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-[#777777]">Rs:</span>
                              <input
                                type="number"
                                min="0"
                                value={item.price}
                                onChange={(e) => {
                                  const newPrice = Math.max(0, parseInt(e.target.value) || 0);
                                  const updatedItems = [...editingOrder.items];
                                  updatedItems[idx] = { ...item, price: newPrice };
                                  const newTotal = updatedItems.reduce((acc, curr) => acc + curr.price * curr.qty, 0);
                                  setEditingOrder({ ...editingOrder, items: updatedItems, totalAmount: newTotal });
                                }}
                                className="w-24 bg-[#FAFAFA] border border-[#E4D7BA] rounded-md px-2 py-1 text-xs font-bold text-[#C59B41]"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Modal Action Buttons */}
                  <div className="pt-3 border-t border-[#E4D7BA] flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setEditingOrder(null)}
                      className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-[#777777] hover:text-[#111111] bg-[#FAFAFA] border border-[#E4D7BA] cursor-pointer"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isUpdatingOrder}
                      className="px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-[#111111] bg-gradient-to-r from-[#E6CA7A] via-[#C59B41] to-[#9E7622] hover:from-[#161310] hover:to-[#272017] hover:text-[#E5C97B] shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
                    >
                      {isUpdatingOrder ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" /> Save Order Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: PRODUCTS INVENTORY */}
      {activeTab === 'products' && (
        <div className="space-y-8">
          {/* Main Form: Add / Edit Product */}
          <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E4D7BA]">
              <h3 className="font-serif text-lg md:text-xl font-bold text-[#111111] uppercase tracking-wider flex items-center gap-2">
                {editId ? <Edit3 className="w-4 h-4 text-[#C59B41]" /> : <Plus className="w-4 h-4 text-[#C59B41]" />}
                {editId ? 'Edit Product Item' : 'Add New Abaya Design'}
              </h3>

              {editId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditId(null);
                    setName('');
                    setPrice('');
                    setOldPrice('');
                    setDesc('');
                    setFabric('');
                    setExistingImages([]);
                  }}
                  className="text-[10px] uppercase font-bold text-[#777777] hover:text-[#111111] bg-[#FAFAFA] border border-[#E4D7BA] px-3 py-1 rounded-full cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    Abaya Design / Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Royal Black Zari Farasha Abaya"
                    className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#C59B41]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#C59B41]"
                  >
                    <option value="Printed Abaya">Printed Abaya</option>
                    <option value="Fancy Abaya">Fancy Abaya</option>
                    <option value="Classic Nida">Classic Nida Abaya</option>
                    <option value="Daily Wear">Daily Wear Abaya</option>
                    <option value="Classic Burkas">Classic Burka</option>
                    <option value="Modern Burkas">Modern Burka</option>
                    <option value="Luxury Abaya">Luxury Abaya</option>
                    <option value="Bridal Abaya">Bridal Abaya & Kaftan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    Selling Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 4850"
                    className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#C59B41]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block mb-1">
                    Original Price (Strikethrough)
                  </label>
                  <input
                    type="number"
                    value={oldPrice}
                    onChange={(e) => setOldPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 5850"
                    className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#C59B41]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    Fabric Specification
                  </label>
                  <input
                    type="text"
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value)}
                    placeholder="e.g. Original Korean Nida"
                    className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#C59B41]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                  Product Description & Details
                </label>
                <textarea
                  rows={3}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Provide information on stone work, embroidery, sleeves cut, sheila included..."
                  className="w-full bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#C59B41]"
                />
              </div>

              {/* Existing Images preview */}
              {existingImages.length > 0 && (
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                    Current Photos ({existingImages.length})
                  </label>
                  <div className="flex gap-2.5 overflow-x-auto pb-2">
                    {existingImages.map((img, idx) => (
                      <div key={idx} className="relative w-16 h-20 rounded-xl overflow-hidden border border-[#E4D7BA] flex-none">
                        <img src={img} alt="Current design" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveExistingImage(idx)}
                          className="absolute top-1 right-1 bg-red-600 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px] cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* File upload */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                  Upload New High-Res Photos (Auto-Hosted on ImgBB CDN)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setUploadFiles(e.target.files)}
                  className="w-full text-xs text-[#555555] file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#111111] file:text-[#C59B41] hover:file:bg-[#C59B41] hover:file:text-[#111111] file:cursor-pointer bg-[#FAFAFA] p-2 rounded-xl border border-[#E4D7BA]"
                />
              </div>

              {statusMsg && (
                <div className="text-xs text-[#8C681B] font-semibold bg-[#FAFAFA] p-3 rounded-xl text-center border border-[#E4D7BA] animate-fadeIn">
                  {statusMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="w-full bg-gradient-to-r from-[#E6CA7A] via-[#C59B41] to-[#9E7622] text-[#111111] hover:from-[#161310] hover:via-[#272017] hover:to-[#111111] hover:text-[#E5C97B] border border-[#9E7622] hover:border-[#C59B41] py-3.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50 shadow-md"
              >
                {isSaving ? 'Uploading Photos & Publishing...' : editId ? 'Save Changes to Firestore' : 'Publish Product to Live Store'}
              </button>
            </form>
          </div>

          {/* Live Catalog List */}
          <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E4D7BA]">
              <h3 className="font-serif text-lg font-bold text-[#111111] uppercase tracking-wider">
                Live Catalog ({products.length} Designs)
              </h3>
              <span className="text-[10px] text-[#777777] uppercase tracking-wider">
                Changes sync instantly to all visitors
              </span>
            </div>

            <div className="space-y-2.5">
              {products.map((item) => (
                <div
                  key={item.id}
                  className={`bg-[#FAFAFA] border border-[#E4D7BA] rounded-2xl p-3 flex items-center justify-between gap-3 transition-all ${
                    item.hidden ? 'opacity-50 bg-gray-100' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.thumbnail || item.images[0]}
                      alt={item.name}
                      className="w-12 h-14 rounded-xl object-cover border border-[#E4D7BA]"
                    />
                    <div>
                      <b className="text-xs font-bold text-[#111111] block">
                        {item.name} {item.hidden && <span className="text-red-500 font-semibold text-[10px]">(Hidden)</span>}
                      </b>
                      <span className="text-[10px] text-[#777777] uppercase tracking-wider">
                        Rs {item.price.toLocaleString()} • {item.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleHide(item)}
                      title={item.hidden ? "Unhide from customers" : "Hide from shop"}
                      className="w-8 h-8 rounded-xl bg-white border border-[#E4D7BA] flex items-center justify-center text-[#777777] hover:text-[#111111] transition-colors cursor-pointer"
                    >
                      {item.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      title="Edit product"
                      className="w-8 h-8 rounded-xl bg-white border border-[#E4D7BA] flex items-center justify-center text-[#111111] hover:bg-[#C59B41] hover:text-white transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(item.id)}
                      title="Delete product"
                      className="w-8 h-8 rounded-xl bg-white border border-[#E4D7BA] flex items-center justify-center text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: META PIXEL & SEO SETUP */}
      {activeTab === 'pixel' && (
        <div className="space-y-6">
          {/* Pixel Card */}
          <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-2.5 pb-3 mb-4 border-b border-[#E4D7BA]">
              <Activity className="w-5 h-5 text-[#C59B41]" />
              <div>
                <h3 className="font-serif text-lg md:text-xl font-bold text-[#111111] uppercase tracking-wider">
                  Meta Pixel (Facebook Ads) Easy Connect
                </h3>
                <p className="text-[11px] text-[#777777]">
                  Connect your Facebook / Instagram Ads Pixel ID to track customer events in real-time.
                </p>
              </div>
            </div>

            <div className="space-y-4 max-w-xl">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#111111] block mb-1">
                  Meta Pixel ID (15-16 Digits)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={pixelIdInput}
                    onChange={(e) => setPixelIdInput(e.target.value)}
                    placeholder="e.g. 1229210290276208"
                    className="flex-1 bg-[#FAFAFA] border border-[#E4D7BA] rounded-xl px-3.5 py-2.5 text-xs text-[#111111] font-mono focus:outline-none focus:border-[#C59B41]"
                  />
                  <button
                    onClick={() => {
                      savePixelId(pixelIdInput);
                      setPixelSavedMessage('Pixel ID saved and activated successfully!');
                      setTimeout(() => setPixelSavedMessage(''), 3500);
                    }}
                    className="bg-gradient-to-r from-[#161310] via-[#272017] to-[#111111] text-[#E5C97B] border border-[#C59B41]/40 hover:from-[#E6CA7A] hover:to-[#C59B41] hover:text-[#111111] px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    Save &amp; Activate
                  </button>
                </div>
              </div>

              {pixelSavedMessage && (
                <div className="bg-green-50 border border-green-200 text-green-800 text-xs p-3 rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 flex-none" />
                  <span>{pixelSavedMessage}</span>
                </div>
              )}

              {/* Test Pixel Action */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    trackPixelEvent('TestEvent_AdminCheck', {
                      time: new Date().toISOString(),
                      test_mode: true
                    });
                    alert('Test event dispatched to Meta Pixel! Check your Facebook Events Manager in a few moments.');
                  }}
                  className="bg-[#FAFAFA] border border-[#E4D7BA] hover:border-[#C59B41] text-[#111111] px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center gap-2"
                >
                  <Activity className="w-3.5 h-3.5 text-[#C59B41]" /> Send Test Event to Facebook
                </button>
              </div>

              {/* Automated Standard Events List */}
              <div className="bg-[#FAF8F2] border border-[#E4D7BA] rounded-2xl p-4 text-xs space-y-2">
                <b className="text-[#111111] uppercase tracking-wider block text-[11px]">
                  Automated Pre-Configured E-Commerce Pixel Events:
                </b>
                <ul className="space-y-1 text-[#666666] text-[11px]">
                  <li>✅ <b>PageView:</b> Triggered on every page load and view change</li>
                  <li>✅ <b>ViewContent:</b> Triggered whenever a customer opens any abaya product</li>
                  <li>✅ <b>AddToCart:</b> Triggered when adding an item to the shopping bag</li>
                  <li>✅ <b>InitiateCheckout:</b> Triggered when opening checkout modal</li>
                  <li>✅ <b>Purchase:</b> Triggered when placing an order via WhatsApp or Website</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Active Payment Accounts Card */}
          <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-2.5 pb-3 mb-4 border-b border-[#E4D7BA]">
              <CreditCard className="w-5 h-5 text-[#C59B41]" />
              <div>
                <h3 className="font-serif text-lg md:text-xl font-bold text-[#111111] uppercase tracking-wider">
                  Store Payment Methods &amp; Accounts
                </h3>
                <p className="text-[11px] text-[#777777]">
                  Official active accounts displayed to customers in the checkout form and order confirmations.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* JazzCash */}
              <div className="bg-[#FAFAFA] border border-[#E4D7BA] p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <b className="text-xs uppercase font-bold text-[#111111]">1. JazzCash Account</b>
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Active</span>
                </div>
                <div className="text-[11px] space-y-1 text-[#555555]">
                  <div>Account Title: <b className="text-[#111111]">{PAYMENT_ACCOUNTS.jazzcash.accountTitle}</b></div>
                  <div>JazzCash Number: <b className="font-mono text-[#111111]">{PAYMENT_ACCOUNTS.jazzcash.accountNumber}</b></div>
                </div>
              </div>

              {/* Easypaisa */}
              <div className="bg-[#FAFAFA] border border-[#E4D7BA] p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <b className="text-xs uppercase font-bold text-[#111111]">2. Easypaisa Account</b>
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Active</span>
                </div>
                <div className="text-[11px] space-y-1 text-[#555555]">
                  <div>Account Title: <b className="text-[#111111]">{PAYMENT_ACCOUNTS.easypaisa.accountTitle}</b></div>
                  <div>Easypaisa Number: <b className="font-mono text-[#111111]">{PAYMENT_ACCOUNTS.easypaisa.accountNumber}</b></div>
                </div>
              </div>

              {/* Bank Transfer - Askari Bank */}
              <div className="bg-[#FAFAFA] border border-[#E4D7BA] p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <b className="text-xs uppercase font-bold text-[#111111]">3. Bank Transfer</b>
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Active</span>
                </div>
                <div className="text-[11px] space-y-1 text-[#555555]">
                  <div>Bank Name: <b className="text-[#111111]">{PAYMENT_ACCOUNTS.bank.bankName}</b></div>
                  <div>Account Title: <b className="text-[#111111]">{PAYMENT_ACCOUNTS.bank.accountTitle}</b></div>
                  <div>Account Number: <b className="font-mono text-[#111111]">{PAYMENT_ACCOUNTS.bank.accountNumber}</b></div>
                </div>
              </div>

              {/* Cash on Delivery */}
              <div className="bg-[#FAFAFA] border border-[#E4D7BA] p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <b className="text-xs uppercase font-bold text-[#111111]">4. Cash on Delivery (COD)</b>
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Nationwide</span>
                </div>
                <p className="text-[11px] text-[#555555] leading-relaxed">
                  "Pay Cash When Your Order Is Delivered." 100% Free delivery across Pakistan. Unpaid status until rider collects cash.
                </p>
              </div>
            </div>
          </div>

          {/* SEO & Sitemap Links Card */}
          <div className="bg-white border border-[#E4D7BA] rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-2.5 pb-3 mb-4 border-b border-[#E4D7BA]">
              <Globe className="w-5 h-5 text-[#C59B41]" />
              <div>
                <h3 className="font-serif text-lg md:text-xl font-bold text-[#111111] uppercase tracking-wider">
                  Search Engine Optimization (SEO) Tools
                </h3>
                <p className="text-[11px] text-[#777777]">
                  Verify sitemap, crawler indexation, and nationwide Pakistan search visibility.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#FAFAFA] border border-[#E4D7BA] hover:border-[#C59B41] p-4 rounded-2xl transition-all block group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <b className="text-xs uppercase font-bold text-[#111111]">XML Sitemap</b>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C59B41]" />
                </div>
                <p className="text-[11px] text-[#777777] leading-relaxed">
                  Google Search Console sitemap indexing all store collections.
                </p>
                <span className="text-[10px] text-[#C59B41] font-bold mt-2 block group-hover:underline">
                  /sitemap.xml
                </span>
              </a>

              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#FAFAFA] border border-[#E4D7BA] hover:border-[#C59B41] p-4 rounded-2xl transition-all block group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <b className="text-xs uppercase font-bold text-[#111111]">Robots.txt</b>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C59B41]" />
                </div>
                <p className="text-[11px] text-[#777777] leading-relaxed">
                  Web crawler directives pointing to sitemap for Googlebot &amp; Bingbot.
                </p>
                <span className="text-[10px] text-[#C59B41] font-bold mt-2 block group-hover:underline">
                  /robots.txt
                </span>
              </a>

              <a
                href="/delivery-locations"
                className="bg-[#FAFAFA] border border-[#E4D7BA] hover:border-[#C59B41] p-4 rounded-2xl transition-all block group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <b className="text-xs uppercase font-bold text-[#111111]">250+ Cities Directory</b>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C59B41]" />
                </div>
                <p className="text-[11px] text-[#777777] leading-relaxed">
                  Local SEO magnet covering all major cities &amp; metropolitan areas in Pakistan.
                </p>
                <span className="text-[10px] text-[#C59B41] font-bold mt-2 block group-hover:underline">
                  /delivery-locations
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
