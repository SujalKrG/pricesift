export interface AlertProductSummary {
  id: string;
  title: string;
  imageUrl: string | null;
  store: string;
  url: string;
  currency: string;
  currentPrice: number | null;
  currentInStock: boolean | null;
}

export interface AlertItem {
  id: string;
  userId: string;
  productId: string;
  watchId: string | null;
  type: string;
  title: string;
  message: string;
  oldPrice: number | null;
  newPrice: number | null;
  isRead: boolean;
  createdAt: string;
  product: AlertProductSummary;
}

