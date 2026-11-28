export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  profileImage?: string;
  address?: string;
  createdAt: string;
}

export interface CustomerRegisterData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface CustomerLoginData {
  email: string;
  password: string;
}
