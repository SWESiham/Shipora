import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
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

export const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [serverError, setServerError] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormData>({ resolver: zodResolver(resetSchema) });

  const onSubmit = async (values: ResetFormData) => {
    if (!token) {
      setServerError("Invalid or missing reset token.");
      return;
    }

    try {
      setServerError(null);
      await resetPassword(token, values.password);
      navigate("/login", { replace: true });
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

      <form
        className="auth-card-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className="form-group">
          <label htmlFor="new-pass">New Password</label>
          <div className="password-input-wrapper">
            <input
              id="new-pass"
              type={showPass ? "text" : "password"}
              style={{ width: "100%", boxSizing: "border-box" }}
              placeholder="Enter Password"
              className={errors.password ? "input-error" : ""}
              {...register("password")}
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
          {errors.password && (
            <span className="field-error-text">{errors.password.message}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="confirm-pass">Confirm New Password</label>
          <div className="password-input-wrapper">
            <input
              id="confirm-pass"
              type={showConfirm ? "text" : "password"}
              style={{ width: "100%", boxSizing: "border-box" }}
              placeholder="Re-Enter Password"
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

      <p className="auth-card-footer">
        Go To <Link to="/login">Sign In</Link>
      </p>
    </div>
  );
};