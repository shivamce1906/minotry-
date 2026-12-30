"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Percent, Tag } from "lucide-react";
import { Alert, Button, Card, Checkbox, Input } from "@/components/ui";
import { useCreateOfferMutation } from "@/queries/admin.queries";
import { useProductsQuery } from "@/queries/storefront.queries";
import { extractErrorMessage } from "@/utils/error";

export function OfferForm() {
  const createOfferMutation = useCreateOfferMutation();
  const {
    data: products = [],
    isPending: productsPending,
    isError: productsError,
  } = useProductsQuery();

  const [label, setLabel] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [applyToAll, setApplyToAll] = useState(true);
  const [productId, setProductId] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const productOptions = useMemo(
    () =>
      products.map((product) => ({
        id: product.id,
        label: `${product.name} (${product.sku})`,
      })),
    [products]
  );

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setValidationError(null);
      createOfferMutation.reset();

      const normalizedLabel = label.trim();
      const percent = Number(discountPercent);

      if (normalizedLabel.length < 2) {
        setValidationError("Offer label must be at least 2 characters.");
        return;
      }
      if (!Number.isFinite(percent) || percent < 1 || percent > 100) {
        setValidationError("Discount must be between 1% and 100%.");
        return;
      }
      if (!applyToAll && !productId) {
        setValidationError("Select a product for this offer.");
        return;
      }

      createOfferMutation.mutate({
        label: normalizedLabel,
        discountPercent: percent,
        ...(applyToAll ? {} : { productId }),
      });
    },
    [
      applyToAll,
      createOfferMutation,
      discountPercent,
      label,
      productId,
    ]
  );

  const handleApplyToAllChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setApplyToAll(event.target.checked);
      setValidationError(null);
      createOfferMutation.reset();
      if (event.target.checked) setProductId("");
    },
    [createOfferMutation]
  );

  return (
    <Card className="space-y-5">
      <div>
        <div className="flex items-center gap-2.5">
          <Tag className="h-5 w-5 text-primary" />
          <h2 className="text-base font-bold text-ink">Create Product Offer</h2>
        </div>
        <p className="mt-1 text-sm text-ink/60">
          Apply a discount to every active product or choose one specific product.
        </p>
      </div>

      {validationError && (
        <Alert variant="emphasis">{validationError}</Alert>
      )}
      {createOfferMutation.isError && (
        <Alert variant="emphasis">
          {extractErrorMessage(createOfferMutation.error)}
        </Alert>
      )}
      {createOfferMutation.isSuccess && createOfferMutation.data && (
        <Alert variant="primary" title="Offer created">
          {createOfferMutation.data.scope === "all"
            ? `${createOfferMutation.data.discountPercent}% offer applied to ${createOfferMutation.data.updatedCount} active products.`
            : `${createOfferMutation.data.discountPercent}% offer applied to the selected product.`}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Offer label"
          value={label}
          onChange={(event) => {
            setLabel(event.target.value);
            setValidationError(null);
            createOfferMutation.reset();
          }}
          placeholder="Example: Weekend Sale"
          maxLength={80}
          leftIcon={<Tag className="h-4 w-4" />}
        />

        <Input
          label="Discount percentage"
          type="number"
          min={1}
          max={100}
          step={1}
          value={discountPercent}
          onChange={(event) => {
            setDiscountPercent(event.target.value);
            setValidationError(null);
            createOfferMutation.reset();
          }}
          placeholder="20"
          leftIcon={<Percent className="h-4 w-4" />}
        />

        <Checkbox
          label="Apply this offer to all active products"
          checked={applyToAll}
          onChange={handleApplyToAllChange}
        />

        {!applyToAll && (
          <div className="space-y-1.5">
            <label
              htmlFor="offer-product"
              className="text-sm font-medium text-ink/85"
            >
              Specific product
            </label>
            <select
              id="offer-product"
              value={productId}
              disabled={productsPending}
              onChange={(event) => {
                setProductId(event.target.value);
                setValidationError(null);
                createOfferMutation.reset();
              }}
              className="min-h-[48px] w-full rounded-xl border border-ink/15 bg-surface px-4 text-sm text-ink hover:border-ink/30 focus:border-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {productsPending ? "Loading products..." : "Select a product"}
              </option>
              {productOptions.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.label}
                </option>
              ))}
            </select>
            {productsError && (
              <p role="alert" className="text-xs text-ink/65">
                Could not load products. Please refresh and try again.
              </p>
            )}
          </div>
        )}

        <Button
          type="submit"
          fullWidth
          isLoading={createOfferMutation.isPending}
          disabled={!applyToAll && (productsPending || products.length === 0)}
          leftIcon={<Tag className="h-4 w-4" />}
        >
          Create offer
        </Button>
      </form>
    </Card>
  );
}
