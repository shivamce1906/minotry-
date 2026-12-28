import type { Metadata } from "next";
import { ProductDetailRoute } from "@/components/products/ProductDetailRoute";

export const metadata: Metadata = {
  title: "Product Details — Mintory",
  description: "Explore product details, availability, and offers from Mintory.",
};

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ sku: string }>;
  searchParams: Promise<{ offer?: string }>;
}) {
  const { sku } = await params;
  const { offer } = await searchParams;

  return (
    <ProductDetailRoute
      sku={decodeURIComponent(sku)}
      offerId={offer}
    />
  );
}
