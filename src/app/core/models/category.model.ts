export interface Category {
  id: number;
  nom: string;
  description: string;
  parentId: number | null;
  parentNom: string | null;
  sousCategories: Category[];
}