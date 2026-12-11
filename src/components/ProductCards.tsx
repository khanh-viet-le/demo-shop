import { Link } from "react-router-dom";
import { api, productImageUrl } from "../api";
import { Product } from "../types";
import AddedModal from "./AddedModal";
import { useState } from "react";

export default function ProductCards({ products }: { products: Product[] }) {
  const [addedOpen, setAddedOpen] = useState(false);

  async function addToCart(productId: number) {
    await api.addToCart(productId, 1);
    setAddedOpen(true);
  }

  return (
    <>
      <div className="product-grid">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            <Link to={`/product_details/${product.id}`} className="product-image">
              <img src={productImageUrl(product.id)} alt={product.name} />
            </Link>
            <p className="price">Rs. {product.price}</p>
            <h3><Link to={`/product_details/${product.id}`}>{product.name}</Link></h3>
            <p className="product-category">{product.category}</p>
            <button type="button" className="btn add-to-cart" onClick={() => addToCart(product.id)}>
              Add to cart
            </button>
          </article>
        ))}
      </div>
      <AddedModal open={addedOpen} onClose={() => setAddedOpen(false)} />
    </>
  );
}
