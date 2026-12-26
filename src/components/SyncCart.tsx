"use client";

import { useEffect } from "react";
import { useCart } from "@/context/CartContext";
import type { Catalog } from "@/lib/types";

// Gives the cart the same products, prices and stock that this page shows
export default function SyncCart({ catalog }: { catalog: Catalog }) {
  const { syncCatalog } = useCart();

  useEffect(() => {
    syncCatalog(catalog);
  }, [catalog, syncCatalog]);

  return null;
}
