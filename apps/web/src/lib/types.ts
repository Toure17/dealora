export type User = {
  id: string; email: string; fullName: string; phone: string | null; role: 'USER' | 'ADMIN';
  addressLine: string | null; city: string | null; country: string; verified: boolean;
};

export type Condition = 'NEW' | 'USED';
export type ProductStatus = 'DRAFT' | 'ONLINE' | 'SOLD';

export type Card = {
  id: string; title: string; price: number; oldPrice: number | null; condition: Condition; status: ProductStatus;
  stock: number; image: string | null; category: { id: string; name: string; slug: string }; createdAt: string;
  isFavorite?: boolean;
};

export type Paged<T> = { items: T[]; total: number; page: number; pages: number };

export type CategoryNode = { id: string; name: string; slug: string; icon: string | null; count: number; children: Omit<CategoryNode, 'children'>[] };

export type ProductDetail = {
  id: string; title: string; description: string; price: number; oldPrice: number | null; condition: Condition;
  status: ProductStatus; stock: number; delivery: string; sellerId: string; categoryId: string;
  images: { id: string; url: string; position: number }[];
  category: { id: string; name: string; slug: string; parent: { name: string; slug: string } | null };
  seller: { id: string; fullName: string; verified: boolean; createdAt: string };
  rating: number | null; reviewCount: number; isFavorite: boolean;
};

export type Review = { id: string; rating: number; comment: string | null; author: string; createdAt: string };

export type CartLine = { productId: string; title: string; price: number; image: string | null; quantity: number; stock: number; available: boolean };
export type Cart = { items: CartLine[]; subtotal: number; shipping: number; total: number; count: number };

export type OrderStatus = 'PENDING' | 'IN_PROGRESS' | 'DELIVERED' | 'CANCELLED';
export type Order = {
  id: string; number: string; status: OrderStatus; paymentMethod: 'CARD' | 'MOBILE_MONEY' | 'BANK_TRANSFER';
  subtotal: number; shipping: number; total: number; shipName: string; shipAddress: string; shipCity: string; createdAt: string;
  items: { id: string; productId: string | null; title: string; price: number; quantity: number }[];
};

export type Stats = { totalSales: number; ordersCount: number; activeProducts: number; days: number; series: { date: string; amount: number }[] };
export type Sale = { id: string; title: string; price: number; quantity: number; orderNumber: string; status: OrderStatus; createdAt: string; buyer: string };

export type Conversation = {
  id: string; with: { id: string; fullName: string };
  last: { body: string; at: string; mine: boolean } | null; unread: number; updatedAt: string;
};
export type ChatMessage = { id: string; body: string; mine: boolean; createdAt: string };
