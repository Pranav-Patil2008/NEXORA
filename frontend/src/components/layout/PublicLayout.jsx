import { Outlet } from "react-router-dom";

import Header from "./Header";
import Footer from "./Footer";

const PublicLayout = ({ children }) => {
  return (
    <div
      className="
        min-h-screen
        flex
        flex-col

        bg-slate-50
        text-slate-900

        antialiased

        transition-colors
        duration-300

        dark:bg-slate-950
        dark:text-slate-100
      "
    >
      {/* =====================================================
          ACCESSIBILITY
      ====================================================== */}

      <a
        href="#main-content"
        className="nx-skip-link"
      >
        Skip to content
      </a>

      {/* =====================================================
          PUBLIC HEADER

          Header already renders the <header> element.
          Do NOT wrap it inside another <header>.
      ====================================================== */}

      <div className="relative z-50 shrink-0">
        <Header />
      </div>

      {/* =====================================================
          PUBLIC CONTENT
      ====================================================== */}

      <main
        id="main-content"
        role="main"
        tabIndex="-1"
        className="
          min-w-0
          flex-1
          overflow-x-hidden

          focus:outline-none
        "
      >
        {children || <Outlet />}
      </main>

      {/* =====================================================
          PUBLIC FOOTER
      ====================================================== */}

      <Footer />
    </div>
  );
};

export default PublicLayout;