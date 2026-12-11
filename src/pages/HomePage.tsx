import { useEffect, useState } from "react";
import { api } from "../api";
import HeroBanner from "../components/HeroBanner";
import ProductCards from "../components/ProductCards";
import { Product } from "../types";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    document.title = "FashionShop - Home";
    api.getProducts().then(setProducts);
  }, []);

  return (
    <>
      <HeroBanner />
      <h2 className="title">Features Items</h2>
      <ProductCards products={products} />
    </>
  );
}
