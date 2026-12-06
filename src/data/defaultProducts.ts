import { Product, ReviewItem } from '../types';

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Luxury Royal Black Nida Fancy Stone Abaya',
    category: 'Fancy Abaya',
    price: 4850,
    oldPrice: 5850,
    desc: 'Exquisite handcrafted stone and beadwork on pure imported Korean Nida fabric. Features graceful flared bell sleeves, matching sheila included. Perfect for weddings, Eid celebrations, and evening gatherings.',
    fabric: 'Original Korean Nida (100% Breathable & Non-Transparent)',
    images: [
      'https://images.unsplash.com/photo-1583846783214-7229a91b20ed?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=80'
    ],
    thumbnail: 'https://images.unsplash.com/photo-1583846783214-7229a91b20ed?auto=format&fit=crop&w=600&q=80',
    sortOrder: 1,
    hidden: false,
    inStock: true,
    featured: true
  },
  {
    id: 'prod-2',
    name: 'Floral Bohemian Turkish Printed Summer Abaya',
    category: 'Printed Abaya',
    price: 3650,
    oldPrice: 4450,
    desc: 'Bespoke pastel floral digital print abaya with soft gathered cuffs and button-down front opening. Airy, lightweight texture ideal for warm weather and everyday modest elegance.',
    fabric: 'Premium Textured Soft Crepe (Wrinkle Resistant)',
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80'
    ],
    thumbnail: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
    sortOrder: 2,
    hidden: false,
    inStock: true,
    featured: true
  },
  {
    id: 'prod-3',
    name: 'Golden Zari Embroidery Dubai Butterfly Abaya',
    category: 'Fancy Abaya',
    price: 5400,
    oldPrice: 6500,
    desc: 'Luxurious Farasha / Butterfly silhouette with intricate antique gold zari embroidery across the neckline and cuffs. Flattering drape that flatters all body types effortlessly.',
    fabric: 'Saudi Zoom Silk-Finish Fabric',
    images: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80'
    ],
    thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    sortOrder: 3,
    hidden: false,
    inStock: true,
    featured: true
  },
  {
    id: 'prod-4',
    name: 'Minimalist Front-Open Casual Linen Abaya Coat',
    category: 'Printed Abaya',
    price: 3200,
    oldPrice: 3900,
    desc: 'Clean modern silhouette with subtle geometric sleeve detailing. Comes with snap buttons for versatile styling as an open coat or closed abaya. Matching sheila included.',
    fabric: 'High-Density Cotton-Linen Blend',
    images: [
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583846783214-7229a91b20ed?auto=format&fit=crop&w=1000&q=80'
    ],
    thumbnail: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
    sortOrder: 4,
    hidden: false,
    inStock: true,
    featured: false
  },
  {
    id: 'prod-5',
    name: 'Pearled Cuff Moroccan Kaftan Abaya with Belt',
    category: 'Fancy Abaya',
    price: 5800,
    oldPrice: 6990,
    desc: 'Statement artisanal piece handcrafted with genuine faux pearl borders on the wide cuff sleeves. Includes detachable inner tie belt for structured or flowy wear.',
    fabric: 'Pure Royal Georgette Double-Layered',
    images: [
      'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=80'
    ],
    thumbnail: 'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=600&q=80',
    sortOrder: 5,
    hidden: false,
    inStock: true,
    featured: true
  },
  {
    id: 'prod-6',
    name: 'Abstract Marble Art Print Modest Abaya',
    category: 'Printed Abaya',
    price: 3450,
    oldPrice: 4200,
    desc: 'Subtle marble swirls on lightweight matte fabric. Features stretchable wudhu-friendly elastic cuffs and pockets for everyday convenience.',
    fabric: 'Smooth Japanese Silk Crepe',
    images: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80'
    ],
    thumbnail: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
    sortOrder: 6,
    hidden: false,
    inStock: true,
    featured: false
  }
];

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Sumaiya Khan',
    rating: 5,
    city: 'Karachi',
    comment: 'The Nida fabric quality is outstanding. Soft, completely non-see through, and flowy! Highly recommended for everyday and office wear.',
    verified: true,
    date: '3 days ago'
  },
  {
    id: 'rev-2',
    author: 'Zoya Ahmed',
    rating: 5,
    city: 'Lahore',
    comment: 'Perfect for weddings. The stone work is very neat, shiny, and does not fall off after wash. MashAllah wonderful work!',
    verified: true,
    date: '1 week ago'
  },
  {
    id: 'rev-3',
    author: 'Hafsa Malik',
    rating: 5,
    city: 'Islamabad',
    comment: 'Exactly as shown in pictures. Size guide was very helpful for choosing length 54. Delivery was prompt within 3 days.',
    verified: true,
    date: '2 weeks ago'
  },
  {
    id: 'rev-4',
    author: 'Mariam Bibi',
    rating: 5,
    city: 'Faisalabad',
    comment: 'I love the embroidery details on the sleeves. Premium boutique quality stitch that easily competes with high-end designer brands.',
    verified: true,
    date: '2 weeks ago'
  },
  {
    id: 'rev-5',
    author: 'Sana Gul',
    rating: 5,
    city: 'Rawalpindi',
    comment: 'Free delivery was super fast to Rawalpindi. Packaged very professionally in luxury branded zip pouch with perfect finishing.',
    verified: true,
    date: '3 weeks ago'
  },
  {
    id: 'rev-6',
    author: 'Fatima Shah',
    rating: 5,
    city: 'Peshawar',
    comment: 'Butterfly abaya is so comfortable and airy for daily wear. MashAllah graceful stitching and neat edges.',
    verified: true,
    date: '1 month ago'
  },
  {
    id: 'rev-7',
    author: 'Ayesha Noor',
    rating: 5,
    city: 'Multan',
    comment: 'The stitching is flawless and length is accurate. Will definitely order again from Iqbal Sons for Eid!',
    verified: true,
    date: '1 month ago'
  },
  {
    id: 'rev-8',
    author: 'Khadija R.',
    rating: 5,
    city: 'Hyderabad',
    comment: 'Beautiful printed abaya. The colors are so vibrant and elegant, and fabric does not shrink or lose shine.',
    verified: true,
    date: '1 month ago'
  },
  {
    id: 'rev-9',
    author: 'Nida Tariq',
    rating: 5,
    city: 'Sialkot',
    comment: 'Customer service on WhatsApp is amazing. They guided me patiently about custom sizes and sent real photos before dispatch.',
    verified: true,
    date: '1 month ago'
  },
  {
    id: 'rev-10',
    author: 'Rabia Ali',
    rating: 5,
    city: 'Quetta',
    comment: 'Best quality abayas in Pakistan. The fabric feels luxurious and the price is genuine. 10/10 store!',
    verified: true,
    date: '2 months ago'
  }
];

export const BRAND_FAQS = [
  {
    q: 'How do I choose the correct abaya size?',
    a: 'Abaya sizing is based on your total height from shoulder to floor. Size 50 (4\'10" - 5\'0"), Size 52 (5\'1" - 5\'3"), Size 54 (5\'4" - 5\'6"), Size 56 (5\'7" - 5\'9"), and Size 58 (5\'10"+). All abayas feature generous chest room (21-24 inches flat).'
  },
  {
    q: 'What fabric does Iqbal Sons Burkas use?',
    a: 'We use high-grade imported Korean Nida, Saudi Zoom Crepe, French Georgette, and Breathable Linen. All materials are opaque, colorfast, anti-static, and wudhu-friendly.'
  },
  {
    q: 'How long does delivery take across Pakistan?',
    a: 'We offer 100% FREE DELIVERY all over Pakistan with Rs. 0 shipping charges! Major cities (Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad) receive deliveries within 2 to 4 business days. Remote areas take 4 to 6 working days. Cash on Delivery (COD) and advance payment methods (JazzCash, Easypaisa, Askari Bank) are fully supported.'
  },
  {
    q: 'Do you offer custom sizing and overseas shipping?',
    a: 'Yes! Contact our WhatsApp concierge at +92 332 2332950 for custom length/chest alterations or international delivery (UK, USA, UAE, Canada, Australia).'
  }
];
