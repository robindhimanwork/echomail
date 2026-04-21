import { useEffect, useMemo, useState } from "react";
import { logout as logoutService, startGoogleAuth } from "../services/auth.service";

export function useAuthSession() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const callbackGoogleAuthId = params.get("googleAuthId") || "";
  const callbackGoogleEmail = params.get("googleEmail") || "";
  const [googleAuthId] = useState(callbackGoogleAuthId || window.localStorage.getItem("googleAuthId") || "");
  const [googleEmail] = useState(callbackGoogleEmail || window.localStorage.getItem("googleEmail") || "");

  useEffect(() => {
    if (!googleAuthId) return;
    window.localStorage.setItem("googleAuthId", googleAuthId);
    window.localStorage.setItem("googleEmail", googleEmail);
    window.history.replaceState({}, document.title, window.location.pathname);
  }, [googleAuthId, googleEmail]);

  const loginWithGoogle = () => startGoogleAuth();
  const logout = async () => {
    try {
      await logoutService(googleAuthId);
    } catch {
      // ignore
    } finally {
      window.localStorage.removeItem("googleAuthId");
      window.localStorage.removeItem("googleEmail");
      window.location.href = "/";
    }
  };

  return { googleAuthId, googleEmail, loginWithGoogle, logout };
}
