// FashionShop server: the REST API under /api, and the built React pages (dist/) for every other path.
import express, { NextFunction, Request, Response } from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BannerCatalog } from "./banners.js";
import { ProductCatalog } from "./catalog.js";
import { Session, Shop, User } from "./shop.js";

const SESSION_COOKIE = "demoshop_session";
const PORT = Number(process.env.DEMO_SHOP_PORT || "8090");
const HOST = process.env.DEMO_SHOP_HOST || "0.0.0.0";
const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLIENT_DIR = path.join(ROOT_DIR, "dist");
const PRODUCTS_DIR = path.resolve(ROOT_DIR, process.env.DEMO_SHOP_PRODUCTS_DIR || "products");
const BANNERS_DIR = path.resolve(ROOT_DIR, process.env.DEMO_SHOP_BANNERS_DIR || "banners");

const shop = new Shop(new ProductCatalog(PRODUCTS_DIR));
const bannerCatalog = new BannerCatalog(BANNERS_DIR);
const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.use(express.json());

// ---------- session cookie ----------

function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.cookie;
  if (header === undefined) {
    return undefined;
  }
  for (const part of header.split(";")) {
    const pair = part.trim();
    const equalsAt = pair.indexOf("=");
    if (equalsAt > 0 && pair.substring(0, equalsAt) === name) {
      return decodeURIComponent(pair.substring(equalsAt + 1));
    }
  }
  return undefined;
}

app.use((request: Request, response: Response, next: NextFunction) => {
  const cookieId = readCookie(request, SESSION_COOKIE);
  const session = shop.getSession(cookieId);
  if (cookieId !== session.id) {
    response.cookie(SESSION_COOKIE, session.id, { httpOnly: true, sameSite: "lax" });
  }
  response.locals.session = session;
  next();
});

function sessionOf(response: Response): Session {
  return response.locals.session as Session;
}

function text(value: unknown): string {
  if (typeof value === "string") {
    return value.trim();
  }
  return "";
}

// ---------- session and products ----------

app.get("/api/session", (request, response) => {
  response.json(sessionOf(response).sessionView());
});

app.get("/api/products", (request, response) => {
  response.json(shop.products());
});

app.get("/api/products/:id", (request, response) => {
  const product = shop.findProduct(Number(request.params.id));
  if (product === null) {
    response.status(404).json({ error: "Product not found" });
    return;
  }
  response.json(product);
});

// ---------- home page banner ----------

app.get("/api/banners", (request, response) => {
  response.json(bannerCatalog.load());
});

app.get("/api/banner-image/:id", (request, response) => {
  const banner = bannerCatalog.findBanner(Number(request.params.id));
  if (banner === null) {
    response.status(404).end();
    return;
  }
  response.sendFile(banner.imagePath);
});

app.get("/api/product-image/:id", (request, response) => {
  const product = shop.findProduct(Number(request.params.id));
  if (product === null) {
    response.status(404).end();
    return;
  }
  if (product.imagePath !== null) {
    response.sendFile(product.imagePath);
    return;
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">' +
    `<rect width="300" height="300" fill="${product.color}"/>` +
    '<circle cx="150" cy="125" r="60" fill="#ffffff" fill-opacity="0.35"/>' +
    '<text x="150" y="235" font-family="Arial, sans-serif" font-size="24" fill="#ffffff" text-anchor="middle">' +
    `${product.name}</text></svg>`;
  response.type("image/svg+xml").send(svg);
});

app.get("/api/countries", (request, response) => {
  response.json(Shop.COUNTRIES);
});

// ---------- cart ----------

app.get("/api/cart", (request, response) => {
  response.json(sessionOf(response).cartView());
});

app.post("/api/cart", (request, response) => {
  const product = shop.findProduct(Number(request.body.productId));
  if (product === null) {
    response.status(404).json({ error: "Product not found" });
    return;
  }
  let quantity = Number(request.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) {
    quantity = 1;
  }
  const session = sessionOf(response);
  session.addToCart(product, quantity);
  response.json(session.cartView());
});

app.delete("/api/cart/:productId", (request, response) => {
  const session = sessionOf(response);
  session.removeFromCart(Number(request.params.productId));
  response.json(session.cartView());
});

// ---------- signup / login ----------

app.post("/api/login", (request, response) => {
  const user = shop.findUser(text(request.body.email), text(request.body.password));
  if (user === null) {
    response.status(401).json({ error: "Your email or password is incorrect!" });
    return;
  }
  const session = sessionOf(response);
  session.user = user;
  response.json(session.sessionView());
});

app.post("/api/logout", (request, response) => {
  const session = sessionOf(response);
  session.user = null;
  response.json(session.sessionView());
});

app.post("/api/signup/start", (request, response) => {
  const name = text(request.body.name);
  const email = text(request.body.email);
  if (name === "" || email === "") {
    response.status(400).json({ error: "Name and email are required" });
    return;
  }
  if (shop.emailExists(email)) {
    response.status(409).json({ error: "Email Address already exist!" });
    return;
  }
  const session = sessionOf(response);
  session.signupName = name;
  session.signupEmail = email;
  response.json(session.sessionView());
});

app.post("/api/signup/create", (request, response) => {
  const session = sessionOf(response);
  if (session.signupEmail === "") {
    response.status(400).json({ error: "Start the signup on the login page first" });
    return;
  }
  if (shop.emailExists(session.signupEmail)) {
    response.status(409).json({ error: "Email Address already exist!" });
    return;
  }
  const body = request.body;
  const user = new User();
  user.title = text(body.title);
  user.name = session.signupName;
  user.email = session.signupEmail;
  user.password = text(body.password);
  user.birthDay = text(body.days);
  user.birthMonth = text(body.months);
  user.birthYear = text(body.years);
  user.newsletter = text(body.newsletter) !== "";
  user.offers = text(body.optin) !== "";
  user.firstName = text(body.first_name);
  user.lastName = text(body.last_name);
  user.company = text(body.company);
  user.address1 = text(body.address1);
  user.address2 = text(body.address2);
  user.country = text(body.country);
  user.state = text(body.state);
  user.city = text(body.city);
  user.zipcode = text(body.zipcode);
  user.mobileNumber = text(body.mobile_number);

  const required = [user.password, user.firstName, user.lastName, user.address1, user.country,
                    user.state, user.city, user.zipcode, user.mobileNumber];
  for (const value of required) {
    if (value === "") {
      response.status(400).json({ error: "Please fill in every required field" });
      return;
    }
  }

  shop.register(user);
  session.user = user;
  session.signupName = "";
  session.signupEmail = "";
  response.json(session.sessionView());
});

app.delete("/api/account", (request, response) => {
  const session = sessionOf(response);
  if (session.user === null) {
    response.status(401).json({ error: "Not logged in" });
    return;
  }
  shop.deleteUser(session.user);
  session.user = null;
  response.json(session.sessionView());
});

// ---------- checkout ----------

app.get("/api/checkout", (request, response) => {
  const session = sessionOf(response);
  if (session.user === null) {
    response.status(401).json({ error: "Not logged in" });
    return;
  }
  response.json({ address: session.user.addressView(), cart: session.cartView() });
});

app.post("/api/orders", (request, response) => {
  const session = sessionOf(response);
  if (session.user === null) {
    response.status(401).json({ error: "Not logged in" });
    return;
  }
  if (session.cartItems.length === 0) {
    response.status(400).json({ error: "Cart is empty!" });
    return;
  }
  // Demo payment: the card fields are only checked for their format, never kept or sent anywhere.
  const paymentError = checkPayment(request.body);
  if (paymentError !== "") {
    response.status(400).json({ error: paymentError });
    return;
  }
  session.cartItems = [];
  response.json({ placed: true, message: "Your order has been placed successfully!" });
});

function checkPayment(body: Record<string, unknown>): string {
  const nameOnCard = text(body.nameOnCard);
  const cardNumber = text(body.cardNumber).split(" ").join("");
  const cvc = text(body.cvc);
  const expiryMonth = text(body.expiryMonth);
  const expiryYear = text(body.expiryYear);

  if (nameOnCard === "" || cardNumber === "" || cvc === "" || expiryMonth === "" || expiryYear === "") {
    return "Please fill in every payment field";
  }
  if (!/^\d{12,19}$/.test(cardNumber)) {
    return "Card Number must be 12 to 19 digits";
  }
  if (!/^\d{3,4}$/.test(cvc)) {
    return "CVC must be 3 or 4 digits";
  }
  const month = Number(expiryMonth);
  if (!/^\d{1,2}$/.test(expiryMonth) || month < 1 || month > 12) {
    return "Expiration month must be 01 to 12";
  }
  if (!/^\d{4}$/.test(expiryYear)) {
    return "Expiration year must be 4 digits (YYYY)";
  }
  return "";
}

// ---------- contact us ----------

app.post("/api/contact", upload.single("upload_file"), (request, response) => {
  if (text(request.body.name) === "" || text(request.body.email) === "") {
    response.status(400).json({ error: "Name and email are required" });
    return;
  }
  // The demo keeps nothing: the message and the file are dropped.
  response.json({ message: "Success! Your details have been submitted successfully." });
});

// ---------- test support ----------

app.post("/api/reset", (request, response) => {
  shop.reset();
  response.json({ reset: true });
});

app.get("/api/health", (request, response) => {
  response.json({ status: "ok" });
});

app.use("/api", (request, response) => {
  response.status(404).json({ error: "Not found" });
});

// ---------- the React pages ----------

app.use(express.static(CLIENT_DIR));
app.get("*", (request, response) => {
  response.sendFile(path.join(CLIENT_DIR, "index.html"), (error) => {
    if (error) {
      response.status(500).send("The pages are not built yet: run npm run build first.");
    }
  });
});

app.listen(PORT, HOST, () => {
  console.log(`FashionShop running on http://localhost:${PORT}`);
  console.log(`Products folder: ${PRODUCTS_DIR}`);
  console.log(`Banners folder: ${BANNERS_DIR}`);
});
