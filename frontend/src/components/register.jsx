import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import { submitRegistration } from "../api/api.jsx";

export default function RegistrationPage() {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const [formErrors, setFormErrors] = useState({});

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  function validate(values) {
    const errors = {};
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const regexUsername = /^[a-zA-Z0-9]{1,10}$/;
    const regexPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    const regexName = /^[A-Za-z]{2,20}$/;

    if (!regexName.test(values.name))
      errors.name = "Names must be 2 -20 characters";

    if (!regexEmail.test(values.email)) errors.email = "Enter a valid email";

    if (!regexUsername.test(values.username))
      errors.username =
        "Username can't be longer than 10 characters long or contain any special character";

    if (!regexPassword.test(values.password))
      errors.password =
        "A password must contain one uppercase letter, lowercase letter, number, special character (e.g., @, $, !, %, *, ?, &) and 8 characters long";

    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(formData);
    setFormErrors(validationErrors);
    try {
      const res = await submitRegistration(formData);
      if (res.data.message === "User registered successfully") navigate("/");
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

          <h1 className="auth-title">Create your account</h1>
          <h2 className="auth-subtitle">Join Bark today.</h2>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <span className="error">{formErrors.name}</span>

            <div className="input-group">
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
            <p className="error">{formErrors.username}</p>

            <div className="input-group">
              <input
                type="text"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <p className="error">{formErrors.email}</p>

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
            <p className="error">{formErrors.password}</p>

            <button type="submit" className="auth-submit-btn">
              Sign up
            </button>
          </form>

          <div className="auth-switch-prompt">
            <p>Have an account already?</p>
            <button
              className="auth-switch-btn"
              onClick={() => navigate("/login")}
            >
              Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
