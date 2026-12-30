"use client";

import React, { useCallback, useMemo, useState } from "react";
import { ImagePlus, PackagePlus } from "lucide-react";
import { Alert, Button, Card, Input } from "@/components/ui";
import { useCreateProductMutation } from "@/queries/admin.queries";
import { useCategoriesQuery } from "@/queries/storefront.queries";
import type { Product } from "@/types/storefront.types";
import { extractErrorMessage } from "@/utils/error";

type ProductTag = Product["tags"][number];

export function AddProductForm() {
  const createProductMutation = useCreateProductMutation();
  const {
    data: categories = [],
    isPending: categoriesPending,
    isError: categoriesError,
  } = useCategoriesQuery();

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [stock, setStock] = useState("");
  const [maxStock, setMaxStock] = useState("");
  const [badge, setBadge] = useState("");
  const [description, setDescription] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [specsText, setSpecsText] = useState("");
  const [tag, setTag] = useState<ProductTag | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const selectedCategory = useMemo(
    () => categories.find((category) => category.slug === categorySlug),
    [categories, categorySlug]
  );

  const resetMutation = useCallback(() => {
    setValidationError(null);
    createProductMutation.reset();
  }, [createProductMutation]);

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      resetMutation();

      const normalizedName = name.trim();
      const normalizedSku = sku.trim();
      const numericPrice = Number(price);
      const numericOriginalPrice = originalPrice.trim()
        ? Number(originalPrice)
        : undefined;
      const numericStock = Number(stock);
      const numericMaxStock = Number(maxStock);

      if (normalizedName.length < 2 || normalizedSku.length < 2) {
        setValidationError("Name and SKU are required.");
        return;
      }
      if (!selectedCategory) {
        setValidationError("Select a product category.");
        return;
      }
      if (
        price.trim().length === 0 ||
        !Number.isFinite(numericPrice) ||
        numericPrice < 0
      ) {
        setValidationError("Price must be a valid non-negative number.");
        return;
      }
      if (
        numericOriginalPrice !== undefined &&
        (!Number.isFinite(numericOriginalPrice) ||
          numericOriginalPrice < numericPrice)
      ) {
        setValidationError("Original price must be at least the sale price.");
        return;
      }
      if (
        stock.trim().length === 0 ||
        maxStock.trim().length === 0 ||
        !Number.isInteger(numericStock) ||
        numericStock < 0 ||
        !Number.isInteger(numericMaxStock) ||
        numericMaxStock < numericStock
      ) {
        setValidationError(
          "Stock must be a whole number and maximum stock cannot be lower."
        );
        return;
      }
      if (description.trim().length < 1) {
        setValidationError("Product description is required.");
        return;
      }
      if (!file) {
        setValidationError("Upload a product image.");
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setValidationError("Use a JPEG, PNG, or WebP image.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setValidationError("Image size must be 5 MB or smaller.");
        return;
      }

      const highlights = highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      const specs: Array<{ label: string; value: string }> = [];
      for (const line of specsText.split("\n")) {
        const entry = line.trim();
        if (!entry) continue;
        const separatorIndex = entry.indexOf(":");
        if (separatorIndex <= 0 || separatorIndex === entry.length - 1) {
          setValidationError(
            "Each specification must use the format Label: Value."
          );
          return;
        }
        specs.push({
          label: entry.slice(0, separatorIndex).trim(),
          value: entry.slice(separatorIndex + 1).trim(),
        });
      }

      createProductMutation.mutate({
        file,
        product: {
          sku: normalizedSku,
          name: normalizedName,
          category: selectedCategory.name,
          categorySlug: selectedCategory.slug,
          price: numericPrice,
          ...(numericOriginalPrice !== undefined
            ? { originalPrice: numericOriginalPrice }
            : {}),
          rating: 0,
          reviewCount: 0,
          stock: numericStock,
          maxStock: numericMaxStock,
          ...(badge.trim() ? { badge: badge.trim() } : {}),
          tags: tag ? [tag] : [],
          description: description.trim(),
          highlights,
          specs,
        },
      });
    },
    [
      badge,
      createProductMutation,
      description,
      highlightsText,
      name,
      originalPrice,
      price,
      resetMutation,
      selectedCategory,
      sku,
      specsText,
      stock,
      tag,
      maxStock,
      file,
    ]
  );

  return (
    <Card className="space-y-5">
      <div>
        <div className="flex items-center gap-2.5">
          <PackagePlus className="h-5 w-5 text-primary" />
          <h2 className="text-base font-bold text-ink">Add New Product</h2>
        </div>
        <p className="mt-1 text-sm text-ink/60">
          Upload an image and add the product details shown in the store.
        </p>
      </div>

      {validationError && <Alert variant="emphasis">{validationError}</Alert>}
      {createProductMutation.isError && (
        <Alert variant="emphasis">
          {extractErrorMessage(createProductMutation.error)}
        </Alert>
      )}
      {createProductMutation.isSuccess && (
        <Alert variant="primary" title="Product added">
          {createProductMutation.data.name} was added to the store.
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Product name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              resetMutation();
            }}
            placeholder="Wireless desk lamp"
          />
          <Input
            label="SKU"
            value={sku}
            onChange={(event) => {
              setSku(event.target.value);
              resetMutation();
            }}
            placeholder="MNT-LT-001"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="product-category" className="text-sm font-medium text-ink/85">
            Category
          </label>
          <select
            id="product-category"
            value={categorySlug}
            disabled={categoriesPending}
            onChange={(event) => {
              setCategorySlug(event.target.value);
              resetMutation();
            }}
            className="min-h-[48px] w-full rounded-xl border border-ink/15 bg-surface px-4 text-sm text-ink hover:border-ink/30 focus:border-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">
              {categoriesPending ? "Loading categories..." : "Select category"}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          {categoriesError && (
            <p role="alert" className="text-xs text-ink/65">
              Could not load categories. Please refresh and try again.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Sale price"
            type="number"
            min={0}
            step="0.01"
            value={price}
            onChange={(event) => {
              setPrice(event.target.value);
              resetMutation();
            }}
            placeholder="1999"
          />
          <Input
            label="Original price (optional)"
            type="number"
            min={0}
            step="0.01"
            value={originalPrice}
            onChange={(event) => {
              setOriginalPrice(event.target.value);
              resetMutation();
            }}
            placeholder="2499"
          />
          <Input
            label="Current stock"
            type="number"
            min={0}
            step={1}
            value={stock}
            onChange={(event) => {
              setStock(event.target.value);
              resetMutation();
            }}
            placeholder="10"
          />
          <Input
            label="Maximum stock"
            type="number"
            min={0}
            step={1}
            value={maxStock}
            onChange={(event) => {
              setMaxStock(event.target.value);
              resetMutation();
            }}
            placeholder="50"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Badge (optional)"
            value={badge}
            onChange={(event) => {
              setBadge(event.target.value);
              resetMutation();
            }}
            placeholder="NEW"
            maxLength={40}
          />
          <div className="space-y-1.5">
            <label htmlFor="product-tag" className="text-sm font-medium text-ink/85">
              Product tag
            </label>
            <select
              id="product-tag"
              value={tag}
              onChange={(event) => {
                setTag(event.target.value as ProductTag | "");
                resetMutation();
              }}
              className="min-h-[48px] w-full rounded-xl border border-ink/15 bg-surface px-4 text-sm text-ink hover:border-ink/30 focus:border-primary"
            >
              <option value="">No tag</option>
              <option value="bestseller">Bestseller</option>
              <option value="new">New</option>
              <option value="top-rated">Top rated</option>
              <option value="flash">Flash offer</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="product-image" className="text-sm font-medium text-ink/85">
            Product image
          </label>
          <label
            htmlFor="product-image"
            className="flex min-h-[96px] cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-ink/25 bg-ink/[0.025] px-4 text-center text-sm text-ink/65 hover:border-primary/50 hover:bg-primary/[0.04]"
          >
            <ImagePlus className="h-5 w-5 text-primary" />
            <span>
              {file ? file.name : "Choose JPEG, PNG, or WebP (max 5 MB)"}
            </span>
          </label>
          <input
            id="product-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              resetMutation();
            }}
            className="sr-only"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="product-description" className="text-sm font-medium text-ink/85">
            Description
          </label>
          <textarea
            id="product-description"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              resetMutation();
            }}
            rows={4}
            maxLength={5000}
            placeholder="Describe the product..."
            className="w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink/40 hover:border-ink/30 focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="product-highlights" className="text-sm font-medium text-ink/85">
              Highlights (one per line)
            </label>
            <textarea
              id="product-highlights"
              value={highlightsText}
              onChange={(event) => {
                setHighlightsText(event.target.value);
                resetMutation();
              }}
              rows={5}
              placeholder={"Fast wireless charging\nCompact design"}
              className="w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink/40 hover:border-ink/30 focus:border-primary"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="product-specs" className="text-sm font-medium text-ink/85">
              Specifications (Label: Value per line)
            </label>
            <textarea
              id="product-specs"
              value={specsText}
              onChange={(event) => {
                setSpecsText(event.target.value);
                resetMutation();
              }}
              rows={5}
              placeholder={"Material: Aluminum\nWeight: 300 g"}
              className="w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink/40 hover:border-ink/30 focus:border-primary"
            />
          </div>
        </div>

        <Button
          type="submit"
          fullWidth
          isLoading={createProductMutation.isPending}
          disabled={categoriesPending || categories.length === 0}
          leftIcon={<PackagePlus className="h-4 w-4" />}
        >
          Add product
        </Button>
      </form>
    </Card>
  );
}
