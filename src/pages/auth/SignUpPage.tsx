import { useState, type ChangeEvent } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Check, Circle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { COUNTRY_OPTIONS } from "../../utils/countries";
import { register as cRegister } from "../../services/authService";
import "./SignUpPage.css";
import axios from "axios";

const BLOCKED_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
  "live.com",
  "aol.com",
  "protonmail.com",
  "mail.com",
  "yandex.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "mailinator.com",
  "yopmail.com",
  "trashmail.com",
  "throwawaymail.com",
];

const customerSchema = z
  .object({
    first_name: z.string().min(2, "Must be at least 2 characters"),
    last_name: z.string().min(2, "Must be at least 2 characters"),
    email: z
      .string()
      .email("Please enter a valid email address")
      .refine((e) => {
        const domain = e.split("@")[1]?.toLowerCase();
        return domain ? !BLOCKED_DOMAINS.includes(domain) : false;
      }, "Free or disposable email addresses are not allowed. Use your company email"),
    country: z.string().min(1, "Please select a country"),
    phone: z.string().min(1, "Mobile number is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[a-z]/, "Password must include at least one lowercase letter")
      .regex(/[0-9]/, "Password must include at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must include at least one special character",
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    agreeTerms: z.boolean().refine((val) => val === true, {
      message: "You must agree to the Terms of Service",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });
    }

    const selectedCountry = COUNTRY_OPTIONS.find(
      (c) => c.code === data.country,
    );
    const cleanPhone = data.phone.replace(/\s+/g, "");

    if (selectedCountry && !cleanPhone.startsWith(selectedCountry.dialCode)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Phone number must start with ${selectedCountry.dialCode}`,
        path: ["phone"],
      });
    }

    const digitsOnly = cleanPhone.replace(/\D/g, "");
    if (digitsOnly.length < 9 || digitsOnly.length > 15) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a valid mobile number for the selected country",
        path: ["phone"],
      });
    }
  });

type CustomerFormData = z.infer<typeof customerSchema>;

export const SignUpPage = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    mode: "onChange",
  });

  const passwordValue = watch("password") || "";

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

  const handleCountryChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const sCode = e.target.value;
    setValue("country", sCode, { shouldValidate: true });

    const countryObj = COUNTRY_OPTIONS.find((c) => c.code === sCode);
    if (countryObj) {
      setValue("phone", `${countryObj.dialCode} `, { shouldValidate: false });
    }
  };

  const onSubmit = async (values: CustomerFormData) => {
    try {
      setServerError(null);
      const payload = {
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        country: values.country,
        phone: values.phone.replace(/\s+/g, ""),
        password: values.password,
      };
      await cRegister(payload);
      navigate("/verify-otp", {
        state: {
          email: values.email.trim().toLowerCase(),
          phone: values.phone,
          password: values.password,
        },
      });
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setServerError(
          error.response?.data?.errors?.[0]?.message || "Registration failed",
        );
      } else {
        setServerError("Registration failed");
      }
    }
  };

  return (
    <div className="auth-card">
      <div className="card-logo">
        <img src="/logo.png" alt="Shipora logo" className="card-logo-img" />
        <span>Shipora</span>
      </div>

      <h3 className="card-heading">Sign Up To Continue</h3>

      {serverError && <div className="alert-error">{serverError}</div>}

      <form
        className="signup-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className="form-row-two">
          <div className="form-group">
            <label className="form-label" htmlFor="first_name">
              First name
            </label>
            <input
              id="first_name"
              type="text"
              placeholder="Maya"
              className="form-input"
              {...register("first_name")}
            />
            {errors.first_name && (
              <span className="field-error">{errors.first_name.message}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="last_name">
              Last name
            </label>
            <input
              id="last_name"
              type="text"
              placeholder="Lindqvist"
              className="form-input"
              {...register("last_name")}
            />
            {errors.last_name && (
              <span className="field-error">{errors.last_name.message}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@company.com"
            className="form-input"
            {...register("email")}
          />
          {errors.email && (
            <span className="field-error">{errors.email.message}</span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="country">
            Country
          </label>
          <select
            id="country"
            className="form-select"
            defaultValue=""
            {...register("country")}
            onChange={handleCountryChange}
          >
            <option value="" disabled>
              Select country
            </option>
            {COUNTRY_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} ({c.dialCode})
              </option>
            ))}
          </select>
          {errors.country && (
            <span className="field-error">{errors.country.message}</span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="phone">
            Phone number
          </label>
          <input
            id="phone"
            type="tel"
            placeholder="+20 100 000 0000"
            className="form-input"
            {...register("phone")}
          />
          {errors.phone && touchedFields.phone && (
            <span className="field-error">{errors.phone.message}</span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <div className="input-wrapper">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a strong password"
              className="form-input input-with-icon"
              {...register("password")}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <ul className="password-checklist">
            {passwordRules.map((rule) => (
              <li
                key={rule.label}
                className={`password-rule ${rule.met ? "met" : ""}`}
              >
                {rule.met ? <Check size={13} /> : <Circle size={13} />}
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="confirmPassword">
            Confirm Password
          </label>
          <div className="input-wrapper">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              className="form-input input-with-icon"
              {...register("confirmPassword")}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label="Toggle confirm password visibility"
            >
              {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <span className="field-error">
              {errors.confirmPassword.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="terms-row" htmlFor="agreeTerms">
            <input
              id="agreeTerms"
              type="checkbox"
              className="terms-checkbox"
              {...register("agreeTerms")}
            />
            <span>I agree to the Terms of Service</span>
          </label>
          {errors.agreeTerms && (
            <span className="field-error">{errors.agreeTerms.message}</span>
          )}
        </div>

        <button
          type="submit"
          className="btn-primary-pill"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating Account..." : "Continue"}
        </button>
      </form>

      <p className="login-redirect-text">
        Already have an account?
        <Link to="/login" className="login-redirect-link">
          Log in
        </Link>
      </p>
    </div>
  );
};
