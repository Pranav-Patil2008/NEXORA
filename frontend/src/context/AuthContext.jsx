import { createContext, useContext, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { authService } from "../services";
import {
  setUser as setReduxUser,
  setLoading as setReduxLoading,
  setError as setReduxError,
  logout as reduxLogout,
} from "../redux/slices/authSlice";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const setUser = (userData) => {
  dispatch(setReduxUser(userData));
};
  const dispatch = useDispatch();
  const { user, loading, error, isAuthenticated } = useSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      if (!authService.isAuthenticated()) {
        if (mounted) dispatch(setReduxLoading(false));
        return;
      }

      dispatch(setReduxLoading(true));
      try {
        const response = await authService.getCurrentUser();
        if (mounted) dispatch(setReduxUser(response.user));
      } catch {
        authService.logout();
        if (mounted) dispatch(reduxLogout());
      } finally {
        if (mounted) dispatch(setReduxLoading(false));
      }
    };

    restoreSession();
    return () => {
      mounted = false;
    };
  }, [dispatch]);

  const login = async (email, password) => {
    dispatch(setReduxLoading(true));
    dispatch(setReduxError(null));
    try {
      const response = await authService.login(email, password);
      dispatch(setReduxUser(response.user));
      return response.user;
    } catch (err) {
      dispatch(setReduxError(err.message || "Failed to login"));
      throw err;
    } finally {
      dispatch(setReduxLoading(false));
    }
  };

  const register = async (userData) => {
    dispatch(setReduxLoading(true));
    dispatch(setReduxError(null));
    try {
      const response = await authService.register(userData);
      if (response.user && response.token)
        dispatch(setReduxUser(response.user));
      return response;
    } catch (err) {
      dispatch(setReduxError(err.message || "Failed to register"));
      throw err;
    } finally {
      dispatch(setReduxLoading(false));
    }
  };

  const logout = async () => {
    await authService.logout();
    dispatch(reduxLogout());
  };

  const googleLogin = async (idToken, college = null) => {
    dispatch(setReduxLoading(true));
    dispatch(setReduxError(null));
    try {
      const response = await authService.googleLogin(idToken, college);
      if (response.success && response.user)
        dispatch(setReduxUser(response.user));
      return response;
    } catch (err) {
      dispatch(setReduxError(err.message || "Failed to login with Google"));
      throw err;
    } finally {
      dispatch(setReduxLoading(false));
    }
  };

  return (
  <AuthContext.Provider
  value={{
    user,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated,
    googleLogin,
    setUser, // 👈 add this
  }}
>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export default AuthContext;
