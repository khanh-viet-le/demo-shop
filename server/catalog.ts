// The product list comes from the image files in the products folder: one image = one product.
// The folder is read again on every request, so a copied image shows after a page refresh.
//
// File name: <Category>_<Name>_<Price>.<ext>   e.g.  Women-Tops_Blue Top_500.jpg
//   Category  words joined by "-" are shown as "Women > Tops"
//   Price     a whole number; left out, a price is given from the product's position
//   A file name without "_" is just the product name:  Summer Dress.jpg
// With no image in the folder, the shop shows its built-in sample products.
import fs from "node:fs";
import path from "node:path";
import { Product } from "./shop.js";

export class ProductCatalog {
  static readonly IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"];
  static readonly DEFAULT_CATEGORY = "Fashion";
  static readonly COLORS = ["#e07a5f", "#3d5a80", "#f2cc8f", "#81b29a", "#9a8c98", "#457b9d"];

  constructor(public folder: string) {}

  load(): Product[] {
    const fileNames = this.imageFileNames();
    if (fileNames.length === 0) {
      return this.sampleProducts();
    }
    const products: Product[] = [];
    let productId = 1;
    for (const fileName of fileNames) {
      products.push(this.productFromFile(productId, fileName));
      productId = productId + 1;
    }
    return products;
  }

  /** The image files of the folder, sorted by name (2.jpg before 10.jpg). */
  private imageFileNames(): string[] {
    if (!fs.existsSync(this.folder)) {
      fs.mkdirSync(this.folder, { recursive: true });
      return [];
    }
    const fileNames: string[] = [];
    for (const entry of fs.readdirSync(this.folder, { withFileTypes: true })) {
      const extension = path.extname(entry.name).toLowerCase();
      if (entry.isFile() && ProductCatalog.IMAGE_EXTENSIONS.includes(extension)) {
        fileNames.push(entry.name);
      }
    }
    fileNames.sort((first, second) => first.localeCompare(second, undefined, { numeric: true }));
    return fileNames;
  }

  private productFromFile(productId: number, fileName: string): Product {
    const baseName = path.parse(fileName).name;
    const parts: string[] = [];
    for (const part of baseName.split("_")) {
      const trimmed = part.trim();
      if (trimmed !== "") {
        parts.push(trimmed);
      }
    }

    let price = this.defaultPrice(productId);
    if (parts.length > 1 && /^\d+$/.test(parts[parts.length - 1])) {
      price = Number(parts.pop());
    }

    let category = ProductCatalog.DEFAULT_CATEGORY;
    let name = "Product " + productId;
    if (parts.length >= 2) {
      category = parts[0].split("-").join(" > ");
      name = parts.slice(1).join(" ");
    } else if (parts.length === 1) {
      name = parts[0];
    }

    const product = new Product(productId, name, category, price, this.colorFor(productId));
    product.imagePath = path.join(this.folder, fileName);
    return product;
  }

  private defaultPrice(productId: number): number {
    return 300 + productId * 100;
  }

  private colorFor(productId: number): string {
    return ProductCatalog.COLORS[(productId - 1) % ProductCatalog.COLORS.length];
  }

  private sampleProducts(): Product[] {
    return [
      new Product(1, "Cotton Tee", "Women > Tops", 450, "#e07a5f"),
      new Product(2, "Denim Shirt", "Men > Shirts", 800, "#3d5a80"),
      new Product(3, "Summer Dress", "Women > Dress", 1200, "#f2cc8f"),
      new Product(4, "Linen Shorts", "Men > Shorts", 650, "#81b29a"),
      new Product(5, "Wool Sweater", "Women > Tops", 1500, "#9a8c98"),
      new Product(6, "Canvas Sneakers", "Men > Shoes", 1800, "#457b9d"),
    ];
  }
}
