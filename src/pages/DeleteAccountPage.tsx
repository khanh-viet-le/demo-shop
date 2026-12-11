import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { api } from "../api";
import MessagePage from "./MessagePage";
import { useSession } from "../SessionContext";

export default function DeleteAccountPage() {
  const { session, setSession } = useSession();
  const [deleted, setDeleted] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (session !== null && session.user !== null && !started.current) {
      started.current = true;
      api.deleteAccount().then((updated) => {
        setSession(updated);
        setDeleted(true);
      });
    }
  }, [session, setSession]);

  // Checked first: once the account is deleted the visitor is logged out, and the message must still show.
  if (deleted) {
    return (
      <MessagePage
        heading="ACCOUNT DELETED!"
        qa="account-deleted"
        lines={["Your account has been permanently deleted."]}
      />
    );
  }
  if (session === null) {
    return null;
  }
  if (session.user === null) {
    return <Navigate to="/login" replace />;
  }
  return <p role="status">Deleting account...</p>;
}
