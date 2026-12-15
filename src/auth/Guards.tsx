import { useEffect, type ReactNode } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Banner, Spinner } from "../components/ui";
import { useAuth } from "./AuthProvider";
import { isStaff } from "./roles";

export function RequireAuth({ children, staff = false }: { children: ReactNode; staff?: boolean }) {
  const auth = useAuth();
  const location = useLocation();
  useEffect(() => {
    if (!auth.loading && !auth.authenticated) void auth.login(location.pathname + location.search);
  }, [auth, location]);
  if (auth.loading || !auth.authenticated) return <Spinner label="Signing you in…" />;
  if (staff && !isStaff(auth.roles)) return <Banner kind="error">This page is for moderators.</Banner>;
  return <>{children}</>;
}

export function Callback() {
  const { completeLogin } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    completeLogin().then(
      (to) => navigate(to, { replace: true }),
      () => navigate("/?login=failed", { replace: true }),
    );
  }, [completeLogin, navigate]);
  return <Spinner label="Finishing sign-in…" />;
}

export const Home404 = () => <Navigate to="/" replace />;
