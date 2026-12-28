"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { roundMoney } from "@/lib/money";
import type { Catalog, Product } from "@/lib/types";

export type CartItem = {
  slug: string;
  color?: string;
  size?: string;
  quantity: number;
};

type CartContextType = {
  products: Product[];
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isReady: boolean;
  syncCatalog: (catalog: Catalog) => void;
  addToCart: (item: CartItem) => boolean;
  removeFromCart: (item: CartItem) => void;
  updateQuantity: (item: CartItem, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

const STORAGE_KEY = "damieh-cart";

// Check if two items have the same options
function isSameItem(a: CartItem, b: CartItem) {
  return (
    a.slug === b.slug &&
    a.color === b.color &&
    a.size === b.size
  );
}

// Get available stock for the selected options
function getAvailableStock(products: Product[], item: CartItem) {
  const product = products.find((p) => p.slug === item.slug);

  if (!product) return 0;

  if (product.variants) {
    const variant = product.variants.find(
      (v) =>
        v.color === item.color &&
        v.size === item.size
    );

    return variant?.stock ?? 0;
  }

  if (item.color !== undefined || item.size !== undefined) {
    return 0;
  }

  return product.stock;
}

// Validate saved cart data
function restoreCart(products: Product[], data: unknown): CartItem[] {
  if (!Array.isArray(data)) return [];

  const restored: CartItem[] = [];

  for (const entry of data) {
    if (
      !entry ||
      typeof entry.slug !== "string" ||
      !Number.isSafeInteger(entry.quantity) ||
      entry.quantity < 1
    ) {
      continue;
    }

    const item: CartItem = {
      slug: entry.slug,
      color: entry.color,
      size: entry.size,
      quantity: entry.quantity,
    };

    const stock = getAvailableStock(products, item);

    if (stock <= 0) continue;

    const existing = restored.find((i) => isSameItem(i, item));

    if (existing) {
      existing.quantity = Math.min(
        existing.quantity + item.quantity,
        stock
      );
    } else {
      restored.push({
        ...item,
        quantity: Math.min(item.quantity, stock),
      });
    }
  }

  return restored;
}

export function CartProvider({
  catalog,
  children,
}: {
  catalog: Catalog;
  children: ReactNode;
}) {
  const [latest, setLatest] = useState(catalog);
  const products = latest.products;

  // A tab can stay open while the store changes, so every page hands over its
  // products, and the cart keeps the newest ones
  const syncCatalog = useCallback((next: Catalog) => {
    setLatest((current) =>
      next.loadedAt > current.loadedAt ? next : current,
    );
  }, []);

  const [items, setItems] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  // Load the cart from localStorage, and check it again when stock changes
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);

      if (savedCart) {
        // The saved cart can only be read in the browser, after the page loads
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(restoreCart(products, JSON.parse(savedCart)));
      }
    } catch (error) {
      console.error("Failed to load cart:", error);
    } finally {
      setIsReady(true);
    }
  }, [products]);

  // Save cart whenever it changes
  useEffect(() => {
    if (!isReady) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [items, isReady]);

  // Add product to cart
  function addToCart(item: CartItem): boolean {
    if (
      !isReady ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1
    ) {
      return false;
    }

    const stock = getAvailableStock(products, item);

    const existingItem = items.find((i) =>
      isSameItem(i, item)
    );

    const currentQuantity = existingItem?.quantity ?? 0;

    if (currentQuantity + item.quantity > stock) {
      return false;
    }

    setItems((previous) => {
      const existing = previous.find((i) =>
        isSameItem(i, item)
      );

      if ((existing?.quantity ?? 0) + item.quantity > stock) {
        return previous;
      }

      if (existing) {
        return previous.map((i) =>
          isSameItem(i, item)
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      }

      return [...previous, item];
    });

    return true;
  }

  // Remove product from cart
  function removeFromCart(item: CartItem) {
    setItems((previous) =>
      previous.filter((i) => !isSameItem(i, item))
    );
  }

  // Update product quantity
  function updateQuantity(item: CartItem, quantity: number) {
    if (!Number.isSafeInteger(quantity)) return;

    if (quantity <= 0) {
      removeFromCart(item);
      return;
    }

    const stock = getAvailableStock(products, item);

    if (quantity > stock) return;

    setItems((previous) =>
      previous.map((i) =>
        isSameItem(i, item)
          ? { ...i, quantity }
          : i
      )
    );
  }

  // Empty the cart
  function clearCart() {
    setItems([]);
  }

  // Calculate total number of pieces
  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate subtotal
  const subtotal = roundMoney(items.reduce((total, item) => {
    const product = products.find(
      (p) => p.slug === item.slug
    );

    return total + (product?.price ?? 0) * item.quantity;
  }, 0));

  return (
    <CartContext.Provider
      value={{
        products,
        items,
        totalItems,
        subtotal,
        isReady,
        syncCatalog,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used within a CartProvider"
    );
  }

  return context;
}
