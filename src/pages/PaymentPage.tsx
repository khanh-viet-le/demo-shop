// Payment page (demo): card fields are checked for their format only; nothing is charged or kept.
import { FormEvent, useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { api, ApiError } from "../api";

type PageState = "loading" | "ready" | "not-logged-in" | "empty-cart";

export default function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  // The comment typed on the Checkout page comes along with the navigation.
  let orderComment = "";
  if (location.state !== null && typeof location.state.message === "string") {
    orderComment = location.state.message;
  }

  useEffect(() => {
    document.title = "FashionShop - Payment";
    api.getCheckout()
      .then((info) => {
        if (info.cart.items.length === 0) {
          setPageState("empty-cart");
        } else {
          setPageState("ready");
        }
      })
      .catch(() => setPageState("not-logged-in"));
  }, []);

  async function payAndConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setPaying(true);
    try {
      await api.placeOrder({
        message: orderComment,
        nameOnCard: String(form.get("name_on_card") || ""),
        cardNumber: String(form.get("card_number") || ""),
        cvc: String(form.get("cvc") || ""),
        expiryMonth: String(form.get("expiry_month") || ""),
        expiryYear: String(form.get("expiry_year") || ""),
      });
      navigate("/payment_done");
    } catch (problem) {
      if (problem instanceof ApiError) {
        setError(problem.message);
      } else {
        setError("Something went wrong, please try again.");
      }
      setPaying(false);
    }
  }

  if (pageState === "not-logged-in") {
    return <Navigate to="/login" replace />;
  }
  if (pageState === "empty-cart") {
    return <Navigate to="/view_cart" replace />;
  }
  if (pageState === "loading") {
    return null;
  }

  return (
    <>
      <div className="breadcrumbs"><Link to="/">Home</Link> › Payment</div>
      <div className="payment-page">
        <h2 className="heading">Payment</h2>
        <form id="payment-form" className="payment-form" onSubmit={payAndConfirm}>
          <label htmlFor="name_on_card">Name on Card</label>
          <input type="text" id="name_on_card" name="name_on_card" required data-qa="name-on-card" />

          <label htmlFor="card_number">Card Number</label>
          <input type="text" id="card_number" name="card_number" inputMode="numeric" required data-qa="card-number" />

          <div className="payment-row">
            <div>
              <label htmlFor="cvc">CVC</label>
              <input type="text" id="cvc" name="cvc" placeholder="ex. 311" inputMode="numeric" required data-qa="cvc" />
            </div>
            <div>
              <label htmlFor="expiry_month">Expiration</label>
              <input type="text" id="expiry_month" name="expiry_month" placeholder="MM" inputMode="numeric" required data-qa="expiry-month" />
            </div>
            <div>
              <label htmlFor="expiry_year">&nbsp;</label>
              <input type="text" id="expiry_year" name="expiry_year" placeholder="YYYY" inputMode="numeric" required data-qa="expiry-year"
                     aria-label="Expiration year" />
            </div>
          </div>

          {error !== "" && <p className="form-error">{error}</p>}
          <button type="submit" id="submit" className="btn" data-qa="pay-button" disabled={paying}>
            Pay and Confirm Order
          </button>
        </form>
      </div>
    </>
  );
}
