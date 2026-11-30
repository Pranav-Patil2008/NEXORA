import { CheckCircle2, LockKeyhole, ShieldCheck } from "lucide-react";
import { ResetPasswordForm } from "../components/auth";
import logo from "../assets/logo.png";

const ResetPasswordPage = () => {
  return (
    <div
      className="
        relative
        min-h-screen
        w-full
        overflow-hidden

        bg-slate-100
        text-slate-950

        transition-colors
        duration-500

        dark:bg-slate-950
        dark:text-white
      "
    >
      {/* =====================================================
          AMBIENT BACKGROUND
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          -left-40
          -top-40
          h-[520px]
          w-[520px]
          rounded-full
          bg-blue-400/20
          blur-[120px]
          dark:bg-blue-600/20
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -bottom-40
          -right-40
          h-[520px]
          w-[520px]
          rounded-full
          bg-cyan-300/25
          blur-[120px]
          dark:bg-cyan-500/15
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          h-[420px]
          w-[420px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-blue-300/10
          blur-[120px]
          dark:bg-blue-500/10
        "
      />

      {/* =====================================================
          DECORATIVE LIGHTS
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          left-[10%]
          top-[24%]
          h-2
          w-2
          rounded-full

          bg-blue-500
          shadow-[0_0_20px_rgba(59,130,246,0.8)]

          dark:bg-cyan-300
          dark:shadow-[0_0_20px_rgba(103,232,249,0.8)]

          animate-pulse
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          right-[10%]
          bottom-[24%]
          h-2
          w-2
          rounded-full

          bg-cyan-500
          shadow-[0_0_20px_rgba(6,182,212,0.7)]

          dark:bg-cyan-300
          dark:shadow-[0_0_20px_rgba(103,232,249,0.8)]

          animate-pulse
        "
      />

      {/* =====================================================
          MAIN
      ====================================================== */}

      <main
        className="
          relative
          z-10
          flex
          min-h-screen
          w-full
          items-center
          justify-center

          px-5
          py-10

          sm:px-8
          sm:py-12
        "
      >
        <div
          className="
            w-full
            max-w-[480px]

            animate-[fadeInUp_0.7s_ease-out]
          "
        >
          {/* =================================================
              BRAND
          ================================================== */}

          <div className="mb-7 flex flex-col items-center text-center">
            {/* LOGO */}

            <div
              className="
                relative
                mb-4
                flex
                h-16
                w-16
                items-center
                justify-center
                overflow-hidden
                rounded-2xl

                border
                border-blue-200

                bg-white/80

                shadow-xl
                shadow-blue-900/10

                backdrop-blur-xl

                dark:border-white/15
                dark:bg-white/10
                dark:shadow-black/30
              "
            >
              <img
                src={logo}
                alt="NEXORA"
                className="
                  h-full
                  w-full
                  object-cover
                "
              />

              <div
                className="
                  pointer-events-none
                  absolute
                  inset-0

                  bg-gradient-to-br
                  from-white/50
                  via-transparent
                  to-transparent

                  dark:from-white/20
                "
              />
            </div>

            {/* BRAND NAME */}

            <h1
              className="
                text-3xl
                font-black
                tracking-tight

                text-slate-950

                dark:text-white
              "
            >
              NEX
              <span
                className="
                  text-blue-600
                  dark:text-cyan-300
                "
              >
                ORA
              </span>
            </h1>

            <p
              className="
                mt-1
                text-[9px]
                font-bold
                uppercase
                tracking-[0.25em]

                text-blue-600

                dark:text-cyan-300
              "
            >
              Where Campus Connects
            </p>
          </div>

          {/* =================================================
              CARD
          ================================================== */}

          <section
            className="
              relative
              overflow-hidden

              rounded-3xl

              border
              border-blue-200/70

              bg-white/80

              p-6

              shadow-2xl
              shadow-blue-900/10

              backdrop-blur-2xl

              transition-all
              duration-300

              hover:border-blue-300
              hover:shadow-blue-900/15

              sm:p-8

              dark:border-cyan-400/15
              dark:bg-slate-900/80
              dark:shadow-black/40

              dark:hover:border-cyan-400/25
              dark:hover:bg-slate-900/90
            "
          >
            {/* TOP ACCENT */}

            <div
              className="
                pointer-events-none
                absolute
                left-8
                right-8
                top-0
                h-px

                bg-gradient-to-r
                from-transparent
                via-blue-500/70
                to-transparent

                dark:via-cyan-400/80
              "
            />

            {/* CARD GLOW */}

            <div
              className="
                pointer-events-none
                absolute
                -right-20
                -top-20
                h-40
                w-40
                rounded-full
                bg-blue-400/10
                blur-3xl

                dark:bg-cyan-400/10
              "
            />

            <div className="relative z-10">
              {/* HEADER */}

              <div className="mb-7 text-center">
                <div
                  className="
                    mx-auto
                    mb-4
                    flex
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-xl

                    bg-blue-100
                    text-blue-600

                    dark:bg-cyan-400/10
                    dark:text-cyan-300
                  "
                >
                  <LockKeyhole size={20} />
                </div>

                <h2
                  className="
                    text-2xl
                    font-black
                    tracking-tight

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

                    dark:text-slate-200
                  "
                >
                  Create a new secure password for
                  your NEXORA account.
                </p>
              </div>

              {/* FORM */}

              <ResetPasswordForm />
            </div>
          </section>

          {/* =================================================
              SECURITY INDICATOR
          ================================================== */}

          <div
            className="
              mt-5
              flex
              items-center
              justify-center
              gap-2

              text-[11px]
              font-medium

              text-slate-700

              dark:text-slate-300
            "
          >
            <ShieldCheck
              size={14}
              className="
                text-emerald-500
                dark:text-emerald-400
              "
            />

            Your password is securely protected
          </div>

          {/* =================================================
              BRAND FOOTER
          ================================================== */}

          <div
            className="
              mt-4
              flex
              items-center
              justify-center
              gap-1.5

              text-[9px]
              font-bold
              uppercase
              tracking-[0.25em]

              text-slate-500

              dark:text-slate-400
            "
          >
            <CheckCircle2
              size={11}
              className="
                text-emerald-500
                dark:text-emerald-400
              "
            />

            NEXORA · Where Campus Connects
          </div>
        </div>
      </main>

      {/* =====================================================
          ANIMATION
      ====================================================== */}

      <style>
        {`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(18px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </div>
  );
};

export default ResetPasswordPage;