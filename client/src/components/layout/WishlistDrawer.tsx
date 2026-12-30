"use client";

import React, { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2, X } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { useCart } from "@/hooks/useCart";
import { useProductsQuery } from "@/queries/storefront.queries";
import { formatPrice, getProductUrl } from "@/utils/pricing";

export function WishlistDrawer() {
  const {
    wishlistIds,
    wishlistDrawerOpen,
    toggleSaved,
    closeWishlist,
  } = useCart();
  const { data: products = [], isPending } = useProductsQuery();

  const wishlistProducts = useMemo(
    () => products.filter((product) => wishlistIds.includes(product.id)),
    [products, wishlistIds]
  );

  useEffect(() => {
    if (!wishlistDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeWishlist();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [wishlistDrawerOpen, closeWishlist]);

  if (!wishlistDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
    >
      <div
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
        onClick={closeWishlist}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full flex-col bg-surface shadow-2xl shadow-ink/25 sm:max-w-md">
        <div className="flex h-16 items-center justify-between border-b border-ink/10 px-5">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-ink">Your Wishlist</h2>
            <Badge variant="primary" className="font-mono">
              {wishlistIds.length}
            </Badge>
          </div>
          <button
            type="button"
            onClick={closeWishlist}
            aria-label="Close wishlist"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-ink/60 hover:bg-ink/5 hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {isPending ? (
            <p className="py-12 text-center text-sm text-ink/60">
              Loading your wishlist...
            </p>
          ) : wishlistProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink/[0.05] text-ink/40">
                <Heart className="h-6 w-6" />
              </div>
              <p className="text-base font-bold text-ink">
                Your wishlist is empty
              </p>
              <p className="max-w-xs text-sm text-ink/60">
                Save products you love and they will appear here.
              </p>
              <Link href="/products" onClick={closeWishlist}>
                <Button variant="primary" size="sm" className="mt-2">
                  Browse products
                </Button>
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {wishlistProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex gap-3.5 rounded-2xl border border-ink/10 bg-surface p-3"
                >
                  <Link
                    href={getProductUrl(product.sku)}
                    onClick={closeWishlist}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-ink/[0.04]"
                  >
                    <Image
                      src={product.imageSrc}
                      alt={product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <Link
                        href={getProductUrl(product.sku)}
                        onClick={closeWishlist}
                        className="text-sm font-semibold leading-snug text-ink transition-colors hover:text-primary"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 text-xs text-ink/55">
                        {product.category}
                      </p>
                    </div>

                    <div className="flex items-end justify-between gap-3 pt-2">
                      <p className="text-sm font-bold font-mono text-ink">
                        {formatPrice(product.price)}
                      </p>
                      <button
                        type="button"
                        onClick={() => toggleSaved(product)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-ink/55 hover:bg-ink/5 hover:text-ink cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
