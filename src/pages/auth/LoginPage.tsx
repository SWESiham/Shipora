import { Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";
import type { loginData } from "../../types/auth.types";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import { login } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import './AuthForms.css'
const loginSchema = z.object({
  email: z.string().email("WrongEmail"),
  password: z.string().min(8, "WrongPassword"),
});
type LoginFormData = z.infer<typeof loginSchema>;
export const LoginPage = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { saveAuthToken } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<loginData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginFormData) => {
    try {
      setServerError(null);
      const tokens = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      await saveAuthToken(tokens.access_token, tokens.refresh_token);
      navigate("/");
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setServerError("Invalid email or password");
      } else {
        setServerError("Login failed. Please try again.");
      }
    }
  };

  return (
    <>
      <div className="auth-form-card">
        <div className="auth-card-brand">
          <img src="/logo.png" alt="Shipora logo" />
          <span>Shipora</span>
        </div>

        <h2 className="auth-card-title">Sign In To Continue</h2>
        <p className="auth-card-subtitle">Enter your Email and Password</p>
        {serverError && <p className="general-error-text">{serverError}</p>}
        <form
          className="auth-card-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@company.com"
              className={errors.email ? "input-error" : ""}
              {...register("email")}
            />
            {errors.email && (
              <span className="field-error-text">{errors.email.message}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="password-input-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                style={{ width: "100%", boxSizing: "border-box" }}
                placeholder="At least 8 characters"
                className={errors.password ? "input-error" : ""}
                {...register("password")}
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && (
              <span className="field-error-text">
                {errors.password.message}
              </span>
            )}
          </div>

          <div className="forgot-link-row">
            <a href="/forgot-password">Forgot Password?</a>
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Continue"}
          </button>
        </form>

        <p className="auth-card-footer">
          Do not have an account? <a href="/signup">Sign Up</a>
        </p>
      </div>
    </>
  );
};

