import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ErrorBoundary } from "./components/system/ErrorBoundary";
import { AuthProvider } from "./context";
import { SocketProvider } from "./context/SocketContext";
import { Provider } from "react-redux";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { store } from "./redux";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

const appTree = (
  <ErrorBoundary>
    <Provider store={store}>
      <AuthProvider>
        <SocketProvider>
          <App />
        </SocketProvider>
      </AuthProvider>
    </Provider>
  </ErrorBoundary>
);

const strictApp = <StrictMode>{appTree}</StrictMode>;
const appWithGoogle = googleClientId ? (
  <GoogleOAuthProvider clientId={googleClientId}>{strictApp}</GoogleOAuthProvider>
) : strictApp;

createRoot(document.getElementById("root")).render(appWithGoogle);
