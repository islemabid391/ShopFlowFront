export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number;
  email: string;
  prenom: string;
  nom: string;
  role: 'ADMIN' | 'SELLER' | 'CUSTOMER';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  prenom: string;
  nom: string;
  email: string;
  password: string;
  role: 'CUSTOMER' | 'SELLER';
  nomBoutique?: string;
  descriptionBoutique?: string;
}