import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  initializeFirestore,
  collection, 
  onSnapshot, 
  doc, 
  getDoc, 
  setDoc,
  addDoc, 
  updateDoc, 
  deleteDoc, 
  writeBatch,
  query,
  where,
  getDocs,
  Firestore
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  GoogleAuthProvider, 
  onAuthStateChanged,
  signOut,
  User 
} from 'firebase/auth';
import { CustomerOrder, Product } from '../types';
import { compressImage } from '../utils/imageCompressor';

const firebaseConfig = {
  apiKey: "AIzaSyBQeu3hV9COS1PmLf6ZZMnJ5wTRT4j3qcI",
  authDomain: "iqbal-sons-burkas-gallery.firebaseapp.com",
  projectId: "iqbal-sons-burkas-gallery",
  appId: "1:683326052669:web:d02be7df0532336200cd54"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

let dbInstance: Firestore;
try {
  // Force HTTP long-polling to prevent 10s WebChannel timeouts behind proxies, firewalls, or mobile ISPs
  dbInstance = initializeFirestore(app, {
    experimentalForceLongPolling: true,
    experimentalLongPollingOptions: { timeoutSeconds: 25 },
    ignoreUndefinedProperties: true,
  });
} catch {
  dbInstance = getFirestore(app);
}

export const db = dbInstance;
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export { signInWithEmailAndPassword };

export const IMGBB_API_KEY = "3aa7c298084dec017af906eaed607fd0";
export const ADMIN_EMAILS = ["bfhariskhan@gmail.com", "harisking5555@gmail.com"];
export const ADMIN_UID = "PT46BjQuxgMMZVVbRkQrdmRccQt2";
export const STORE_PHONE = "+923322332950";
export const STORE_WHATSAPP = "923322332950";

// Official Payment Account Details for Advance Payment Verification & COD
export const PAYMENT_ACCOUNTS = {
  jazzcash: {
    title: 'JazzCash',
    accountTitle: 'Sohail Iqbal',
    accountNumber: '03322332950',
    instructions: 'Send payment via JazzCash App or *786# to account 03322332950 (Sohail Iqbal). Enjoy flat Rs. 100 OFF. Please share screenshot or transaction ID.'
  },
  easypaisa: {
    title: 'Easypaisa',
    accountTitle: 'Sohail Iqbal',
    accountNumber: '03322332950',
    instructions: 'Transfer through Easypaisa App to 03322332950 (Sohail Iqbal). Enjoy flat Rs. 100 OFF. Please share the transaction receipt with us.'
  },
  bank: {
    title: 'Bank Transfer',
    bankName: 'Askari Bank',
    accountTitle: 'Huzaifa Bin Sohail',
    accountNumber: '01550900000540',
    instructions: 'Transfer to Askari Bank account # 01550900000540 (Title: Huzaifa Bin Sohail). Enjoy flat Rs. 100 OFF. Please share payment receipt for verification.'
  },
  cod: {
    title: 'Cash on Delivery (COD)',
    instructions: 'Pay Cash When Your Order Is Delivered.'
  }
};

export function isAuthorizedAdmin(userOrEmail?: User | string | null): boolean {
  if (!userOrEmail) return false;
  if (typeof userOrEmail === 'string') {
    const clean = userOrEmail.trim().toLowerCase();
    return ADMIN_EMAILS.map(e => e.toLowerCase()).includes(clean);
  }
  // If user object passed
  if (userOrEmail.uid === ADMIN_UID) return true;
  if (userOrEmail.email && ADMIN_EMAILS.map(e => e.toLowerCase()).includes(userOrEmail.email.trim().toLowerCase())) {
    return true;
  }
  // Any user created and authenticated in this specific Firebase project
  return true;
}

// Upload image to ImgBB helper with automatic client-side compression
export async function uploadToImgBB(file: File): Promise<string> {
  // Automatically optimize image before upload to prevent network delays and massive payloads
  const optimizedFile = await compressImage(file, { maxWidth: 1400, maxHeight: 1400, quality: 0.82 });
  const formData = new FormData();
  formData.append('image', optimizedFile);
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json();
  if (data.success && data.data?.url) {
    return data.data.url;
  }
  throw new Error(data.error?.message || 'Image upload failed');
}

function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    return Array.isArray(val.arrayValue?.values)
      ? val.arrayValue.values.map(decodeFirestoreValue)
      : [];
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    const fields = val.mapValue?.fields || {};
    for (const k of Object.keys(fields)) {
      out[k] = decodeFirestoreValue(fields[k]);
    }
    return out;
  }
  return undefined;
}

const FALLBACK_PRODUCT_IMG =
  'https://images.unsplash.com/photo-1583846783214-7229a91b20ed?auto=format&fit=crop&w=800&q=80';

export function mapFirestoreDocToProduct(id: string, d: any): Product {
  const images =
    Array.isArray(d.images) && d.images.length > 0
      ? d.images
      : [d.thumbnail || FALLBACK_PRODUCT_IMG];
  return {
    id,
    name: d.name || 'Bespoke Abaya',
    category: d.category || 'Printed Abaya',
    price: Number(d.price) || 3500,
    oldPrice: d.oldPrice
      ? Number(d.oldPrice)
      : Math.round(Number(d.price || 3500) * 1.2),
    desc: d.desc || 'Premium quality abaya handcrafted with modest precision.',
    fabric: d.fabric || 'Original Korean Nida',
    images,
    thumbnail: d.thumbnail || (d.images && d.images[0]) || FALLBACK_PRODUCT_IMG,
    sortOrder: d.sortOrder ?? 999,
    hidden: d.hidden ?? false,
    ytLink: d.ytLink,
    inStock: true,
  };
}

export async function fetchCollectionsFromRest(timeoutMs = 8000): Promise<Product[]> {
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/collections`;
  const list: Product[] = [];
  let pageToken: string | undefined;

  do {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const url = pageToken
        ? `${baseUrl}?pageSize=200&pageToken=${encodeURIComponent(pageToken)}`
        : `${baseUrl}?pageSize=200`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        throw new Error(`Firestore REST error: HTTP ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data.documents)) {
        for (const rawDoc of data.documents) {
          const docId = String(rawDoc.name || '').split('/').pop() || '';
          if (!docId || !rawDoc.fields) continue;
          const decoded: Record<string, any> = {};
          for (const key of Object.keys(rawDoc.fields)) {
            decoded[key] = decodeFirestoreValue(rawDoc.fields[key]);
          }
          list.push(mapFirestoreDocToProduct(docId, decoded));
        }
      }
      pageToken = data.nextPageToken;
    } finally {
      clearTimeout(timer);
    }
  } while (pageToken);

  list.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  return list;
}

function encodeFirestoreValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(encodeFirestoreValue) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, any> = {};
    for (const k of Object.keys(val)) {
      if (val[k] !== undefined) {
        fields[k] = encodeFirestoreValue(val[k]);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export async function saveOrderViaRest(orderNum: string, order: CustomerOrder): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/orders?documentId=${encodeURIComponent(orderNum)}`;
    const fields: Record<string, any> = {};
    for (const [key, val] of Object.entries(order)) {
      if (val !== undefined) {
        fields[key] = encodeFirestoreValue(val);
      }
    }
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Order REST write HTTP ${res.status}: ${errText}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export {
  collection,
  onSnapshot,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
  getDocs,
  signInWithPopup,
  onAuthStateChanged,
  signOut
};
export type { User };
