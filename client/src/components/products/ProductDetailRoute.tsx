"use client";

import { Card } from "@/components/ui";
import { useProductQuery } from "@/queries/storefront.queries";
import { extractErrorMessage } from "@/utils/error";
import { ProductDetailView } from "./ProductDetailView";

export function ProductDetailRoute({
  sku,
  offerId,
}: {
  sku: string;
  offerId?: string;
}) {
  const { data: product, isPending, error } = useProductQuery(sku);

  if (isPending) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <Card role="status">Loading product details...</Card>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <Card role="alert">
          {error
            ? extractErrorMessage(error)
            : "This product could not be found."}
        </Card>
      </div>
    );
  }

  return <ProductDetailView product={product} offerId={offerId} />;
}
