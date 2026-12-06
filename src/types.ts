export interface Product {
  id: string;
  name: string;
  category: 'Printed Abaya' | 'Fancy Abaya' | 'Classic Nida' | 'Daily Wear' | string;
  price: number;
  oldPrice?: number;
  desc: string;
  fabric?: string;
  images: string[];
  thumbnail: string;
  sortOrder?: number;
  hidden?: boolean;
  ytLink?: string;
  inStock?: boolean;
  featured?: boolean;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  comment: string;
  city: string;
  date?: string;
  verified?: boolean;
}

export interface OrderFormState {
  name: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: 'COD' | 'Easypaisa' | 'Bank Transfer' | 'JazzCash' | '';
  instructions: string;
}

export interface CustomerOrderItem {
  name: string;
  price: number;
  qty: number;
  image: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: string;
  paymentStatus?: 'Awaiting Verification' | 'Paid' | 'Unpaid' | 'Refunded';
  discountAmount?: number;
  instructions?: string;
  items: CustomerOrderItem[];
  totalAmount: number;
  source: 'whatsapp' | 'website';
  status: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'completed' | 'cancelled';
  createdAt: string;
}
