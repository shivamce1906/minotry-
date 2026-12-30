"use client";

import React from "react";
import { PackagePlus } from "lucide-react";
import { RoleGate } from "@/components/auth/RoleGate";
import { AddProductForm } from "@/components/admin/AddProductForm";
import { Alert } from "@/components/ui";
import { ROLES } from "@/constants";

export default function AddProductPage() {
  return (
    <RoleGate
      roles={[ROLES.ADMIN]}
      fallback={
        <Alert variant="emphasis" title="Admin access required">
          Only administrators can add products.
        </Alert>
      }
    >
      <div className="space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <PackagePlus className="h-4.5 w-4.5" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Product Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Add Product
          </h1>
          <p className="text-sm text-ink/65">
            Upload the product image and add all store details.
          </p>
        </div>
        <AddProductForm />
      </div>
    </RoleGate>
  );
}
