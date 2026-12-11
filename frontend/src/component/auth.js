import { jwtDecode } from "jwt-decode";

export const getToken = () => localStorage.getItem("token");

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setAuthSession = (token, user) => {
  if (token) localStorage.setItem("token", token);
  if (user) localStorage.setItem("user", JSON.stringify(user));
};

export const clearAuthSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getCurrentUser = () => {
  const token = getToken();
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      clearAuthSession();
      return null;
    }
    const stored = getStoredUser() || {};
    return {
      ...stored,
      id: decoded.id || stored.id || stored._id,
      role: decoded.role || stored.role || "User",
    };
  } catch {
    clearAuthSession();
    return null;
  }
};

export const isAdminRole = (user) => {
  return (user?.role || "").toLowerCase() === "admin";
};
