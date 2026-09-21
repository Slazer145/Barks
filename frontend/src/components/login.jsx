import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import { checkLogin } from "../api/api.jsx";

export default function LoginPage() {
  const [formData, setFormData] = useState({
    indentifier: "",
    password: "",
  });
  const navigate = useNavigate();
  const [loginPlaceholder, setLoginPlaceholder] = useState("Sign In");

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await checkLogin(formData);
      setLoginPlaceholder(res.data.message);
      localStorage.setItem("name", res.data.user.name);
      localStorage.setItem("userId", res.data.user.id);
      localStorage.setItem("userToken", res.data.token);
      localStorage.setItem("username", res.data.user.username);
      navigate("/");
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="auth-container">
      {/* Left Branding Section */}
      <div className="auth-brand-section">
        <div className="brand-logo-container">
          {/* X Logo Icon */}
          <svg viewBox="0 0 24 24" aria-hidden="true" className="x-logo-large">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="auth-form-section">
        <div className="auth-form-wrapper">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="x-logo-small">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>

          <h1 className="auth-title">Welcome</h1>
          <h2 className="auth-subtitle">Login to Bark.</h2>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <input
                type="text"
                name="indentifier"
                placeholder="Email or username"
                value={formData.indentifier}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="auth-submit-btn">
              {loginPlaceholder}
            </button>
          </form>

          <div className="auth-switch-prompt">
            <p>Don't have an account?</p>
            <button
              className="auth-switch-btn"
              onClick={() => navigate("/register")}
            >
              Sign up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
