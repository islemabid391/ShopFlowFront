export interface Product {
  id: number;
  nom: string;
  description: string;
  prix: number;
  prixPromo?: number;
  stock: number;
  actif: boolean;
  enPromotion: boolean;
  imageUrl?: string;
  dateCreation: string;
  sellerNom: string;
  sellerId: number;
  categories: string[];
  noteMoyenne?: number;
  nombreAvis: number;
}

export interface ProductRequest {
  nom: string;
  description: string;
  prix: number;
  prixPromo?: number;
  stock: number;
  imageUrl?: string;
  categoryIds: number[];
}
export type ProductPage = PageResponse<Product>;
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}