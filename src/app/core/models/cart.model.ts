// src/app/core/models/cart.model.ts
export interface CartItemDetail {
  id: number;
  productId: number;
  productNom: string;
  productImageUrl?: string;
  prix: number;
  quantite: number;
  variantId?: number;
}

export interface CartResponse {
  cartId: number;
  items: number;
  lignes: CartItemDetail[];
  sousTotal: number;
  remise: number;
  fraisLivraison: number;
  total: number;
  coupon: string | null;
}

export interface CartItemRequest {
  productId: number;
  variantId?: number;
  quantite: number;
}