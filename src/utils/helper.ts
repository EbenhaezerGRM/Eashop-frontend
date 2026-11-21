export function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function getTodayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(value: string) {
  return new Date(value).toLocaleString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export type ProductSortOption =
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"
  | (string & {});

export const sortProducts = <T extends { price: number; name: string }>(
  products: T[],
  sortBy: ProductSortOption,
): T[] => {
  const sorted = [...products];

  switch (sortBy) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "name-asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "name-desc":
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    default:
      return sorted;
  }
};

export interface CartItem {
  sellerId: number;
  productId: number;
  name: string;
  description: string;
  category: string;
  price: number;
  quantity: number;
  availableStock: number;
  remainingStock: number;
  subtotal: number;
  image: string;
}

export interface StoreGroup {
  storeId: number;
  storeName: string;
  sellerId: number;
  items: CartItem[];
  subtotal: number;
}

export const groupItemsByStore = (cartItems: CartItem[]): StoreGroup[] => {
  const storeMap = new Map<number, StoreGroup>();

  cartItems.forEach((item) => {
    const sellerId = item.sellerId ?? 0;
    const existingStore = storeMap.get(sellerId);

    if (existingStore) {
      existingStore.items.push(item);
      existingStore.subtotal += item.subtotal;
    } else {
      storeMap.set(sellerId, {
        sellerId,
        storeId: sellerId,
        storeName: `Seller #${sellerId}`,
        items: [item],
        subtotal: item.subtotal,
      });
    }
  });

  return Array.from(storeMap.values());
};
