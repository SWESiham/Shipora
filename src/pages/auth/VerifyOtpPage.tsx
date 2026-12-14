import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import type { VerifyD } from "../../types/auth.types";
import OtpInput from "react-otp-input";
import axios from "axios";
import { login, resendOTP, verify } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import { useOtpTimers } from "../../hooks/useOtpTimers";
import "./VerifyOtpPage.css";

type VerifyStep =
  | "email-input"
  | "email-success"
  | "mobile-input"
  | "account-activated";

export const VerifyOtpPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { saveAuthToken } = useAuth();

  const rState = location.state as VerifyD | null;
  const email = rState?.email || "";
  const phone = rState?.phone || "";
  const password = rState?.password || "";

  const [step, setStep] = useState<VerifyStep>("email-input");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [lastSentAt, setLastSentAt] = useState<string>(() =>
    new Date().toISOString()
  );
  const [autoLoggedIn, setAutoLoggedIn] = useState(false);

  const { isOtpExpired, resendSeconds, canResend, resetTimers } = useOtpTimers(
    180,
    30
  );

  useEffect(() => {
    if (!email) {
      navigate("/signup", { replace: true });
    }
  }, [email, navigate]);

  const handleOtpChange = (val: string) => {
    setOtp(val);
    if (error) setError(null);
  };

  const currentChannel = step === "email-input" ? "email" : "mobile";

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOtpExpired) {
      setError("Verification code has expired. Please request a new one.");
      return;
    }
    if (otp.length < 6) {
      setError("Wrong OTP");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSuccessMsg(null);

      const res = await verify({
        email,
        channel: currentChannel,
        code: otp,
      });

      if (res.status === "partial") {
        setOtp("");
        setStep("email-success");
      } else if (res.status === "ACCOUNT_ACTIVATED") {
        setOtp("");

        if (password) {
          try {
            const tokens = await login({
              email: email.trim().toLowerCase(),
              password,
            });
            await saveAuthToken(tokens.access_token, tokens.refresh_token);
            setAutoLoggedIn(true);
          } catch {
            setAutoLoggedIn(false);
          }
        }

        setStep("account-activated");
      } else {
        setError(res.message || "Wrong OTP");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg =
          err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.message ||
          "Wrong OTP";
        setError(msg);
      } else {
        setError("Wrong OTP");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToMobile = () => {
    setOtp("");
    setError(null);
    setSuccessMsg(null);
    setLastSentAt(new Date().toISOString());
    resetTimers();
    setStep("mobile-input");
  };

  const handleResend = async () => {
    if (!canResend || isLoading) return;
    try {
      setError(null);
      setSuccessMsg(null);
      await resendOTP({
        email,
        target: currentChannel,
        last_sent_at: lastSentAt,
      });
      setOtp("");
      setLastSentAt(new Date().toISOString());
      resetTimers();
      setSuccessMsg(
        `A new code has been sent to your ${currentChannel === "email" ? "email" : "phone"}.`
      );
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg =
          err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.message ||
          "Failed to resend code";
        setError(msg);
      } else {
        setError("Failed to resend code");
      }
    }
  };

  return (
    <div className="auth-card verify-card">
      <div className="verify-brand">
        <img src="/logo.png" alt="Shipora logo" />
        <span>Shipora</span>
      </div>

      {step === "email-success" && (
        <>
          <div className="verified-header">
            <span className="verified-icon">✓</span>
            <h3 className="verified-title">Email Verified Successfully</h3>
          </div>
          <p className="verified-subtitle">
            Your email has been successfully verified
          </p>
          <button
            type="button"
            className="btn-primary-pill"
            onClick={handleContinueToMobile}
          >
            Continue
          </button>
        </>
      )}

      {step === "account-activated" && (
        <>
          <div className="verified-header">
            <span className="verified-icon">✓</span>
            <h3 className="verified-title">Account Activated Successfully</h3>
          </div>
          <p className="verified-subtitle">
            Your email and mobile have been verified successfully
          </p>
          <button
            type="button"
            className="btn-primary-pill"
            onClick={() =>
              navigate(autoLoggedIn ? "/" : "/login", { replace: true })
            }
          >
            {autoLoggedIn ? "Continue" : "Go to Login"}
          </button>
        </>
      )}

      {(step === "email-input" || step === "mobile-input") && (
        <>
          <h3 className="verify-title">Enter Verification Code</h3>
          <p className="verify-subtitle">
            {step === "email-input"
              ? `We sent a code to ${email}`
              : `We sent a code to ${phone || "your SMS"}`}
          </p>

          <form className="verify-form" onSubmit={handleVerify} noValidate>
            <div className="otp-wrapper">
              <OtpInput
                value={otp}
                onChange={handleOtpChange}
                numInputs={6}
                shouldAutoFocus
                inputType="tel"
                renderInput={(props) => (
                  <input
                    {...props}
                    className={`otp-box ${props.value ? "otp-box-filled" : ""} ${error ? "otp-box-error" : ""}`}
                  />
                )}
              />
            </div>

            <button
              type="submit"
              className="btn-primary-pill"
              disabled={isLoading || isOtpExpired}
            >
              {isLoading ? "Verifying..." : "Verify"}
            </button>
          </form>

          <div className="resend-row">
            <span>Didn't receive the code?</span>
            <button
              type="button"
              className="resend-btn"
              onClick={handleResend}
              disabled={isLoading || !canResend}
            >
              {canResend ? "Resend" : `Resend (${resendSeconds}s)`}
            </button>
          </div>

          {successMsg && <p className="resend-info">{successMsg}</p>}
          {error && <p className="otp-error-text">{error}</p>}
        </>
      )}
    </div>
  );
};