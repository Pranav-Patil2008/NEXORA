import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  User,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../../context";
import { GoogleLogin } from "@react-oauth/google";

const RegisterForm = ({ onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const { register, googleLogin } = useAuth();

  const [showCollegePrompt, setShowCollegePrompt] =
    useState(false);

  const [googleIdToken, setGoogleIdToken] =
    useState(null);

  const [collegeInput, setCollegeInput] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  /* ==========================================================
     VALIDATION
  ========================================================== */

  const registerSchema = Yup.object().shape({
    firstName: Yup.string()
      .required("First name is required")
      .min(
        2,
        "First name must be at least 2 characters",
      ),

    lastName: Yup.string()
      .required("Last name is required")
      .min(
        2,
        "Last name must be at least 2 characters",
      ),

    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),

    password: Yup.string()
      .required("Password is required")
      .min(
        8,
        "Password must be at least 8 characters",
      )
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        "Use uppercase, lowercase, number and special character",
      ),

    confirmPassword: Yup.string()
      .required("Please confirm your password")
      .oneOf(
        [Yup.ref("password")],
        "Passwords must match",
      ),

    college: Yup.string().required(
      "College name is required",
    ),

    acceptTerms: Yup.boolean().oneOf(
      [true],
      "You must accept the terms and conditions",
    ),
  });

  /* ==========================================================
     FORMIK
  ========================================================== */

  const formik = useFormik({
    initialValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      college: "",
      acceptTerms: false,
    },

    validationSchema: registerSchema,

    onSubmit: async (values) => {
      setIsLoading(true);
      setError(null);

      try {
        const {
          confirmPassword: _confirmPassword,
          acceptTerms: _acceptTerms,
          ...registrationData
        } = values;

        await register(registrationData);

        if (onSuccess) {
          onSuccess();
        }
      } catch (err) {
        setError(
          err.message ||
            "Failed to register. Please try again.",
        );

        console.error(
          "Registration error:",
          err,
        );
      } finally {
        setIsLoading(false);
      }
    },
  });

  /* ==========================================================
     GOOGLE REGISTER
  ========================================================== */

  const handleGoogleSuccess = async (
    credentialResponse,
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const idToken =
        credentialResponse.credential;

      const response = await googleLogin(idToken);

      if (response.needCollege) {
        setShowCollegePrompt(true);
        setGoogleIdToken(idToken);
      } else if (response.success) {
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err) {
      setError(
        err.message ||
          "Google signup failed",
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ==========================================================
     GOOGLE COLLEGE SUBMIT
  ========================================================== */

  const handleCollegeSubmit = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    setError(null);

    try {
      const response = await googleLogin(
        googleIdToken,
        collegeInput,
      );

      if (response.success) {
        setShowCollegePrompt(false);
        setGoogleIdToken(null);

        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err) {
      setError(
        err.message ||
          "Google signup failed",
      );
    } finally {
      setIsLoading(false);
    }
  };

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

      text-sm
      font-medium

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
            dark:placeholder:text-red-300/60
          `
          : `
            border-slate-300
            bg-white/70

            text-slate-950
            placeholder:text-slate-500

            hover:border-blue-400

            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-500/10

            dark:border-white/10
            dark:bg-white/[0.045]

            dark:text-white
            dark:placeholder:text-slate-500

            dark:hover:border-cyan-400/30

            dark:focus:border-cyan-400
            dark:focus:ring-cyan-400/10
          `
      }

      disabled:cursor-not-allowed
      disabled:opacity-60
    `;
  };

  /* ==========================================================
     GOOGLE COLLEGE PROMPT
  ========================================================== */

  if (showCollegePrompt) {
    return (
      <form
        onSubmit={handleCollegeSubmit}
        className="space-y-5"
      >
        <div className="text-center">
          <div
            className="
              mx-auto
              mb-4
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl

              bg-blue-100
              text-blue-700

              shadow-sm

              dark:bg-cyan-400/10
              dark:text-cyan-300
            "
          >
            <GraduationCap size={23} />
          </div>

          <h3
            className="
              text-xl
              font-black

              text-slate-950

              dark:text-white
            "
          >
            Almost there
          </h3>

          <p
            className="
              mt-2
              text-sm
              leading-6

              text-slate-600

              dark:text-slate-300
            "
          >
            Enter your college name to complete
            your NEXORA account.
          </p>
        </div>

        {error && (
          <ErrorMessage message={error} />
        )}

        <div>
          <label
            htmlFor="googleCollege"
            className="field-label"
          >
            College / University
          </label>

          <div className="relative">
            <GraduationCap
              size={17}
              className="field-icon"
            />

            <input
              id="googleCollege"
              type="text"
              value={collegeInput}
              onChange={(e) =>
                setCollegeInput(
                  e.target.value,
                )
              }
              placeholder="Enter your college name"
              className="
                w-full
                rounded-xl
                border
                border-slate-300

                bg-white/70

                px-4
                py-3
                pl-11

                text-sm
                font-medium
                text-slate-950

                outline-none

                transition-all

                placeholder:text-slate-500

                focus:border-blue-500
                focus:ring-4
                focus:ring-blue-500/10

                dark:border-white/10
                dark:bg-white/[0.045]
                dark:text-white
                dark:placeholder:text-slate-500

                dark:focus:border-cyan-400
                dark:focus:ring-cyan-400/10
              "
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="primary-button"
        >
          {isLoading
            ? "Creating account..."
            : "Continue"}
        </button>
      </form>
    );
  }

  return (
    <div className="w-full">

      {/* ======================================================
          ERROR
      ======================================================= */}

      {error && (
        <div className="mb-5">
          <ErrorMessage message={error} />
        </div>
      )}

      <form
        onSubmit={formik.handleSubmit}
        className="space-y-4"
      >

        {/* ====================================================
            NAME
        ===================================================== */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="firstName"
            label="First Name"
            icon={User}
            placeholder="First name"
            formik={formik}
            disabled={isLoading}
            inputClass={getInputClass(
              "firstName",
            )}
          />

          <FormField
            id="lastName"
            label="Last Name"
            icon={User}
            placeholder="Last name"
            formik={formik}
            disabled={isLoading}
            inputClass={getInputClass(
              "lastName",
            )}
          />
        </div>

        {/* ====================================================
            EMAIL
        ===================================================== */}

        <FormField
          id="email"
          label="Email Address"
          icon={Mail}
          placeholder="Enter your email"
          type="email"
          formik={formik}
          disabled={isLoading}
          inputClass={getInputClass("email")}
        />

        {/* ====================================================
            COLLEGE
        ===================================================== */}

        <FormField
          id="college"
          label="College / University"
          icon={GraduationCap}
          placeholder="Enter your college"
          formik={formik}
          disabled={isLoading}
          inputClass={getInputClass(
            "college",
          )}
        />

        {/* ====================================================
            PASSWORD
        ===================================================== */}

        <PasswordField
          id="password"
          label="Password"
          placeholder="Create a strong password"
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          formik={formik}
          disabled={isLoading}
          inputClass={getInputClass(
            "password",
          )}
        />

        {/* ====================================================
            CONFIRM PASSWORD
        ===================================================== */}

        <PasswordField
          id="confirmPassword"
          label="Confirm Password"
          placeholder="Confirm your password"
          showPassword={
            showConfirmPassword
          }
          setShowPassword={
            setShowConfirmPassword
          }
          formik={formik}
          disabled={isLoading}
          inputClass={getInputClass(
            "confirmPassword",
          )}
        />

        {/* ====================================================
            TERMS
        ===================================================== */}

        <div className="pt-1">
          <label
            htmlFor="acceptTerms"
            className="
              flex
              cursor-pointer
              items-start
              gap-3
            "
          >
            <input
              id="acceptTerms"
              type="checkbox"
              name="acceptTerms"
              checked={
                formik.values.acceptTerms
              }
              onChange={
                formik.handleChange
              }
              onBlur={formik.handleBlur}
              disabled={isLoading}
              className="
                mt-0.5
                h-4
                w-4
                shrink-0
                rounded

                border-slate-300

                text-blue-600

                focus:ring-blue-500

                dark:border-white/20
                dark:bg-white/5
                dark:text-cyan-400
                dark:focus:ring-cyan-400
              "
            />

            <span
              className="
                text-xs
                leading-5

                text-slate-700

                dark:text-slate-300
              "
            >
              I accept the{" "}

              <a
                href="#"
                className="
                  font-bold

                  text-blue-700

                  transition-colors

                  hover:text-blue-800

                  dark:text-cyan-300
                  dark:hover:text-cyan-200
                "
              >
                Terms and Conditions
              </a>{" "}

              and{" "}

              <a
                href="#"
                className="
                  font-bold

                  text-blue-700

                  transition-colors

                  hover:text-blue-800

                  dark:text-cyan-300
                  dark:hover:text-cyan-200
                "
              >
                Privacy Policy
              </a>
            </span>
          </label>

          {formik.touched.acceptTerms &&
            formik.errors.acceptTerms && (
              <p className="error-text ml-7">
                {
                  formik.errors
                    .acceptTerms
                }
              </p>
            )}
        </div>

        {/* ====================================================
            REGISTER BUTTON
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
                  d="M4 12a8 8 0 018 8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>

              Creating account...
            </span>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      {/* ======================================================
          DIVIDER
      ======================================================= */}

      <div className="my-6 flex items-center gap-3">
        <div
          className="
            h-px
            flex-1
            bg-slate-200

            dark:bg-white/10
          "
        />

        <span
          className="
            whitespace-nowrap
            text-[10px]
            font-bold
            uppercase
            tracking-[0.15em]

            text-slate-500

            dark:text-slate-500
          "
        >
          Or continue with
        </span>

        <div
          className="
            h-px
            flex-1
            bg-slate-200

            dark:bg-white/10
          "
        />
      </div>

      {/* ======================================================
          GOOGLE
      ======================================================= */}

      <div className="flex justify-center">
        {clientId ? (
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError("Google signup failed")}
            theme="outline"
            shape="pill"
            width="320"
          />
        ) : (
          <p className="text-center text-xs text-slate-500" role="status">
            Google sign-up is not configured for this environment.
          </p>
        )}
      </div>

      {/* ======================================================
          LOGIN
      ======================================================= */}

      <div
        className="
          mt-6
          text-center
          text-sm
        "
      >
        <span
          className="
            text-slate-700

            dark:text-slate-300
          "
        >
          Already have an account?{" "}
        </span>

        <Link
          to="/login"
          className="
            font-bold

            text-blue-700

            transition-colors

            hover:text-blue-800

            dark:text-cyan-300
            dark:hover:text-cyan-200
          "
        >
          Sign in
        </Link>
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

          text-slate-500

          dark:text-slate-500
        "
      >
        <CheckCircle2
          size={12}
          className="
            text-emerald-600

            dark:text-emerald-400
          "
        />

        Your information is securely protected
      </div>

      {/* ======================================================
          FORM STYLES
      ======================================================= */}

      <style>
        {`
          .field-label {
            display: block;
            margin-bottom: 0.5rem;
            font-size: 0.75rem;
            line-height: 1rem;
            font-weight: 800;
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
            font-weight: 600;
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
   PASSWORD FIELD
============================================================= */

const PasswordField = ({
  id,
  label,
  placeholder,
  showPassword,
  setShowPassword,
  formik,
  disabled,
  inputClass,
}) => {
  const hasError =
    formik.touched[id] &&
    formik.errors[id];

  return (
    <div>
      <label
        htmlFor={id}
        className="field-label"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={17}
          className="field-icon"
        />

        <input
          id={id}
          type={
            showPassword
              ? "text"
              : "password"
          }
          name={id}
          placeholder={placeholder}
          className={`
            ${inputClass}
            pl-11
          `}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values[id]}
          disabled={disabled}
        />

        <button
          type="button"
          onClick={() =>
            setShowPassword(
              (value) => !value,
            )
          }
          className="
            absolute
            right-3
            top-1/2
            -translate-y-1/2

            text-slate-500

            transition-colors

            hover:text-blue-600

            dark:text-slate-400
            dark:hover:text-cyan-300
          "
          aria-label={
            showPassword
              ? `Hide ${label}`
              : `Show ${label}`
          }
        >
          {showPassword ? (
            <EyeOff size={17} />
          ) : (
            <Eye size={17} />
          )}
        </button>
      </div>

      {hasError && (
        <p className="error-text">
          {formik.errors[id]}
        </p>
      )}
    </div>
  );
};

/* =============================================================
   FORM FIELD
============================================================= */

const FormField = ({
  id,
  label,
  icon: Icon,
  placeholder,
  type = "text",
  formik,
  disabled,
  inputClass,
}) => {
  const hasError =
    formik.touched[id] &&
    formik.errors[id];

  return (
    <div>
      <label
        htmlFor={id}
        className="field-label"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          size={17}
          className="field-icon"
        />

        <input
          id={id}
          type={type}
          name={id}
          placeholder={placeholder}
          className={`
            ${inputClass}
            pl-11
          `}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values[id]}
          disabled={disabled}
        />
      </div>

      {hasError && (
        <p className="error-text">
          {formik.errors[id]}
        </p>
      )}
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
        rounded-xl

        border
        border-red-200

        bg-red-50

        px-4
        py-3

        text-xs
        font-semibold

        text-red-700

        dark:border-red-500/20
        dark:bg-red-500/10
        dark:text-red-300
      "
      role="alert"
    >
      {message}
    </div>
  );
};

export default RegisterForm;