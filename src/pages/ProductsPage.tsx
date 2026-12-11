import { useEffect, useState } from "react";
import { api } from "../api";
import ProductCards from "../components/ProductCards";
import { Product } from "../types";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    document.title = "FashionShop - All Products";
    api.getProducts().then(setProducts);
  }, []);

  return (
    <>
      <h2 className="title">All Products</h2>
      <ProductCards products={products} />
    </>
  );
}
