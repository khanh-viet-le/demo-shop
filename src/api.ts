// Calls to the FashionShop server. A failed call throws ApiError with the server's message.
import { Banner, Cart, CheckoutInfo, OrderRequest, Product, SessionInfo } from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function call<T>(method: string, url: string, body?: unknown): Promise<T> {
  const options: RequestInit = { method: method, credentials: "same-origin", headers: {} };
  if (body instanceof FormData) {
    options.body = body;
  } else if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(response.status, data.error || "Request failed");
  }
  return data as T;
}

export function productImageUrl(productId: number): string {
  return `/api/product-image/${productId}`;
}

export function bannerImageUrl(bannerId: number): string {
  return `/api/banner-image/${bannerId}`;
}

export const api = {
  getBanners: () => call<Banner[]>("GET", "/api/banners"),
  getSession: () => call<SessionInfo>("GET", "/api/session"),
  getProducts: () => call<Product[]>("GET", "/api/products"),
  getProduct: (productId: number) => call<Product>("GET", `/api/products/${productId}`),
  getCountries: () => call<string[]>("GET", "/api/countries"),

  getCart: () => call<Cart>("GET", "/api/cart"),
  addToCart: (productId: number, quantity: number) => call<Cart>("POST", "/api/cart", { productId, quantity }),
  removeFromCart: (productId: number) => call<Cart>("DELETE", `/api/cart/${productId}`),

  login: (email: string, password: string) => call<SessionInfo>("POST", "/api/login", { email, password }),
  logout: () => call<SessionInfo>("POST", "/api/logout"),
  startSignup: (name: string, email: string) => call<SessionInfo>("POST", "/api/signup/start", { name, email }),
  createAccount: (fields: Record<string, string>) => call<SessionInfo>("POST", "/api/signup/create", fields),
  deleteAccount: () => call<SessionInfo>("DELETE", "/api/account"),

  getCheckout: () => call<CheckoutInfo>("GET", "/api/checkout"),
  placeOrder: (order: OrderRequest) => call<{ placed: boolean; message: string }>("POST", "/api/orders", order),

  sendContact: (form: FormData) => call<{ message: string }>("POST", "/api/contact", form),
};
