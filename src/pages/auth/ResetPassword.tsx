import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, CheckCircle2, Circle } from "lucide-react";
import axios from "axios";
import { resetPassword } from "../../services/authService";
import "./AuthForms.css";

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must include an uppercase letter")
      .regex(/[a-z]/, "Must include a lowercase letter")
      .regex(/[0-9]/, "Must include a number")
      .regex(/[^A-Za-z0-9]/, "Must include a special character"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetFormData = z.infer<typeof resetSchema>;

const isTokenExpired = (jwtToken: string, maxAgeSeconds = 180): boolean => {
  try {
    const base64Payload = jwtToken.split(".")[1];
    if (!base64Payload) return true;
    const payload = JSON.parse(
      atob(base64Payload.replace(/-/g, "+").replace(/_/g, "/"))
    );
    if (!payload.iat) return false;
    const elapsedSeconds = Math.floor(Date.now() / 1000) - payload.iat;
    return elapsedSeconds > maxAgeSeconds;
  } catch {
    return true;
  }
};

export const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [serverError, setServerError] = useState<string | null>(null);
  const [isExpired, setIsExpired] = useState<boolean>(() =>
    !token ? true : isTokenExpired(token, 180)
  );
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormData>({ resolver: zodResolver(resetSchema) });

  useEffect(() => {
    if (!token || isExpired) return;
    const interval = setInterval(() => {
      if (isTokenExpired(token, 180)) {
        setIsExpired(true);
        setServerError(
          "Reset link has expired (3 minutes limit). Please request a new link."
        );
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [token, isExpired]);

  const passwordValue = watch("password") || "";
  const passwordField = register("password");

  const passwordRules = [
    { label: "At least 8 characters", met: passwordValue.length >= 8 },
    { label: "One uppercase letter (A-Z)", met: /[A-Z]/.test(passwordValue) },
    { label: "One lowercase letter (a-z)", met: /[a-z]/.test(passwordValue) },
    { label: "One number (0-9)", met: /[0-9]/.test(passwordValue) },
    {
      label: "One special character (!@#$...)",
      met: /[^A-Za-z0-9]/.test(passwordValue),
    },
  ];

  const onSubmit = async (values: ResetFormData) => {
    if (!token || isTokenExpired(token, 180)) {
      setIsExpired(true);
      setServerError(
        "Reset link has expired (3 minutes limit). Please request a new link."
      );
      return;
    }

    try {
      setServerError(null);
      await resetPassword(token, values.password);
      setIsSuccess(true);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setServerError(
          err.response?.data?.errors?.[0]?.message ||
            "Reset link expired or invalid."
        );
      } else {
        setServerError("Failed to reset password. Please try again.");
      }
    }
  };

  if (isSuccess) {
    return (
      <div
        className="auth-form-card"
        style={{
          padding: "64px 32px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div className="auth-card-brand" style={{ marginBottom: "20px" }}>
          <img src="/logo.png" alt="Shipora logo" />
          <span>Shipora</span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            marginBottom: "24px",
            color: "#15803d",
            fontWeight: 700,
            fontSize: "16px",
          }}
        >
          <CheckCircle2 size={20} strokeWidth={2.3} />
          <span>Password Created Successfully</span>
        </div>

        <button
          type="button"
          className="auth-submit-btn"
          onClick={() => {
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            navigate("/login", { replace: true });
          }}
        >
          Go To Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="auth-form-card">
      <div className="auth-card-brand">
        <img src="/logo.png" alt="Shipora logo" />
        <span>Shipora</span>
      </div>

      <h2 className="auth-card-title">Create New Password</h2>
      <p className="auth-card-subtitle">
        Make sure it's at least 8 characters long.
      </p>

      {isExpired ? (
        <div style={{ textAlign: "center", marginTop: "12px" }}>
          <p className="general-error-text" style={{ marginBottom: "20px" }}>
            {serverError ||
              "This password reset link has expired or is invalid. Please request a new one."}
          </p>
          <button
            type="button"
            className="auth-submit-btn"
            onClick={() => navigate("/forgot-password", { replace: true })}
          >
            Request New Link
          </button>
        </div>
      ) : (
        <form
          className="auth-card-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="form-group">
            <label htmlFor="new-pass">Password</label>
            <div className="password-input-wrapper">
              <input
                id="new-pass"
                type={showPass ? "text" : "password"}
                style={{ width: "100%", boxSizing: "border-box" }}
                placeholder="Create a strong password"
                className={errors.password ? "input-error" : ""}
                {...passwordField}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={(e) => {
                  passwordField.onBlur(e);
                  setIsPasswordFocused(false);
                }}
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPass((prev) => !prev)}
                aria-label="Toggle new password visibility"
              >
                {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {(isPasswordFocused || passwordValue.length > 0) && (
              <div
                style={{
                  marginTop: "8px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  backgroundColor: "#f8fafc",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                {passwordRules.map((rule) => (
                  <div
                    key={rule.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "12px",
                      lineHeight: "1.4",
                      color: rule.met ? "#15803d" : "#64748b",
                      fontWeight: rule.met ? 500 : 400,
                    }}
                  >
                    {rule.met ? (
                      <CheckCircle2
                        size={14}
                        style={{ flexShrink: 0, color: "#16a34a" }}
                      />
                    ) : (
                      <Circle
                        size={14}
                        style={{ flexShrink: 0, color: "#94a3b8" }}
                      />
                    )}
                    <span>{rule.label}</span>
                  </div>
                ))}
              </div>
            )}

            {errors.password && (
              <span className="field-error-text">{errors.password.message}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirm-pass">Confirm Password</label>
            <div className="password-input-wrapper">
              <input
                id="confirm-pass"
                type={showConfirm ? "text" : "password"}
                style={{ width: "100%", boxSizing: "border-box" }}
                placeholder="Re-enter your password"
                className={errors.confirmPassword ? "input-error" : ""}
                {...register("confirmPassword")}
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="field-error-text">
                {errors.confirmPassword.message}
              </span>
            )}
          </div>

          {serverError && <p className="general-error-text">{serverError}</p>}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : "Save New Password"}
          </button>
        </form>
      )}

      <p className="auth-card-footer">
        Go To <Link to="/login">Sign In</Link>
      </p>
    </div>
  );
};