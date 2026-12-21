export interface CouponLike {
  type: string;
  value: number;
  minTotal: number;
}

/** Kupon indirim tutarı: minimum tutar altı 0; sabit indirim ara toplamı aşamaz. */
export function calcDiscount(subtotal: number, coupon: CouponLike | null): number {
  if (!coupon) return 0;
  if (subtotal < coupon.minTotal) return 0;
  if (coupon.type === "fixed") return Math.min(subtotal, coupon.value);
  return Math.min(subtotal, (subtotal * coupon.value) / 100);
}
