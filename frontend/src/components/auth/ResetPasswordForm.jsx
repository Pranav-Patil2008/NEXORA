import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import authService from "../../services/authService";
import { useAuth } from "../../context";

const ResetPasswordForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { token } = useParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();

  /* ==========================================================
     VALIDATION
  ========================================================== */

  const resetPasswordSchema = Yup.object().shape({
    password: Yup.string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        "Use uppercase, lowercase, number and special character",
      ),

    confirmPassword: Yup.string()
      .required("Please confirm your password")
      .oneOf([Yup.ref("password")], "Passwords must match"),
  });

  /* ==========================================================
     FORMIK
  ========================================================== */

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },

    validationSchema: resetPasswordSchema,

    onSubmit: async (values) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await authService.resetPassword(
          token,
          values.password,
        );

        setSuccess(true);

        if (response?.user) {
          setUser(response.user);
        }

        setTimeout(() => {
          navigate("/login", {
            replace: true,
            state: {
              message:
                "Password reset successful! Please log in with your new password.",
            },
          });
        }, 3000);
      } catch (err) {
        setError(
          err.message ||
            "Failed to reset password. Please try again.",
        );

        console.error("Reset password error:", err);
      } finally {
        setIsLoading(false);
      }
    },
  });

  /* ==========================================================
     INPUT CLASS
  ========================================================== */

  const getInputClass = (field) => {
    const hasError =
      formik.touched[field] &&
      formik.errors[field];

    return `
      w-full
      rounded-xl
      border
      px-4
      py-3
      pr-11
      pl-11

      text-sm
      outline-none

      transition-all
      duration-200

      ${
        hasError
          ? `
            border-red-400
            bg-red-50
            text-slate-950
            placeholder:text-red-400

            focus:border-red-500
            focus:ring-4
            focus:ring-red-500/10

            dark:border-red-500/50
            dark:bg-red-500/5
            dark:text-white
          `
          : `
            border-slate-200
            bg-white/70

            text-slate-950
            placeholder:text-slate-400

            hover:border-blue-300

            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-500/10

            dark:border-white/10
            dark:bg-white/[0.045]

            dark:text-white
            dark:placeholder:text-slate-500

            dark:hover:border-cyan-400/25

            dark:focus:border-cyan-400
            dark:focus:ring-cyan-400/10
          `
      }

      disabled:cursor-not-allowed
      disabled:opacity-60
    `;
  };

  /* ==========================================================
     INVALID TOKEN
  ========================================================== */

  if (!token) {
    return (
      <div className="w-full">
        <div
          className="
            rounded-2xl
            border
            border-red-200
            bg-red-50
            p-5

            dark:border-red-500/20
            dark:bg-red-500/10
          "
          role="alert"
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl

                bg-red-100
                text-red-600

                dark:bg-red-500/10
                dark:text-red-300
              "
            >
              <AlertCircle size={19} />
            </div>

            <div>
              <h3
                className="
                  font-bold
                  text-slate-950

                  dark:text-white
                "
              >
                Invalid reset link
              </h3>

              <p
                className="
                  mt-1
                  text-sm
                  leading-6

                  text-slate-700

                  dark:text-slate-300
                "
              >
                This password reset link is invalid or
                has expired.
              </p>
            </div>
          </div>

          <Link
            to="/forgot-password"
            className="
              mt-5
              flex
              items-center
              justify-center
              gap-2

              rounded-xl

              border
              border-slate-200

              bg-white

              px-4
              py-3

              text-sm
              font-bold

              text-slate-950

              transition

              hover:border-blue-300
              hover:text-blue-600

              dark:border-white/10
              dark:bg-white/5
              dark:text-white

              dark:hover:border-cyan-400/30
              dark:hover:text-cyan-300
            "
          >
            <ArrowLeft size={16} />
            Request a new reset link
          </Link>
        </div>
      </div>
    );
  }

  /* ==========================================================
     SUCCESS
  ========================================================== */

  if (success) {
    return (
      <div className="w-full">
        <div
          className="
            rounded-2xl
            border
            border-emerald-200
            bg-emerald-50
            p-6

            text-center

            dark:border-emerald-500/20
            dark:bg-emerald-500/10
          "
          role="alert"
        >
          <div
            className="
              mx-auto
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-2xl

              bg-emerald-100
              text-emerald-600

              dark:bg-emerald-400/10
              dark:text-emerald-300
            "
          >
            <CheckCircle2 size={28} />
          </div>

          <h3
            className="
              mt-4
              text-xl
              font-black

              text-slate-950

              dark:text-white
            "
          >
            Password updated
          </h3>

          <p
            className="
              mt-2
              text-sm
              leading-6

              text-slate-700

              dark:text-slate-300
            "
          >
            Your NEXORA password has been successfully
            updated.
          </p>

          <p
            className="
              mt-3
              text-xs

              text-slate-500

              dark:text-slate-400
            "
          >
            Redirecting you to the login page...
          </p>

          <Link
            to="/login"
            className="
              mt-5
              inline-flex
              items-center
              gap-2

              text-sm
              font-bold

              text-blue-600

              hover:text-blue-700

              dark:text-cyan-300
              dark:hover:text-cyan-200
            "
          >
            Go to login
            <ArrowLeft
              size={15}
              className="rotate-180"
            />
          </Link>
        </div>
      </div>
    );
  }

  /* ==========================================================
     MAIN FORM
  ========================================================== */

  return (
    <div className="w-full">
      {/* ======================================================
          HEADER
      ======================================================= */}

      <div className="mb-7 text-center">
        <div
          className="
            mx-auto
            mb-4
            flex
            h-14
            w-14
            items-center
            justify-center
            rounded-2xl

            bg-blue-100
            text-blue-600

            dark:bg-cyan-400/10
            dark:text-cyan-300
          "
        >
          <LockKeyhole size={25} />
        </div>

        <h2
          className="
            text-2xl
            font-black

            text-slate-950

            dark:text-white
          "
        >
          Reset your password
        </h2>

        <p
          className="
            mt-2
            text-sm
            leading-6

            text-slate-700

            dark:text-slate-300
          "
        >
          Create a new secure password for your
          NEXORA account.
        </p>
      </div>

      {/* ======================================================
          ERROR
      ======================================================= */}

      {error && (
        <div className="mb-5">
          <ErrorMessage message={error} />
        </div>
      )}

      {/* ======================================================
          FORM
      ======================================================= */}

      <form
        onSubmit={formik.handleSubmit}
        className="space-y-5"
      >
        {/* ====================================================
            NEW PASSWORD
        ===================================================== */}

        <div>
          <label
            htmlFor="password"
            className="field-label"
          >
            New Password
          </label>

          <div className="relative">
            <LockKeyhole
              size={17}
              className="field-icon"
            />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a strong password"
              className={getInputClass("password")}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
              disabled={isLoading}
              autoComplete="new-password"
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword((value) => !value)
              }
              disabled={isLoading}
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2

                text-slate-400

                transition-colors

                hover:text-blue-600

                dark:text-slate-500
                dark:hover:text-cyan-300
              "
            >
              {showPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>
          </div>

          {formik.touched.password &&
            formik.errors.password && (
              <p className="error-text">
                {formik.errors.password}
              </p>
            )}
        </div>

        {/* ====================================================
            CONFIRM PASSWORD
        ===================================================== */}

        <div>
          <label
            htmlFor="confirmPassword"
            className="field-label"
          >
            Confirm Password
          </label>

          <div className="relative">
            <LockKeyhole
              size={17}
              className="field-icon"
            />

            <input
              id="confirmPassword"
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              name="confirmPassword"
              placeholder="Confirm your new password"
              className={getInputClass(
                "confirmPassword",
              )}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={
                formik.values.confirmPassword
              }
              disabled={isLoading}
              autoComplete="new-password"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(
                  (value) => !value,
                )
              }
              disabled={isLoading}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2

                text-slate-400

                transition-colors

                hover:text-blue-600

                dark:text-slate-500
                dark:hover:text-cyan-300
              "
            >
              {showConfirmPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>
          </div>

          {formik.touched.confirmPassword &&
            formik.errors.confirmPassword && (
              <p className="error-text">
                {formik.errors.confirmPassword}
              </p>
            )}
        </div>

        {/* ====================================================
            PASSWORD REQUIREMENTS
        ===================================================== */}

        <div
          className="
            rounded-xl
            border
            border-slate-200
            bg-slate-50
            p-4

            dark:border-white/10
            dark:bg-white/[0.035]
          "
        >
          <p
            className="
              text-xs
              font-bold

              text-slate-950

              dark:text-white
            "
          >
            Password requirements
          </p>

          <div
            className="
              mt-2
              grid
              grid-cols-1
              gap-1.5
              sm:grid-cols-2
            "
          >
            <PasswordRequirement
              valid={formik.values.password.length >= 8}
              text="At least 8 characters"
            />

            <PasswordRequirement
              valid={/[A-Z]/.test(formik.values.password)}
              text="One uppercase letter"
            />

            <PasswordRequirement
              valid={/[a-z]/.test(formik.values.password)}
              text="One lowercase letter"
            />

            <PasswordRequirement
              valid={/\d/.test(formik.values.password)}
              text="One number"
            />

            <PasswordRequirement
              valid={/[@$!%*?&]/.test(formik.values.password)}
              text="One special character"
            />
          </div>
        </div>

        {/* ====================================================
            BUTTON
        ===================================================== */}

        <button
          type="submit"
          disabled={isLoading}
          className="primary-button"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="h-5 w-5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />

                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>

              Updating password...
            </span>
          ) : (
            "Update Password"
          )}
        </button>
      </form>

      {/* ======================================================
          BACK TO LOGIN
      ======================================================= */}

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="
            inline-flex
            items-center
            gap-2

            text-sm
            font-bold

            text-blue-600

            transition-colors

            hover:text-blue-700

            dark:text-cyan-300
            dark:hover:text-cyan-200
          "
        >
          <ArrowLeft size={15} />
          Back to login
        </Link>
      </div>

      {/* ======================================================
          SECURITY INDICATOR
      ======================================================= */}

      <div
        className="
          mt-5
          flex
          items-center
          justify-center
          gap-1.5

          text-[10px]

          text-slate-500

          dark:text-slate-500
        "
      >
        <CheckCircle2
          size={12}
          className="
            text-emerald-500
            dark:text-emerald-400
          "
        />

        Your information is securely protected
      </div>

      {/* ======================================================
          LOCAL STYLES
      ======================================================= */}

      <style>
        {`
          .field-label {
            display: block;
            margin-bottom: 0.5rem;
            font-size: 0.75rem;
            line-height: 1rem;
            font-weight: 700;
            color: rgb(15 23 42);
          }

          .field-icon {
            position: absolute;
            left: 1rem;
            top: 50%;
            transform: translateY(-50%);
            color: rgb(100 116 139);
            pointer-events: none;
          }

          .error-text {
            margin-top: 0.375rem;
            font-size: 0.7rem;
            line-height: 1rem;
            color: rgb(220 38 38);
          }

          .primary-button {
            width: 100%;
            border-radius: 0.75rem;
            padding: 0.75rem 1rem;
            font-size: 0.875rem;
            font-weight: 800;
            color: white;

            background: linear-gradient(
              135deg,
              rgb(37 99 235),
              rgb(6 182 212)
            );

            box-shadow:
              0 10px 25px rgba(37, 99, 235, 0.22);

            transition:
              transform 200ms ease,
              box-shadow 200ms ease,
              opacity 200ms ease;
          }

          .primary-button:hover:not(:disabled) {
            transform: translateY(-2px);

            box-shadow:
              0 15px 32px rgba(37, 99, 235, 0.30);
          }

          .primary-button:active:not(:disabled) {
            transform: translateY(0);
          }

          .primary-button:disabled {
            cursor: not-allowed;
            opacity: 0.65;
          }

          .dark .field-label {
            color: rgb(241 245 249);
          }
        `}
      </style>
    </div>
  );
};

/* =============================================================
   PASSWORD REQUIREMENT
============================================================= */

const PasswordRequirement = ({ valid, text }) => {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2
        size={13}
        className={
          valid
            ? "text-emerald-500 dark:text-emerald-400"
            : "text-slate-300 dark:text-slate-600"
        }
      />

      <span
        className={`
          text-[11px]

          ${
            valid
              ? "text-slate-700 dark:text-slate-200"
              : "text-slate-500 dark:text-slate-500"
          }
        `}
      >
        {text}
      </span>
    </div>
  );
};

/* =============================================================
   ERROR MESSAGE
============================================================= */

const ErrorMessage = ({ message }) => {
  return (
    <div
      className="
        flex
        items-start
        gap-3

        rounded-xl

        border
        border-red-200

        bg-red-50

        px-4
        py-3

        text-xs
        font-medium

        text-red-700

        dark:border-red-500/20
        dark:bg-red-500/10
        dark:text-red-300
      "
      role="alert"
    >
      <AlertCircle
        size={16}
        className="mt-0.5 shrink-0"
      />

      <span>{message}</span>
    </div>
  );
};

export default ResetPasswordForm;