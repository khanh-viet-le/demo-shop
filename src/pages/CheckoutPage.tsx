import { FormEvent, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api, productImageUrl } from "../api";
import { Address, CheckoutInfo } from "../types";

function AddressBox({ listId, heading, address }: { listId: string; heading: string; address: Address }) {
  let titlePrefix = "";
  if (address.title !== "") {
    titlePrefix = address.title + ". ";
  }
  return (
    <ul className="address" id={listId}>
      <li className="address_title"><h3>{heading}</h3></li>
      <li className="address_firstname address_lastname">{titlePrefix}{address.firstName} {address.lastName}</li>
      <li className="address_address1 address_address2">{address.company}</li>
      <li className="address_address1 address_address2">{address.address1}</li>
      <li className="address_address1 address_address2">{address.address2}</li>
      <li className="address_city address_state_name address_postcode">{address.city} {address.state} {address.zipcode}</li>
      <li className="address_country_name">{address.country}</li>
      <li className="address_phone">{address.mobileNumber}</li>
    </ul>
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [info, setInfo] = useState<CheckoutInfo | null>(null);
  const [notLoggedIn, setNotLoggedIn] = useState(false);

  useEffect(() => {
    document.title = "FashionShop - Checkout";
    api.getCheckout().then(setInfo).catch(() => setNotLoggedIn(true));
  }, []);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    // The comment goes with the payment: the order is placed on the Payment page.
    navigate("/payment", { state: { message: String(form.get("message") || "") } });
  }

  if (notLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  if (info === null) {
    return null;
  }

  return (
    <>
      <div className="breadcrumbs"><Link to="/">Home</Link> › Checkout</div>

      <h2 className="heading">Address Details</h2>
      <div className="addresses">
        <AddressBox listId="address_delivery" heading="Your delivery address" address={info.address} />
        <AddressBox listId="address_invoice" heading="Your billing address" address={info.address} />
      </div>

      <h2 className="heading">Review Your Order</h2>
      {info.cart.items.length > 0 ? (
        <>
          <table className="cart_info" id="cart_info">
            <thead>
              <tr><th>Item</th><th>Description</th><th>Price</th><th>Quantity</th><th>Total</th></tr>
            </thead>
            <tbody>
              {info.cart.items.map((line) => (
                <tr id={`product-${line.product.id}`} key={line.product.id}>
                  <td className="cart_product"><img src={productImageUrl(line.product.id)} alt={line.product.name} /></td>
                  <td className="cart_description">
                    <h4><Link to={`/product_details/${line.product.id}`}>{line.product.name}</Link></h4>
                    <p>{line.product.category}</p>
                  </td>
                  <td className="cart_price"><p>Rs. {line.product.price}</p></td>
                  <td className="cart_quantity"><button className="disabled" disabled>{line.quantity}</button></td>
                  <td className="cart_total"><p className="cart_total_price">Rs. {line.total}</p></td>
                </tr>
              ))}
              <tr className="total-row">
                <td colSpan={4}><h4><b>Total Amount</b></h4></td>
                <td><p className="cart_total_price">Rs. {info.cart.total}</p></td>
              </tr>
            </tbody>
          </table>
          <form className="order-form" onSubmit={placeOrder}>
            <label htmlFor="order-message">
              If you would like to add a comment about your order, please write it in the field below.
            </label>
            <textarea id="order-message" name="message" rows={4} data-qa="order-comment"></textarea>
            <button type="submit" className="btn check_out" data-qa="place-order">Place Order</button>
          </form>
        </>
      ) : (
        <p className="empty-cart"><b>Cart is empty!</b> Click <Link to="/products">here</Link> to buy products.</p>
      )}
    </>
  );
}
