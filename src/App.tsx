import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import CartPage from "./pages/CartPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import MessagePage from "./pages/MessagePage";
import LogoutPage from "./pages/LogoutPage";
import DeleteAccountPage from "./pages/DeleteAccountPage";
import CheckoutPage from "./pages/CheckoutPage";
import ContactPage from "./pages/ContactPage";
import PaymentPage from "./pages/PaymentPage";

export default function App() {
  return (
    <>
      <Header />
      <main className="container page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/product_details/:id" element={<ProductDetailsPage />} />
          <Route path="/view_cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/account_created"
            element={
              <MessagePage
                heading="ACCOUNT CREATED!"
                qa="account-created"
                lines={[
                  "Congratulations! Your new account has been successfully created!",
                  "You can now take advantage of member privileges to enhance your online shopping experience with us.",
                ]}
              />
            }
          />
          <Route path="/logout" element={<LogoutPage />} />
          <Route path="/delete_account" element={<DeleteAccountPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route
            path="/payment_done"
            element={
              <MessagePage heading="ORDER PLACED!" qa="order-placed"
                           lines={["Your order has been placed successfully!",
                                   "Congratulations! Your order has been confirmed!"]} />
            }
          />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/order_placed" element={<Navigate to="/payment_done" replace />} />
          <Route path="/contact_us" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="container">FashionShop · local practice shop for automation demos</div>
      </footer>
    </>
  );
}
