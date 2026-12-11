// In-memory data of the demo shop: products, users, visitor sessions and their carts.
// Everything lives in memory: restarting the server, or calling Shop.reset(), starts clean.
import { randomUUID } from "node:crypto";
import type { ProductCatalog } from "./catalog.js";

export class Product {
  /** The image file in the products folder; null: a drawn placeholder. */
  imagePath: string | null = null;

  constructor(
    public id: number,
    public name: string,
    public category: string,
    public price: number,
    public color: string,
  ) {}

  /** What the pages get: the file path stays on the server. */
  toJSON() {
    return { id: this.id, name: this.name, category: this.category, price: this.price, color: this.color };
  }
}

export class User {
  title = "";
  name = "";
  email = "";
  password = "";
  birthDay = "";
  birthMonth = "";
  birthYear = "";
  newsletter = false;
  offers = false;
  firstName = "";
  lastName = "";
  company = "";
  address1 = "";
  address2 = "";
  country = "";
  state = "";
  city = "";
  zipcode = "";
  mobileNumber = "";

  /** What the checkout page shows: everything but the password. */
  addressView() {
    return {
      title: this.title,
      name: this.name,
      firstName: this.firstName,
      lastName: this.lastName,
      company: this.company,
      address1: this.address1,
      address2: this.address2,
      country: this.country,
      state: this.state,
      city: this.city,
      zipcode: this.zipcode,
      mobileNumber: this.mobileNumber,
    };
  }
}

export class CartItem {
  constructor(
    public product: Product,
    public quantity: number,
  ) {}

  total(): number {
    return this.product.price * this.quantity;
  }
}

/** One browser visitor (a cookie). The cart belongs to the session, so it stays when the visitor signs up or logs in. */
export class Session {
  user: User | null = null;
  cartItems: CartItem[] = [];
  signupName = "";
  signupEmail = "";

  constructor(public id: string) {}

  isLoggedIn(): boolean {
    return this.user !== null;
  }

  addToCart(product: Product, quantity: number): void {
    for (const item of this.cartItems) {
      if (item.product.id === product.id) {
        item.quantity = item.quantity + quantity;
        return;
      }
    }
    this.cartItems.push(new CartItem(product, quantity));
  }

  removeFromCart(productId: number): void {
    const keptItems: CartItem[] = [];
    for (const item of this.cartItems) {
      if (item.product.id !== productId) {
        keptItems.push(item);
      }
    }
    this.cartItems = keptItems;
  }

  cartTotal(): number {
    let total = 0;
    for (const item of this.cartItems) {
      total = total + item.total();
    }
    return total;
  }

  /** The cart as the pages read it. */
  cartView() {
    const items = [];
    for (const item of this.cartItems) {
      items.push({ product: item.product, quantity: item.quantity, total: item.total() });
    }
    return { items: items, total: this.cartTotal() };
  }

  /** Who is visiting, as the header and the signup page read it. */
  sessionView() {
    let user = null;
    if (this.user !== null) {
      user = { name: this.user.name };
    }
    let signup = null;
    if (this.signupEmail !== "") {
      signup = { name: this.signupName, email: this.signupEmail };
    }
    return { user: user, signup: signup };
  }
}

export class Shop {
  static readonly COUNTRIES = ["India", "United States", "Canada", "Australia", "Israel", "New Zealand", "Singapore"];

  private users = new Map<string, User>();
  private sessions = new Map<string, Session>();

  reset(): void {
    this.users.clear();
    this.sessions.clear();
  }

  constructor(private catalog: ProductCatalog) {}

  /** Read again on every call: images copied into the products folder show at once. */
  products(): Product[] {
    return this.catalog.load();
  }

  findProduct(productId: number): Product | null {
    for (const product of this.products()) {
      if (product.id === productId) {
        return product;
      }
    }
    return null;
  }

  /** The visitor's session; a missing or unknown id gets a new one. */
  getSession(sessionId: string | undefined): Session {
    if (sessionId !== undefined) {
      const existing = this.sessions.get(sessionId);
      if (existing !== undefined) {
        return existing;
      }
    }
    const session = new Session(randomUUID());
    this.sessions.set(session.id, session);
    return session;
  }

  emailExists(email: string): boolean {
    return this.users.has(email.toLowerCase());
  }

  register(user: User): void {
    this.users.set(user.email.toLowerCase(), user);
  }

  findUser(email: string, password: string): User | null {
    const user = this.users.get(email.toLowerCase());
    if (user === undefined || user.password !== password) {
      return null;
    }
    return user;
  }

  deleteUser(user: User): void {
    this.users.delete(user.email.toLowerCase());
  }
}
