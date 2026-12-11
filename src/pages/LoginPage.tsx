import { FormEvent, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api, ApiError } from "../api";
import { useSession } from "../SessionContext";

function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return "Something went wrong, please try again.";
}

export default function LoginPage() {
  const { session, setSession } = useSession();
  const navigate = useNavigate();
  const [loginError, setLoginError] = useState("");
  const [signupError, setSignupError] = useState("");

  useEffect(() => {
    document.title = "FashionShop - Signup / Login";
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const updated = await api.login(String(form.get("email")), String(form.get("password")));
      setSession(updated);
      navigate("/");
    } catch (error) {
      setLoginError(errorText(error));
    }
  }

  async function startSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const updated = await api.startSignup(String(form.get("name")), String(form.get("email")));
      setSession(updated);
      navigate("/signup");
    } catch (error) {
      setSignupError(errorText(error));
    }
  }

  if (session !== null && session.user !== null) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="login-row">
      <div className="login-form">
        <h2>Login to your account</h2>
        <form onSubmit={login}>
          <input type="email" name="email" placeholder="Email Address" required data-qa="login-email" />
          <input type="password" name="password" placeholder="Password" required data-qa="login-password" />
          {loginError !== "" && <p className="form-error">{loginError}</p>}
          <button type="submit" className="btn" data-qa="login-button">Login</button>
        </form>
      </div>
      <div className="or">OR</div>
      <div className="signup-form">
        <h2>New User Signup!</h2>
        <form onSubmit={startSignup}>
          <input type="text" name="name" placeholder="Name" required data-qa="signup-name" />
          <input type="email" name="email" placeholder="Email Address" required data-qa="signup-email" />
          {signupError !== "" && <p className="form-error">{signupError}</p>}
          <button type="submit" className="btn" data-qa="signup-button">Signup</button>
        </form>
      </div>
    </div>
  );
}
