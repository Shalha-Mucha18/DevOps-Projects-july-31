import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { ErrorBanner } from "../components/ErrorBanner";
import { useAuth } from "../hooks/useAuth";

export function LoginPage() {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isRegisterMode) {
        await register(email, fullName, password);
      } else {
        await login(email, password);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <form className="card stack" onSubmit={handleSubmit}>
        <h1>{isRegisterMode ? "Create Account" : "Sign In"}</h1>
        <ErrorBanner message={error} />
        <label>
          Email
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        {isRegisterMode && (
          <label>
            Full Name
            <input required value={fullName} onChange={(event) => setFullName(event.target.value)} />
          </label>
        )}
        <label>
          Password
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : isRegisterMode ? "Register" : "Login"}
        </button>
        <button type="button" className="secondary" onClick={() => setIsRegisterMode((current) => !current)}>
          {isRegisterMode ? "Have an account? Sign In" : "Need an account? Register"}
        </button>
      </form>
    </div>
  );
}
