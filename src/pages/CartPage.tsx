import { MouseEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, productImageUrl } from "../api";
import Modal from "../components/Modal";
import { useSession } from "../SessionContext";
import { Cart } from "../types";

export default function CartPage() {
  const { session } = useSession();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    document.title = "FashionShop - Checkout";
    api.getCart().then(setCart);
  }, []);

  async function remove(event: MouseEvent, productId: number) {
    event.preventDefault();
    const updated = await api.removeFromCart(productId);
    setCart(updated);
  }

  function proceedToCheckout(event: MouseEvent) {
    event.preventDefault();
    if (session !== null && session.user !== null) {
      navigate("/checkout");
    } else {
      setCheckoutOpen(true);
    }
  }

  if (cart === null) {
    return null;
  }

  return (
    <>
      <div className="breadcrumbs"><Link to="/">Home</Link> › Shopping Cart</div>
      {cart.items.length > 0 ? (
        <>
          <table className="cart_info" id="cart_info_table">
            <thead>
              <tr><th>Item</th><th>Description</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr>
            </thead>
            <tbody>
              {cart.items.map((line) => (
                <tr id={`product-${line.product.id}`} key={line.product.id}>
                  <td className="cart_product"><img src={productImageUrl(line.product.id)} alt={line.product.name} /></td>
                  <td className="cart_description">
                    <h4><Link to={`/product_details/${line.product.id}`}>{line.product.name}</Link></h4>
                    <p>{line.product.category}</p>
                  </td>
                  <td className="cart_price"><p>Rs. {line.product.price}</p></td>
                  <td className="cart_quantity"><button className="disabled" disabled>{line.quantity}</button></td>
                  <td className="cart_total"><p className="cart_total_price">Rs. {line.total}</p></td>
                  <td className="cart_delete">
                    <a className="cart_quantity_delete" href="#" aria-label={`Remove ${line.product.name}`}
                       onClick={(event) => remove(event, line.product.id)}>×</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cart-actions">
            <a href="#" className="btn check_out" onClick={proceedToCheckout}>Proceed To Checkout</a>
          </div>
        </>
      ) : (
        <p className="empty-cart" id="empty_cart">
          <b>Cart is empty!</b> Click <Link to="/products">here</Link> to buy products.
        </p>
      )}

      <Modal id="checkoutModal" open={checkoutOpen}>
        <h4 className="modal-title">Checkout</h4>
        <p>Register / Login account to proceed on checkout.</p>
        <p><Link to="/login">Register / Login</Link></p>
        <button type="button" className="btn close-modal" onClick={() => setCheckoutOpen(false)}>
          Continue On Cart
        </button>
      </Modal>
    </>
  );
}
