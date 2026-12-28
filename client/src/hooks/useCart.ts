"use client";

import { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, STORE_CONSTANTS } from "@/constants";
import { useToggleWishlistMutation } from "@/queries/user.queries";
import { cartService } from "@/services/cart.service";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  addToCart,
  clearCart,
  removeFromCart,
  setCartItems,
  setCartDrawerOpen,
  setWishlistDrawerOpen,
  updateCartQuantity,
} from "@/store/slices/cart.slice";
import { addToast, openModal } from "@/store/slices/ui.slice";
import { selectIsAuthenticated } from "@/store/selectors/auth.selectors";
import {
  selectCartCount,
  selectCartDrawerOpen,
  selectCartItems,
  selectCartMrpTotal,
  selectCartSavings,
  selectCartSubtotal,
  selectCartTotal,
  selectWishlistCount,
  selectWishlistDrawerOpen,
  selectWishlistIds,
} from "@/store/selectors/cart.selectors";
import type { AppliedOfferInfo, Product } from "@/types/storefront.types";
import { extractErrorMessage } from "@/utils/error";

export function useCart() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const toggleWishlistMutation = useToggleWishlistMutation();
  const items = useAppSelector(selectCartItems);
  const wishlistIds = useAppSelector(selectWishlistIds);
  const cartDrawerOpen = useAppSelector(selectCartDrawerOpen);
  const wishlistDrawerOpen = useAppSelector(selectWishlistDrawerOpen);
  const count = useAppSelector(selectCartCount);
  const wishlistCount = useAppSelector(selectWishlistCount);
  const mrpTotal = useAppSelector(selectCartMrpTotal);
  const subtotal = useAppSelector(selectCartSubtotal);
  const savings = useAppSelector(selectCartSavings);
  const totals = useAppSelector(selectCartTotal);

  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const persistCart = useCallback(
    (request: Promise<Awaited<ReturnType<typeof cartService.get>>>, rollback: typeof items) => {
      void request
        .then((cart) => {
          dispatch(setCartItems(cart.items));
          queryClient.setQueryData(QUERY_KEYS.CART.CURRENT(), cart);
        })
        .catch((error: unknown) => {
          dispatch(setCartItems(rollback));
          dispatch(
            addToast({
              title: "Cart update failed",
              description: extractErrorMessage(error),
              variant: "emphasis",
            })
          );
        });
    },
    [dispatch, queryClient]
  );

  const addItem = useCallback(
    (
      product: Product,
      quantity = 1,
      appliedOffer?: AppliedOfferInfo | null
    ) => {
      if (!isAuthenticated) {
        dispatch(openModal(STORE_CONSTANTS.MODAL_IDS.AUTH_REQUIRED));
        return false;
      }
      const previousItems = items;
      dispatch(addToCart({ product, quantity, appliedOffer }));
      persistCart(cartService.add(product.id, quantity), previousItems);
      dispatch(
        addToast({
          title: "Added to bag",
          description: appliedOffer
            ? `${product.name} — ${appliedOffer.discountPercent}% offer auto-applied`
            : product.name,
          variant: "primary",
        })
      );
      return true;
    },
    [dispatch, isAuthenticated, items, persistCart]
  );

  const buyNow = useCallback(
    (
      product: Product,
      quantity = 1,
      appliedOffer?: AppliedOfferInfo | null
    ) => {
      if (!isAuthenticated) {
        dispatch(openModal(STORE_CONSTANTS.MODAL_IDS.AUTH_REQUIRED));
        return false;
      }
      const previousItems = items;
      dispatch(addToCart({ product, quantity, appliedOffer }));
      persistCart(cartService.add(product.id, quantity), previousItems);
      dispatch(setCartDrawerOpen(true));
      return true;
    },
    [dispatch, isAuthenticated, items, persistCart]
  );

  const removeItem = useCallback(
    (productId: string) => {
      const previousItems = items;
      dispatch(removeFromCart(productId));
      if (isAuthenticated) persistCart(cartService.remove(productId), previousItems);
    },
    [dispatch, isAuthenticated, items, persistCart]
  );

  const setQuantity = useCallback(
    (productId: string, quantity: number) => {
      const previousItems = items;
      dispatch(updateCartQuantity({ productId, quantity }));
      if (isAuthenticated) {
        persistCart(
          quantity <= 0
            ? cartService.remove(productId)
            : cartService.setQuantity(productId, quantity),
          previousItems
        );
      }
    },
    [dispatch, isAuthenticated, items, persistCart]
  );

  const clear = useCallback(() => {
    const previousItems = items;
    dispatch(clearCart());
    if (isAuthenticated) persistCart(cartService.clear(), previousItems);
  }, [dispatch, isAuthenticated, items, persistCart]);

  const toggleSaved = useCallback(
    (product: Product) => {
      if (!isAuthenticated) {
        dispatch(openModal(STORE_CONSTANTS.MODAL_IDS.AUTH_REQUIRED));
        return;
      }
      const removing = wishlistSet.has(product.id);
      toggleWishlistMutation.mutate({ product, removing });
    },
    [dispatch, isAuthenticated, wishlistSet, toggleWishlistMutation]
  );

  const openDrawer = useCallback(
    () => dispatch(setCartDrawerOpen(true)),
    [dispatch]
  );

  const closeDrawer = useCallback(
    () => dispatch(setCartDrawerOpen(false)),
    [dispatch]
  );

  const openWishlist = useCallback(() => {
    if (!isAuthenticated) {
      dispatch(openModal(STORE_CONSTANTS.MODAL_IDS.AUTH_REQUIRED));
      return;
    }
    dispatch(setWishlistDrawerOpen(true));
  }, [dispatch, isAuthenticated]);

  const closeWishlist = useCallback(
    () => dispatch(setWishlistDrawerOpen(false)),
    [dispatch]
  );

  return useMemo(
    () => ({
      items,
      wishlistIds,
      wishlistSet,
      cartDrawerOpen,
      wishlistDrawerOpen,
      count,
      wishlistCount,
      mrpTotal,
      subtotal,
      savings,
      totals,
      addItem,
      buyNow,
      removeItem,
      setQuantity,
      clear,
      toggleSaved,
      openDrawer,
      closeDrawer,
      openWishlist,
      closeWishlist,
    }),
    [
      items,
      wishlistIds,
      wishlistSet,
      cartDrawerOpen,
      wishlistDrawerOpen,
      count,
      wishlistCount,
      mrpTotal,
      subtotal,
      savings,
      totals,
      addItem,
      buyNow,
      removeItem,
      setQuantity,
      clear,
      toggleSaved,
      openDrawer,
      closeDrawer,
      openWishlist,
      closeWishlist,
    ]
  );
}
