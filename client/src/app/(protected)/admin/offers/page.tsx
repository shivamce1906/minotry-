"use client";

import React from "react";
import { Tag } from "lucide-react";
import { RoleGate } from "@/components/auth/RoleGate";
import { OfferForm } from "@/components/admin/OfferForm";
import { Alert } from "@/components/ui";
import { ROLES } from "@/constants";

export default function AdminOffersPage() {
  return (
    <RoleGate
      roles={[ROLES.ADMIN]}
      fallback={
        <Alert variant="emphasis" title="Admin access required">
          Only administrators can create product offers.
        </Alert>
      }
    >
      <div className="space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <Tag className="h-4.5 w-4.5" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Store Offers
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Product Offers
          </h1>
          <p className="text-sm text-ink/65">
            Create a discount for every active product or one specific product.
          </p>
        </div>
        <OfferForm />
      </div>
    </RoleGate>
  );
}
