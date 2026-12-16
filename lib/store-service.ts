import {
  INITIAL_INVENTORY,
  INITIAL_STORES,
  INITIAL_STORE_REVIEWS,
} from './solar-data';
import {
  RegisteredAccount,
  SellerSession,
  SolarComponent,
  SolarStore,
  StoreReview,
} from './types';

const STORAGE_KEYS = {
  stores: 'suncell_stores_v1',
  inventory: 'suncell_inventory_v1',
  reviews: 'suncell_store_reviews_v1',
  followed: 'suncell_followed_stores_v1',
  favoriteProducts: 'suncell_favorite_products_v1',
  sellerSession: 'suncell_seller_session_v1',
  accounts: 'suncell_accounts_v1',
  activityPrefix: 'suncell_activity_v1_',
  maintRecordsPrefix: 'suncell_maint_records_v1_',
} as const;

const SESSION_DURATION_REMEMBER_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_DURATION_SHORT_MS = 12 * 60 * 60 * 1000;

export const DEFAULT_SELLER_SESSION: SellerSession = {
  authenticated: false,
  role: 'customer',
  ownerName: '',
  ownerEmail: '',
  storeId: null,
};

export function getEffectiveUnitPrice(item: SolarComponent): number {
  return Math.round(item.priceUsd * (1 - item.promoPercent / 100));
}

export function getStoreProductFallbackImage(item: SolarComponent): string {
  if (item.imageUrl) return item.imageUrl;
  if (item.category === 'panel') return '/assets/stores/product_solar_panels.jpg';
  if (item.category === 'inverter' || item.category === 'battery') {
    return '/assets/stores/product_hybrid_inverter_battery.jpg';
  }
  return '/assets/stores/store_helios_coastal.jpg';
}

export function loadStores(): SolarStore[] {
  if (typeof window === 'undefined') return INITIAL_STORES;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.stores);
    if (!raw) return INITIAL_STORES;
    const parsed = JSON.parse(raw) as SolarStore[];
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_STORES;
    const existingIds = new Set(parsed.map((s) => s.id));
    const missingSeeds = INITIAL_STORES.filter((s) => !existingIds.has(s.id));
    return [...parsed, ...missingSeeds];
  } catch {
    return INITIAL_STORES;
  }
}

export function saveStores(stores: SolarStore[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.stores, JSON.stringify(stores));
  } catch {}
}

export function loadInventory(): SolarComponent[] {
  if (typeof window === 'undefined') return INITIAL_INVENTORY;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.inventory);
    if (!raw) return INITIAL_INVENTORY;
    const parsed = JSON.parse(raw) as SolarComponent[];
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_INVENTORY;
    const existingIds = new Set(parsed.map((p) => p.id));
    const missingSeeds = INITIAL_INVENTORY.filter((p) => !existingIds.has(p.id));
    return [...parsed, ...missingSeeds];
  } catch {
    return INITIAL_INVENTORY;
  }
}

export function saveInventory(inventory: SolarComponent[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory));
  } catch {}
}

export function loadStoreReviews(): StoreReview[] {
  if (typeof window === 'undefined') return INITIAL_STORE_REVIEWS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.reviews);
    if (!raw) return INITIAL_STORE_REVIEWS;
    const parsed = JSON.parse(raw) as StoreReview[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_STORE_REVIEWS;
  } catch {
    return INITIAL_STORE_REVIEWS;
  }
}

export function saveStoreReviews(reviews: StoreReview[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
  } catch {}
}

export function loadFollowedStoreIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.followed);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFollowedStoreIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.followed, JSON.stringify(ids));
  } catch {}
}

export function loadFavoriteProductIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.favoriteProducts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavoriteProductIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.favoriteProducts, JSON.stringify(ids));
  } catch {}
}

export function loadSellerSession(): SellerSession {
  if (typeof window === 'undefined') return DEFAULT_SELLER_SESSION;
  try {
    const sessionRaw = sessionStorage.getItem(STORAGE_KEYS.sellerSession);
    const localRaw = localStorage.getItem(STORAGE_KEYS.sellerSession);
    const raw = sessionRaw || localRaw;
    if (!raw) return DEFAULT_SELLER_SESSION;
    const parsed = JSON.parse(raw) as SellerSession;
    if (!parsed?.authenticated) return DEFAULT_SELLER_SESSION;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(STORAGE_KEYS.sellerSession);
      localStorage.removeItem(STORAGE_KEYS.sellerSession);
      return DEFAULT_SELLER_SESSION;
    }
    return parsed;
  } catch {
    return DEFAULT_SELLER_SESSION;
  }
}

export function saveSellerSession(session: SellerSession): void {
  if (typeof window === 'undefined') return;
  try {
    if (!session.authenticated) {
      sessionStorage.removeItem(STORAGE_KEYS.sellerSession);
      localStorage.removeItem(STORAGE_KEYS.sellerSession);
      return;
    }
    const remember = session.rememberMe !== false;
    const withExpiry: SellerSession = {
      ...session,
      rememberMe: remember,
      expiresAt:
        session.expiresAt ??
        Date.now() +
          (remember ? SESSION_DURATION_REMEMBER_MS : SESSION_DURATION_SHORT_MS),
    };
    if (remember) {
      localStorage.setItem(STORAGE_KEYS.sellerSession, JSON.stringify(withExpiry));
      sessionStorage.removeItem(STORAGE_KEYS.sellerSession);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.sellerSession, JSON.stringify(withExpiry));
      localStorage.removeItem(STORAGE_KEYS.sellerSession);
    }
  } catch {}
}

export function hashAccountPassword(password: string): string {
  // Deterministic salted FNV-1a digest fallback when Web Crypto subtle is unavailable
  const salted = `suncell::${password}::v1`;
  let hash = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `sc_${(hash >>> 0).toString(16)}`;
}

export async function hashAccountPasswordAsync(
  password: string,
  saltHex?: string
): Promise<string> {
  if (
    typeof window !== 'undefined' &&
    window.crypto?.subtle &&
    window.crypto?.getRandomValues
  ) {
    const salt =
      saltHex ||
      Array.from(window.crypto.getRandomValues(new Uint8Array(12)))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    const enc = new TextEncoder().encode(`suncell:${salt}:${password}:v2`);
    const digest = await window.crypto.subtle.digest('SHA-256', enc);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `sc2$${salt}$${hex}`;
  }
  return hashAccountPassword(password);
}

export async function verifyAccountPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (!storedHash) return false;
  if (storedHash.startsWith('sc2$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 3) return false;
    const candidate = await hashAccountPasswordAsync(password, parts[1]);
    return candidate === storedHash;
  }
  return storedHash === hashAccountPassword(password);
}

export function loadRegisteredAccounts(): RegisteredAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.accounts);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RegisteredAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRegisteredAccounts(accounts: RegisteredAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
  } catch {}
}

function getScopedUserKey(prefix: string, email: string): string {
  const safeEmail = email.trim().toLowerCase() || 'guest';
  return `${prefix}${safeEmail}`;
}

export function loadUserActivity(email: string): import('./types').AccountActivityItem[] {
  if (typeof window === 'undefined' || !email.trim()) return [];
  try {
    const raw = localStorage.getItem(
      getScopedUserKey(STORAGE_KEYS.activityPrefix, email)
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserActivity(
  email: string,
  items: import('./types').AccountActivityItem[]
): void {
  if (typeof window === 'undefined' || !email.trim()) return;
  try {
    localStorage.setItem(
      getScopedUserKey(STORAGE_KEYS.activityPrefix, email),
      JSON.stringify(items.slice(0, 25))
    );
  } catch {}
}

export function loadUserMaintenanceRecords(
  email: string
): import('./types').MaintenanceRecord[] {
  if (typeof window === 'undefined' || !email.trim()) return [];
  try {
    const raw = localStorage.getItem(
      getScopedUserKey(STORAGE_KEYS.maintRecordsPrefix, email)
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserMaintenanceRecords(
  email: string,
  records: import('./types').MaintenanceRecord[]
): void {
  if (typeof window === 'undefined' || !email.trim()) return;
  try {
    localStorage.setItem(
      getScopedUserKey(STORAGE_KEYS.maintRecordsPrefix, email),
      JSON.stringify(records.slice(0, 40))
    );
  } catch {}
}
