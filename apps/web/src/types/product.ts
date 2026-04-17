export interface DashboardProduct {
  id: string;
  userId: string;
  url: string;
  normalizedUrl: string;
  title: string;
  imageUrl: string | null;
  store: string;
  currency: string;
  currentPrice: number | null;
  currentInStock: boolean | null;
  lastCheckedAt: string | null;
  lastPriceChangedAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSnapshot {
  id: string;
  productId: string;
  price: number;
  currency: string;
  inStock: boolean;
  capturedAt: string;
}
