import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link } from "react-router-dom";
import {
  Mail,
  Send,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import authService from "../../services/authService";

const ForgotPasswordForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  /* ==========================================================
     VALIDATION
  ========================================================== */

  const forgotPasswordSchema = Yup.object().shape({
    email: Yup.string()
      .email("Please enter a valid email address")
      .required("Email address is required"),
  });

  /* ==========================================================
     FORMIK
  ========================================================== */

  const formik = useFormik({
    initialValues: {
      email: "",
    },

    validationSchema: forgotPasswordSchema,

    onSubmit: async (values) => {
      setIsLoading(true);
      setError(null);
      setSuccess(false);

      try {
        await authService.forgotPassword(
          values.email.trim(),
        );

        setSuccess(true);
      } catch (err) {
        setError(
          err.message ||
            "Unable to send the reset email. Please try again.",
        );

        console.error(
          "Forgot password error:",
          err,
        );
      } finally {
        setIsLoading(false);
      }
    },
  });

  /* ==========================================================
     INPUT CLASS
  ========================================================== */

  const inputClass = `
    w-full
    rounded-xl
    border
    border-slate-200
    bg-white/70

    px-4
    py-3
    pl-11

    text-sm
    font-medium

    text-slate-950
    placeholder:text-slate-400

    outline-none

    transition-all
    duration-200

    hover:border-blue-300

    focus:border-blue-500
    focus:ring-4
    focus:ring-blue-500/10

    disabled:cursor-not-allowed
    disabled:opacity-60

    dark:border-white/10
    dark:bg-white/[0.045]

    dark:text-white
    dark:placeholder:text-slate-500

    dark:hover:border-cyan-400/25

    dark:focus:border-cyan-400
    dark:focus:ring-cyan-400/10
  `;

  const errorInputClass = `
    border-red-400
    bg-red-50

    focus:border-red-500
    focus:ring-red-500/10

    dark:border-red-500/50
    dark:bg-red-500/5
  `;

  /* ==========================================================
     SUCCESS STATE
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

            dark:border-emerald-400/20
            dark:bg-emerald-400/10
          "
          role="alert"
        >
          {/* ICON */}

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

              bg-emerald-100

              text-emerald-600

              dark:bg-emerald-400/10
              dark:text-emerald-300
            "
          >
            <CheckCircle2 size={28} />
          </div>

          {/* TITLE */}

          <h3
            className="
              text-lg
              font-black

              text-slate-950

              dark:text-white
            "
          >
            Reset link sent
          </h3>

          {/* DESCRIPTION */}

          <p
            className="
              mt-2

              text-sm
              leading-6

              text-slate-600

              dark:text-slate-300
            "
          >
            If an account exists with the email
            address you provided, you will receive
            a password reset link shortly.
          </p>

          {/* RETURN BUTTON */}

          <Link
            to="/login"
            className="
              mt-5
              inline-flex
              items-center
              justify-center
              gap-2

              rounded-xl

              px-4
              py-2.5

              text-sm
              font-bold

              text-blue-600

              transition-colors

              hover:text-blue-700

              dark:text-cyan-300
              dark:hover:text-cyan-200
            "
          >
            <ArrowLeft size={16} />

            Return to login
          </Link>
        </div>

        {/* BOTTOM LOGIN LINK */}

        <div
          className="
            mt-6
            text-center
          "
        >
          <p
            className="
              text-sm

              text-slate-600

              dark:text-slate-300
            "
          >
            Remember your password?{" "}

            <Link
              to="/login"
              className="
                font-bold

                text-blue-600

                transition-colors

                hover:text-blue-700

                dark:text-cyan-300
                dark:hover:text-cyan-200
              "
            >
              Sign in
            </Link>
          </p>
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
          ERROR
      ======================================================= */}

      {error && (
        <div
          className="
            mb-5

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
          {error}
        </div>
      )}

      {/* ======================================================
          FORM
      ======================================================= */}

      <form
        onSubmit={formik.handleSubmit}
        noValidate
      >
        <div>
          {/* LABEL */}

          <label
            htmlFor="email"
            className="
              mb-2
              block

              text-xs
              font-bold

              text-slate-950

              dark:text-slate-100
            "
          >
            Email Address
          </label>

          {/* INPUT */}

          <div className="relative">
            <Mail
              size={17}
              className="
                pointer-events-none

                absolute
                left-4
                top-1/2

                -translate-y-1/2

                text-slate-400

                dark:text-slate-500
              "
            />

            <input
              id="email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Enter your email address"
              className={`
                ${inputClass}

                ${
                  formik.touched.email &&
                  formik.errors.email
                    ? errorInputClass
                    : ""
                }
              `}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
              disabled={isLoading}
            />
          </div>

          {/* VALIDATION ERROR */}

          {formik.touched.email &&
            formik.errors.email && (
              <p
                className="
                  mt-1.5

                  text-[11px]
                  font-medium

                  text-red-500
                "
              >
                {formik.errors.email}
              </p>
            )}
        </div>

        {/* ====================================================
            DESCRIPTION
        ===================================================== */}

        <div
          className="
            mt-3

            rounded-xl

            border
            border-blue-100

            bg-blue-50/70

            px-4
            py-3

            dark:border-cyan-400/10
            dark:bg-cyan-400/5
          "
        >
          <p
            className="
              text-xs
              leading-5

              text-slate-600

              dark:text-slate-300
            "
          >
            Enter the email address associated with
            your NEXORA account. If an account exists,
            we'll send you a secure password reset link.
          </p>
        </div>

        {/* ====================================================
            SUBMIT
        ===================================================== */}

        <button
          type="submit"
          disabled={isLoading}
          className="
            mt-5

            flex
            w-full
            items-center
            justify-center
            gap-2

            rounded-xl

            px-4
            py-3

            text-sm
            font-extrabold

            text-white

            bg-gradient-to-r
            from-blue-600
            to-cyan-500

            shadow-lg
            shadow-blue-500/20

            outline-none

            transition-all
            duration-200

            hover:-translate-y-0.5
            hover:shadow-xl
            hover:shadow-blue-500/25

            focus:ring-4
            focus:ring-blue-500/20

            active:translate-y-0

            disabled:cursor-not-allowed
            disabled:opacity-60
            disabled:hover:translate-y-0

            dark:from-blue-500
            dark:to-cyan-400

            dark:shadow-cyan-500/10

            dark:hover:shadow-cyan-500/20
          "
        >
          {isLoading ? (
            <>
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

              Sending reset link...
            </>
          ) : (
            <>
              <Send size={17} />

              Send Reset Link
            </>
          )}
        </button>
      </form>

      {/* ======================================================
          BACK TO LOGIN
      ======================================================= */}

      <div
        className="
          mt-6
          text-center
        "
      >
        <p
          className="
            text-sm

            text-slate-600

            dark:text-slate-300
          "
        >
          Remember your password?{" "}

          <Link
            to="/login"
            className="
              font-bold

              text-blue-600

              transition-colors

              hover:text-blue-700

              dark:text-cyan-300
              dark:hover:text-cyan-200
            "
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* ======================================================
          SECURITY
      ======================================================= */}

      <div
        className="
          mt-5

          flex
          items-center
          justify-center
          gap-1.5

          text-[10px]

          text-slate-400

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

        Your password reset request is securely
        protected
      </div>
    </div>
  );
};

export default ForgotPasswordForm;