export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  color: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  total: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

export interface SessionInfo {
  user: { name: string } | null;
  signup: { name: string; email: string } | null;
}

export interface Address {
  title: string;
  name: string;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export interface CheckoutInfo {
  address: Address;
  cart: Cart;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
}

export interface OrderRequest {
  message: string;
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}
