export type CartItem = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
  stock: number;
};

export type FavItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  sku: string;
};

const CART_KEY = "nm_cart";
const FAV_KEY = "nm_favs";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("cart:changed"));
}

export function getCart(): CartItem[] {
  return read<CartItem[]>(CART_KEY, []);
}
export function getCartCount() {
  return getCart().reduce((a, b) => a + b.quantity, 0);
}
export function getCartTotal() {
  return getCart().reduce((a, b) => a + b.price * b.quantity, 0);
}
export function addToCart(item: Omit<CartItem, "quantity">, qty = 1) {
  const cart = getCart();
  const existing = cart.find((x) => x.id === item.id);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + qty, Math.max(item.stock, 1));
  } else {
    cart.push({ ...item, quantity: Math.min(qty, Math.max(item.stock, 1)) });
  }
  write(CART_KEY, cart);
}
export function updateCartQty(id: string, qty: number) {
  const cart = getCart().map((x) => (x.id === id ? { ...x, quantity: qty } : x)).filter((x) => x.quantity > 0);
  write(CART_KEY, cart);
}
export function removeFromCart(id: string) {
  write(CART_KEY, getCart().filter((x) => x.id !== id));
}
export function clearCart() {
  write(CART_KEY, []);
}

export function getFavs(): FavItem[] {
  return read<FavItem[]>(FAV_KEY, []);
}
export function toggleFav(item: FavItem) {
  const favs = getFavs();
  const exists = favs.find((x) => x.id === item.id);
  if (exists) write(FAV_KEY, favs.filter((x) => x.id !== item.id));
  else write(FAV_KEY, [...favs, item]);
  return !exists;
}
export function isFav(id: string) {
  return getFavs().some((x) => x.id === id);
}
