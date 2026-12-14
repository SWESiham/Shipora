import { useState, useEffect } from "react";
import "./AuthForms.css";
import { Link } from "react-router-dom";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { requsetPassword } from "../../services/authService";
import { useOtpTimers } from "../../hooks/useOtpTimers";

const forgetSchema = z.object({
  email: z.string().email("WrongEmail"),
});

type forgetFormData = z.infer<typeof forgetSchema>;

export const ForgetPassword = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const {
    resendSeconds,
    canResend,
    resetTimers,
  } = useOtpTimers(180, 30);

  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgetSchema) });

  useEffect(() => {
    if (!statusMessage) return;
    const timeout = setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
    return () => clearTimeout(timeout);
  }, [statusMessage]);

  const onSubmit = async (values: forgetFormData) => {
    try {
      setServerError(null);
      setStatusMessage(null);
      await requsetPassword(values.email.trim().toLowerCase());
      setIsSent(true);
      resetTimers();
      setStatusMessage("We have resent the Link to your email");
    } catch {
      setServerError("Failed to send reset link. Please try again.");
    }
  };

  const handleResend = async () => {
    const email = getValues("email");
    if (!email || isSubmitting || !canResend) return;
    try {
      setServerError(null);
      setStatusMessage(null);
      await requsetPassword(email.trim().toLowerCase());
      resetTimers();
      setStatusMessage("We have resent the Link to your email");
    } catch {
      setServerError("Failed to resend link.");
    }
  };

  const formattedResend = `0:${String(resendSeconds).padStart(2, "0")}`;

  return (
    <div className="auth-form-card">
      <div className="auth-card-brand">
        <img src="/logo.png" alt="Shipora logo" />
        <span>Shipora</span>
      </div>

      <h2 className="auth-card-title">Forgot password?</h2>
      <p className="auth-card-subtitle">
        Enter your email address and we'll send a link to reset password!
      </p>

      <form
        className="auth-card-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className="form-group">
          <label htmlFor="forgot-email">Email</label>

          <input
            id="forgot-email"
            type="email"
            placeholder="you@company.com"
            className={errors.email ? "input-error" : ""}
            {...register("email")}
          />
          {errors.email && (
            <span className="field-error-text">{errors.email.message}</span>
          )}
        </div>

        {serverError && <p className="general-error-text">{serverError}</p>}

        <button
          type="submit"
          className="auth-submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Sending..." : "Send Reset Link"}
        </button>
      </form>

      <div className="auth-resend-block">
        <p className="auth-card-footer">
          Didn't receive the link ?{" "}
          <button
            type="button"
            className="inline-link-btn"
            onClick={handleResend}
            disabled={!isSent || isSubmitting || !canResend}
          >
            {isSent && !canResend ? `Resend ${formattedResend}` : "Resend"}
          </button>
        </p>

        {statusMessage && (
          <p
            style={{
              marginTop: "10px",
              color: "#16a34a",
              fontSize: "13px",
              fontWeight: 500,
              textAlign: "center",
            }}
          >
            {statusMessage}
          </p>
        )}
      </div>

      <p className="auth-card-footer">
        Go To <Link to="/login">Sign In</Link>
      </p>
    </div>
  );
};