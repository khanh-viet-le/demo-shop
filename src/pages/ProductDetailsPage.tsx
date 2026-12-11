import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { api, productImageUrl } from "../api";
import AddedModal from "../components/AddedModal";
import { Product } from "../types";

export default function ProductDetailsPage() {
  const params = useParams();
  const productId = Number(params.id);
  const [product, setProduct] = useState<Product | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addedOpen, setAddedOpen] = useState(false);

  useEffect(() => {
    document.title = "FashionShop - Product Details";
    api.getProduct(productId).then(setProduct).catch(() => setNotFound(true));
  }, [productId]);

  async function addToCart() {
    await api.addToCart(productId, quantity);
    setAddedOpen(true);
  }

  if (notFound) {
    return <Navigate to="/products" replace />;
  }
  if (product === null) {
    return null;
  }

  return (
    <>
      <div className="product-details">
        <img src={productImageUrl(product.id)} alt={product.name} />
        <div className="product-information">
          <h2>{product.name}</h2>
          <p>Category: {product.category}</p>
          <span className="price">Rs. {product.price}</span>
          <label htmlFor="quantity">Quantity:</label>
          <input type="number" id="quantity" name="quantity" min={1} value={quantity}
                 onChange={(event) => setQuantity(Number(event.target.value) || 1)} />
          <button type="button" className="btn add-to-cart" onClick={addToCart}>Add to cart</button>
          <p><b>Availability:</b> In Stock</p>
          <p><b>Condition:</b> New</p>
        </div>
      </div>
      <AddedModal open={addedOpen} onClose={() => setAddedOpen(false)} />
    </>
  );
}
