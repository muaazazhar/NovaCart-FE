import { useCartLines } from '@/shared/hooks/useCartLines';

/** Keeps local cart in sync with resolvable products app-wide (badge + pages). */
export function CartReconciler() {
  useCartLines();
  return null;
}
