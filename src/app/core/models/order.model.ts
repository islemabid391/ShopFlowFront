export type OrderStatus =
  'PENDING'|'PAID'|'PROCESSING'|'SHIPPED'|'DELIVERED'|'CANCELLED'|'REFUNDED';

export interface OrderItem {
  productId: number;
  productNom: string;
  quantite: number;
  prixUnitaire: number;
}

export interface Order {
  id: number;
  numeroCommande: string;
  statut: OrderStatus;
  sousTotal: number;
  fraisLivraison: number;
  totalTTC: number;
  dateCommande: string;
  customerNom: string;
  adresseLivraison: string;
  lignes: OrderItem[];
}

export interface OrderRequest {
  addressId: number;
}