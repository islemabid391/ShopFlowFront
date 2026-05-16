export interface Review {
  id:           number;
  note:         number;
  commentaire:  string;
  dateCreation: string;
  approuve:     boolean;
  customerNom:  string;
  customerId:   number;
  productId:    number;
  productNom:   string;
}

export interface ReviewRequest {
  productId:   number;
  note:        number;
  commentaire: string;
}