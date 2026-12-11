import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useSession } from "../SessionContext";

export default function LogoutPage() {
  const { setSession } = useSession();
  const navigate = useNavigate();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    api.logout().then((session) => {
      setSession(session);
      navigate("/", { replace: true });
    });
  }, [navigate, setSession]);

  return <p role="status">Logging out...</p>;
}
