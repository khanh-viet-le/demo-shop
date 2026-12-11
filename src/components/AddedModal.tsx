import { Link } from "react-router-dom";
import Modal from "./Modal";

export default function AddedModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal id="addedModal" open={open}>
      <h4 className="modal-title">Added!</h4>
      <p>Your product has been added to the cart.</p>
      <div className="modal-actions">
        <Link to="/view_cart" className="btn">View Cart</Link>
        <button type="button" className="btn secondary" onClick={onClose}>Continue Shopping</button>
      </div>
    </Modal>
  );
}
