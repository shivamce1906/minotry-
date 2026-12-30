"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, ROLES } from "@/constants";
import { adminService } from "@/services/admin.service";
import {
  productService,
  type CreateProductDetails,
} from "@/services/product.service";
import { useAppSelector } from "@/store/hooks";
import { selectIsAuthenticated, selectUserRole } from "@/store/selectors/auth.selectors";
import { useAppDispatch } from "@/store/hooks";
import { addToast } from "@/store/slices/ui.slice";

export function useAdminDashboardQuery() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const role = useAppSelector(selectUserRole);

  return useQuery({
    queryKey: QUERY_KEYS.ADMIN.DASHBOARD(),
    queryFn: adminService.getDashboardSummary,
    enabled: isAuthenticated && role === ROLES.ADMIN,
  });
}

export function useCreateOfferMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: adminService.createOffer,
    onSuccess: (offer) => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.STOREFRONT.PRODUCTS(),
      });
      dispatch(
        addToast({
          title: "Offer created",
          description:
            offer.scope === "all"
              ? `Applied ${offer.discountPercent}% to ${offer.updatedCount} products.`
              : `Applied ${offer.discountPercent}% to the selected product.`,
          variant: "primary",
        })
      );
    },
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: async ({
      file,
      product,
    }: {
      file: File;
      product: CreateProductDetails;
    }) => {
      const uploaded = await productService.uploadImage(file);
      try {
        return await productService.create({
          ...product,
          imageSrc: uploaded.url,
          imagePublicIds: [uploaded.publicId],
          gallery: [uploaded.url],
        });
      } catch (error) {
        try {
          await productService.deleteImage(uploaded.publicId);
        } catch (cleanupError) {
          throw new AggregateError(
            [error, cleanupError],
            "Product creation failed and uploaded image cleanup failed."
          );
        }
        throw error;
      }
    },
    onSuccess: (product) => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.STOREFRONT.PRODUCTS(),
      });
      dispatch(
        addToast({
          title: "Product added",
          description: product.name,
          variant: "primary",
        })
      );
    },
  });
}
