'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, CartItem, PrintType, FinishType, PackageOption, PackageId } from '../types';
import { DISCOUNT_TIERS, PACKAGE_OPTIONS } from '../data/products';

export const getCartItemPackage = (item: CartItem): PackageOption => {
  return item.selectedPackage || PACKAGE_OPTIONS[0];
};

export const getCartItemUnitPrice = (item: CartItem): number => {
  return item.selectedPackage ? item.selectedPackage.price : item.product.price;
};

interface DiscountResult {
  percent: number;
  amount: number;
  tierLabel: string;
}

interface NextTierResult {
  neededQuantity: number;
  nextTierPercent: number;
  nextTierLabel: string;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  addItem: (
    product: Product,
    quantity?: number,
    selectedPrintType?: PrintType,
    selectedFinish?: FinishType,
    selectedPackage?: PackageOption
  ) => void;
  removeItem: (
    productId: string,
    selectedPrintType?: PrintType,
    selectedFinish?: FinishType,
    packageId?: PackageId
  ) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    selectedPrintType?: PrintType,
    selectedFinish?: FinishType,
    packageId?: PackageId
  ) => void;
  updateItemPackage: (
    productId: string,
    selectedPrintType: PrintType,
    selectedFinish: FinishType,
    currentPackageId: PackageId,
    nextPackage: PackageOption
  ) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getTotalUnits: () => number;
  getSubtotal: () => number;
  getDiscount: () => DiscountResult;
  getTotal: () => number;
  getNextTier: () => NextTierResult | null;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      setIsOpen: (isOpen) => set({ isOpen }),

      addItem: (product, quantity = 1, selectedPrintType, selectedFinish, selectedPackage) => {
        const printType = selectedPrintType || product.printType;
        const finish = selectedFinish || product.finish;
        const pkg = selectedPackage || PACKAGE_OPTIONS[0];

        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) =>
              item.product.id === product.id &&
              item.selectedPrintType === printType &&
              item.selectedFinish === finish &&
              getCartItemPackage(item).id === pkg.id
          );

          if (existingIndex > -1) {
            const updated = [...state.items];
            updated[existingIndex] = {
              ...updated[existingIndex],
              quantity: updated[existingIndex].quantity + quantity,
            };
            return { items: updated, isOpen: true };
          }

          return {
            items: [
              ...state.items,
              {
                product,
                quantity,
                selectedPrintType: printType,
                selectedFinish: finish,
                selectedPackage: pkg,
              },
            ],
            isOpen: true,
          };
        });
      },

      removeItem: (productId, selectedPrintType, selectedFinish, packageId) => {
        set((state) => ({
          items: state.items.filter((item) => {
            const matchesId = item.product.id === productId;
            const matchesPrint = !selectedPrintType || item.selectedPrintType === selectedPrintType;
            const matchesFinish = !selectedFinish || item.selectedFinish === selectedFinish;
            const matchesPkg = !packageId || getCartItemPackage(item).id === packageId;
            return !(matchesId && matchesPrint && matchesFinish && matchesPkg);
          }),
        }));
      },

      updateQuantity: (productId, quantity, selectedPrintType, selectedFinish, packageId) => {
        if (quantity <= 0) {
          get().removeItem(productId, selectedPrintType, selectedFinish, packageId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) => {
            const matchesId = item.product.id === productId;
            const matchesPrint = !selectedPrintType || item.selectedPrintType === selectedPrintType;
            const matchesFinish = !selectedFinish || item.selectedFinish === selectedFinish;
            const matchesPkg = !packageId || getCartItemPackage(item).id === packageId;
            if (matchesId && matchesPrint && matchesFinish && matchesPkg) {
              return { ...item, quantity };
            }
            return item;
          }),
        }));
      },

      updateItemPackage: (productId, selectedPrintType, selectedFinish, currentPackageId, nextPackage) => {
        if (currentPackageId === nextPackage.id) return;

        set((state) => {
          const targetIdx = state.items.findIndex(
            (item) =>
              item.product.id === productId &&
              item.selectedPrintType === selectedPrintType &&
              item.selectedFinish === selectedFinish &&
              getCartItemPackage(item).id === currentPackageId
          );

          if (targetIdx === -1) return state;

          const existingNextIdx = state.items.findIndex(
            (item, idx) =>
              idx !== targetIdx &&
              item.product.id === productId &&
              item.selectedPrintType === selectedPrintType &&
              item.selectedFinish === selectedFinish &&
              getCartItemPackage(item).id === nextPackage.id
          );

          const updated = [...state.items];
          if (existingNextIdx > -1) {
            updated[existingNextIdx] = {
              ...updated[existingNextIdx],
              quantity: updated[existingNextIdx].quantity + updated[targetIdx].quantity,
            };
            updated.splice(targetIdx, 1);
          } else {
            updated[targetIdx] = {
              ...updated[targetIdx],
              selectedPackage: nextPackage,
            };
          }

          return { items: updated };
        });
      },

      clearCart: () => set({ items: [] }),

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getTotalUnits: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + getCartItemUnitPrice(item) * item.quantity,
          0
        );
      },

      getDiscount: () => {
        const totalUnits = get().getTotalUnits();
        const subtotal = get().getSubtotal();

        let appliedTier = DISCOUNT_TIERS[0];
        for (const tier of DISCOUNT_TIERS) {
          if (totalUnits >= tier.minQuantity) {
            appliedTier = tier;
          }
        }

        const discountAmount = (subtotal * appliedTier.discountPercent) / 100;
        return {
          percent: appliedTier.discountPercent,
          amount: discountAmount,
          tierLabel: appliedTier.label,
        };
      },

      getNextTier: () => {
        const totalUnits = get().getTotalUnits();
        for (let i = 0; i < DISCOUNT_TIERS.length; i++) {
          if (totalUnits < DISCOUNT_TIERS[i].minQuantity) {
            return {
              neededQuantity: DISCOUNT_TIERS[i].minQuantity - totalUnits,
              nextTierPercent: DISCOUNT_TIERS[i].discountPercent,
              nextTierLabel: DISCOUNT_TIERS[i].label,
            };
          }
        }
        return null;
      },

      getTotal: () => {
        const subtotal = get().getSubtotal();
        const discount = get().getDiscount();
        return Math.max(0, subtotal - discount.amount);
      },
    }),
    {
      name: 'cine-euro-cart-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
