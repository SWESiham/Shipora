import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { AuthLayout } from "../components/layout/AuthLayout";
import { SignUpPage } from "../pages/auth/SignUpPage";
import { VerifyOtpPage } from "../pages/auth/VerifyOtpPage";
import { LoginPage } from "../pages/auth/LoginPage";
import { ForgetPassword } from "../pages/auth/ForgetPassword";
import { ResetPassword } from "../pages/auth/ResetPassword";
import { QuotationsPage } from "../pages/website/quotations/QuotationsPage";
import { HomePage } from "../pages/website/Home/HomePage";

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/quotations" element={<QuotationsPage />} />
        <Route
          path="/dashboard"
          element={<div>Welcome to Shipora Dashboard!</div>}
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};