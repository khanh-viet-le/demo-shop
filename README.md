# FashionShop

Local practice shop for automation demos: React + TypeScript pages and an Express + TypeScript server in one source.
All data is in memory.

## Run

Requires Node.js 20 or newer and npm.

```
npm install
npm run build
npm start
```

Open http://localhost:8090. The server serves the API (`/api/...`) and the built pages on the same port.
Change the port with the `DEMO_SHOP_PORT` environment variable.

After changing the pages, run `npm run build` again and restart `npm start`.

### While developing

Two terminals: `npm run dev:server` (API on 8090, restarts on change) and `npm run dev:client`
(pages on http://localhost:5173 with live reload; `/api` is forwarded to 8090).

### Docker

```
docker build -t demo-shop .
docker run -d --name demo-shop --restart unless-stopped -p 8090:8090 -v "%cd%\products:/app/products" demo-shop
```

## Products = images in `products/`

Copy images into `products/`: one image = one product, shown after a page refresh (no restart, no build).

File name `<Category>_<Name>_<Price>.jpg`, for example `Women-Tops_Blue Top_500.jpg` → Blue Top, Women > Tops, Rs. 500.
A name without `_` is just the product name, with an automatic price. Products are listed in file-name order.
With no image in the folder, the shop shows 6 sample products. Another folder: `DEMO_SHOP_PRODUCTS_DIR`.

Product ids follow the file order, so adding or removing images can change which product is "first" in a test.

## Home page banner = images in `banners/`

Copy wide images (about 1920 x 800) into `banners/`: one image = one slide, shown after a page refresh.
Slides change every 5 seconds (paused while the mouse is on the banner), with a progress bar and prev / next buttons.

File name `<Title>_<Subtitle>.jpg`, for example `Fall Winter 26_New Collection.jpg`. `Summer Sale.jpg` gives a title only,
`1.jpg` (digits only) a picture with no text. With no image in the folder, the plain welcome banner is shown.
Another folder: `DEMO_SHOP_BANNERS_DIR`.

## Clean start before a demo

```
curl -X POST http://localhost:8090/api/reset
```

Clears every account, session and cart. Restarting the server does the same.

## Pages

| URL | What |
|---|---|
| `/` | Home, Features Items |
| `/products` | All Products; hover a card → Add to cart → "Added!" popup (View Cart / Continue Shopping) |
| `/product_details/:id` | Product details with quantity |
| `/view_cart` | Cart table; Proceed To Checkout (guest → Checkout popup with Register / Login) |
| `/login` | Login to your account / New User Signup! |
| `/signup` | ENTER ACCOUNT INFORMATION + ADDRESS INFORMATION → Create Account |
| `/account_created` | ACCOUNT CREATED! → Continue (logged in) |
| `/checkout` | Address Details + Review Your Order → Place Order → ORDER PLACED! |
| `/payment` | Payment (demo): Name on Card, Card Number, CVC, Expiration → Pay and Confirm Order → `/payment_done` "Your order has been placed successfully!" |
| `/contact_us` | Get In Touch form with file upload; Submit → confirm dialog → success message |
| `/logout`, `/delete_account` | Logout / delete the logged-in account |

The cart belongs to the browser session, so it is kept when a guest signs up or logs in.

## Source

```
server/catalog.ts   the product list, read from the products folder
server/shop.ts      in-memory data: Product, User, CartItem, Session, Shop
server/index.ts     Express: REST API under /api + the built pages from dist/
src/api.ts          calls to the API
src/SessionContext  who is visiting (header, signup page)
src/components/     Header, Modal, AddedModal, ProductCards
src/pages/          one file per page
```
