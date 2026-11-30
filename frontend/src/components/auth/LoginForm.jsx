import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link } from "react-router-dom";
import { useAuth } from "../../context";
import { GoogleLogin } from "@react-oauth/google";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";

const LoginForm = ({ onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const { login, googleLogin } = useAuth();

  const [showCollegePrompt, setShowCollegePrompt] =
    useState(false);

  const [googleIdToken, setGoogleIdToken] =
    useState(null);

  const [collegeInput, setCollegeInput] = useState("");

  // eslint-disable-next-line no-unused-vars
  const [googleProfile, setGoogleProfile] = useState(null);

  const [showPassword, setShowPassword] = useState(false);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  /* ============================================================
     VALIDATION
  ============================================================ */

  const loginSchema = Yup.object().shape({
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),

    password: Yup.string()
      .required("Password is required")
      .min(6, "Password must be at least 6 characters"),
  });

  /* ============================================================
     FORMIK
  ============================================================ */

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },

    validationSchema: loginSchema,

    onSubmit: async (values) => {
      setIsLoading(true);
      setError(null);

      try {
        await login(values.email, values.password);

        if (onSuccess) {
          onSuccess();
        }
      } catch (err) {
        setError(
          err.message ||
            "Failed to login. Please try again."
        );

        console.error("Login error:", err);
      } finally {
        setIsLoading(false);
      }
    },
  });

  /* ============================================================
     GOOGLE LOGIN
  ============================================================ */

  const handleGoogleSuccess = async (
    credentialResponse
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const idToken = credentialResponse.credential;

      const response = await googleLogin(idToken);

      if (response.needCollege) {
        setShowCollegePrompt(true);
        setGoogleIdToken(idToken);
        setGoogleProfile(response.googleProfile);
      } else if (response.success) {
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err) {
      setError(
        err.message || "Google login failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  /* ============================================================
     COLLEGE SUBMIT
  ============================================================ */

  const handleCollegeSubmit = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    setError(null);

    try {
      const response = await googleLogin(
        googleIdToken,
        collegeInput
      );

      if (response.success) {
        setShowCollegePrompt(false);
        setGoogleIdToken(null);
        setGoogleProfile(null);

        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err) {
      setError(
        err.message || "Google login failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">

      {/* ========================================================
          COLLEGE PROMPT
      ========================================================= */}

      {showCollegePrompt ? (
        <form
          onSubmit={handleCollegeSubmit}
          className="space-y-6"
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
                text-blue-600

                dark:bg-cyan-400/10
                dark:text-cyan-300
              "
            >
              <CheckCircle2 size={22} />
            </div>

            <h2
              className="
                text-xl
                font-black

                text-slate-900

                dark:text-white
              "
            >
              One more step
            </h2>

            <p
              className="
                mt-2
                text-sm
                leading-6

                text-slate-600

                dark:text-slate-300
              "
            >
              Enter your college name to
              complete your Google account setup.
            </p>
          </div>

          {/* ERROR */}

          {error && (
            <div
              className="
                rounded-xl
                border
                border-red-200

                bg-red-50

                px-4
                py-3

                text-sm
                text-red-700

                dark:border-red-400/20
                dark:bg-red-400/10
                dark:text-red-300
              "
              role="alert"
            >
              {error}
            </div>
          )}

          {/* COLLEGE */}

          <div>
            <label
              htmlFor="college"
              className="
                mb-2
                block
                text-sm
                font-bold

                text-slate-700

                dark:text-slate-200
              "
            >
              College / University Name
            </label>

            <input
              id="college"
              type="text"
              value={collegeInput}
              onChange={(e) =>
                setCollegeInput(e.target.value)
              }
              placeholder="Enter your college name"
              className="
                w-full
                rounded-xl

                border
                border-slate-200

                bg-white

                px-4
                py-3

                text-sm

                text-slate-900

                outline-none

                placeholder:text-slate-400

                transition-all
                duration-200

                focus:border-blue-500
                focus:ring-4
                focus:ring-blue-500/10

                dark:border-white/10
                dark:bg-white/[0.05]
                dark:text-white
                dark:placeholder:text-slate-500

                dark:focus:border-cyan-400
                dark:focus:ring-cyan-400/10
              "
              required
            />
          </div>

          {/* SUBMIT */}

          <button
            type="submit"
            disabled={isLoading}
            className="
              w-full
              rounded-xl

              bg-gradient-to-r
              from-blue-600
              to-cyan-500

              px-4
              py-3

              text-sm
              font-black
              text-white

              shadow-lg
              shadow-blue-500/20

              transition-all
              duration-300

              hover:-translate-y-0.5
              hover:shadow-xl
              hover:shadow-blue-500/25

              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {isLoading
              ? "Submitting..."
              : "Continue"}
          </button>
        </form>
      ) : (
        <>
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

                text-sm
                leading-5

                text-red-700

                dark:border-red-400/20
                dark:bg-red-400/10
                dark:text-red-300
              "
              role="alert"
            >
              {error}
            </div>
          )}

          {/* ======================================================
              LOGIN FORM
          ======================================================= */}

          <form
            onSubmit={formik.handleSubmit}
            className="space-y-5"
          >

            {/* ==================================================
                EMAIL
            =================================================== */}

            <div>
              <label
                htmlFor="email"
                className="
                  mb-2
                  block

                  text-sm
                  font-bold

                  text-slate-700

                  dark:text-slate-200
                "
              >
                Email Address
              </label>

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
                  placeholder="Enter your email"
                  autoComplete="email"
                  className={`
                    w-full
                    rounded-xl

                    border

                    bg-white

                    py-3
                    pl-11
                    pr-4

                    text-sm

                    text-slate-900

                    outline-none

                    placeholder:text-slate-400

                    transition-all
                    duration-200

                    focus:ring-4

                    dark:bg-white/[0.05]
                    dark:text-white
                    dark:placeholder:text-slate-500

                    ${
                      formik.touched.email &&
                      formik.errors.email
                        ? `
                          border-red-400
                          focus:border-red-500
                          focus:ring-red-500/10

                          dark:border-red-400/50
                        `
                        : `
                          border-slate-200
                          focus:border-blue-500
                          focus:ring-blue-500/10

                          dark:border-white/10
                          dark:focus:border-cyan-400
                          dark:focus:ring-cyan-400/10
                        `
                    }
                  `}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.email}
                  disabled={isLoading}
                />
              </div>

              {formik.touched.email &&
                formik.errors.email && (
                  <p
                    className="
                      mt-1.5
                      text-xs
                      font-medium
                      text-red-500

                      dark:text-red-400
                    "
                  >
                    {formik.errors.email}
                  </p>
                )}
            </div>

            {/* ==================================================
                PASSWORD
            =================================================== */}

            <div>
              <label
                htmlFor="password"
                className="
                  mb-2
                  block

                  text-sm
                  font-bold

                  text-slate-700

                  dark:text-slate-200
                "
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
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
                  id="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className={`
                    w-full
                    rounded-xl

                    border

                    bg-white

                    py-3
                    pl-11
                    pr-11

                    text-sm

                    text-slate-900

                    outline-none

                    placeholder:text-slate-400

                    transition-all
                    duration-200

                    focus:ring-4

                    dark:bg-white/[0.05]
                    dark:text-white
                    dark:placeholder:text-slate-500

                    ${
                      formik.touched.password &&
                      formik.errors.password
                        ? `
                          border-red-400
                          focus:border-red-500
                          focus:ring-red-500/10

                          dark:border-red-400/50
                        `
                        : `
                          border-slate-200
                          focus:border-blue-500
                          focus:ring-blue-500/10

                          dark:border-white/10
                          dark:focus:border-cyan-400
                          dark:focus:ring-cyan-400/10
                        `
                    }
                  `}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.password}
                  disabled={isLoading}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                  className="
                    absolute
                    right-3
                    top-1/2
                    -translate-y-1/2

                    rounded-lg
                    p-1.5

                    text-slate-400

                    transition-colors

                    hover:text-blue-600

                    dark:text-slate-500
                    dark:hover:text-cyan-300
                  "
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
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
                  <p
                    className="
                      mt-1.5
                      text-xs
                      font-medium
                      text-red-500

                      dark:text-red-400
                    "
                  >
                    {formik.errors.password}
                  </p>
                )}
            </div>

            {/* ==================================================
                REMEMBER + FORGOT
            =================================================== */}

            <div
              className="
                flex
                items-center
                justify-between
                gap-4
              "
            >
              <label
                htmlFor="remember"
                className="
                  flex
                  cursor-pointer
                  items-center
                  gap-2

                  text-sm
                  font-medium

                  text-slate-600

                  dark:text-slate-300
                "
              >
                <input
                  id="remember"
                  type="checkbox"
                  className="
                    h-4
                    w-4
                    cursor-pointer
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

                <span>
                  Remember me
                </span>
              </label>

              <Link
                to="/forgot-password"
                className="
                  text-sm
                  font-bold

                  text-blue-600

                  transition-colors

                  hover:text-blue-700

                  dark:text-cyan-300
                  dark:hover:text-cyan-200
                "
              >
                Forgot password?
              </Link>
            </div>

            {/* ==================================================
                LOGIN BUTTON
            =================================================== */}

            <button
              type="submit"
              disabled={isLoading}
              className="
                group
                relative
                w-full
                overflow-hidden
                rounded-xl

                bg-gradient-to-r
                from-blue-600
                via-blue-500
                to-cyan-500

                px-4
                py-3.5

                text-sm
                font-black
                text-white

                shadow-lg
                shadow-blue-500/20

                transition-all
                duration-300

                hover:-translate-y-0.5
                hover:shadow-xl
                hover:shadow-blue-500/30

                focus:outline-none
                focus:ring-4
                focus:ring-blue-500/20

                disabled:cursor-not-allowed
                disabled:opacity-60
                disabled:hover:translate-y-0
              "
            >
              <span
                className="
                  absolute
                  inset-0
                  -translate-x-full

                  bg-gradient-to-r
                  from-transparent
                  via-white/20
                  to-transparent

                  transition-transform
                  duration-700

                  group-hover:translate-x-full
                "
              />

              <span
                className="
                  relative
                  flex
                  items-center
                  justify-center
                  gap-2
                "
              >
                {isLoading ? (
                  <>
                    <svg
                      className="
                        h-5
                        w-5
                        animate-spin
                      "
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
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
                        d="
                          M4 12a8 8 0 018-8V0
                          C5.373 0 0 5.373 0 12h4zm2
                          5.291A7.962 7.962 0 014 12H0
                          c0 3.042 1.135 5.824 3
                          7.938l3-2.647z
                        "
                      />
                    </svg>

                    Logging in...
                  </>
                ) : (
                  <>
                    Sign in to NEXORA

                    <span
                      className="
                        transition-transform
                        duration-300

                        group-hover:translate-x-1
                      "
                    >
                      →
                    </span>
                  </>
                )}
              </span>
            </button>
          </form>

          {/* ======================================================
              DIVIDER
          ======================================================= */}

          <div
            className="
              my-6
              flex
              items-center
              gap-3
            "
          >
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
                text-[10px]
                font-bold
                uppercase
                tracking-wider

                text-slate-400

                dark:text-slate-500
              "
            >
              OR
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
                onError={() => setError("Google login failed")}
                theme="outline"
                size="large"
                width="320"
                text="signin_with"
                shape="rectangular"
              />
            ) : (
              <p className="text-center text-xs text-slate-500" role="status">
                Google sign-in is not configured for this environment.
              </p>
            )}
          </div>

          {/* ======================================================
              REGISTER
          ======================================================= */}

          <div
            className="
              mt-7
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
              Don't have an account?{" "}

              <Link
                to="/register"
                className="
                  font-bold

                  text-blue-600

                  transition-colors

                  hover:text-blue-700

                  dark:text-cyan-300
                  dark:hover:text-cyan-200
                "
              >
                Register here
              </Link>
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default LoginForm;