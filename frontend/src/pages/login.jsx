import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import API from "../component/api";
import { getCurrentUser, isAdminRole, setAuthSession } from "../component/auth";

function Login() {
  const navigate = useNavigate();

  const [logindata, setLogindata] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const existingUser = getCurrentUser();
    if (existingUser) {
      navigate(isAdminRole(existingUser) ? "/team-dashboard" : "/tasks-user", {
        replace: true,
      });
    }
  }, [navigate]);

  function handleChange(e) {
    setErrorMsg("");
    setLogindata({
      ...logindata,
      [e.target.name]: e.target.value,
    });
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg("");

    const email = logindata.email.trim();
    const password = logindata.password;

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setErrorMsg("Please enter a valid corporate email address.");
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      const response = await API.post("/api/auth/login", { email, password });

      if (response.data?.success) {
        const { token, user } = response.data;
        const decoded = jwtDecode(token);
        const sessionUser = {
          ...user,
          id: user?.id || decoded.id,
          role: user?.role || decoded.role || "User",
        };

        setAuthSession(token, sessionUser);

        if (isAdminRole(sessionUser)) {
          navigate("/team-dashboard", { state: sessionUser, replace: true });
        } else {
          navigate("/tasks-user", { state: sessionUser, replace: true });
        }
      } else {
        setErrorMsg(response.data?.message || "Invalid credentials.");
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || "Unable to sign in. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0B2239]">
      {/* Left Enterprise Brand Panel */}
      <div className="hidden flex-col justify-between bg-gradient-to-br from-[#0B2239] via-[#123456] to-[#1A4B7A] p-12 text-white lg:flex lg:w-1/2">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/30">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <div>
            <p className="text-lg font-bold tracking-wide">WorkPulse</p>
            <p className="text-xs text-blue-200">Employee Project & Task Management</p>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <span className="inline-flex items-center rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200">
            Internal Operations Suite
          </span>
          <h2 className="text-4xl font-bold leading-tight">
            Align your team, projects, and daily execution in one place.
          </h2>
          <p className="text-base leading-relaxed text-slate-300">
            Administrators manage company projects, team rosters, and task assignments. Employees
            track their assigned deliverables and update progress in real time.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-medium text-blue-200">Single Source</p>
              <p className="mt-1 text-sm font-semibold">Unified Project</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-medium text-blue-200">Role Access</p>
              <p className="mt-1 text-sm font-semibold">Admin & Staff</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-medium text-blue-200">Live Tracking</p>
              <p className="mt-1 text-sm font-semibold">MongoDB Sync</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          WorkPulse Corporate Portal • Secure JWT Authentication
        </p>
      </div>

      {/* Right Login Card */}
      <div className="flex w-full items-center justify-center bg-[#F1F5F9] px-4 py-12 sm:px-6 lg:w-1/2">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2 lg:hidden">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B2239] text-xs font-bold text-white">
                WP
              </span>
              <span className="text-sm font-bold text-[#0B2239]">WorkPulse</span>
            </div>
            <h1 className="text-2xl font-bold text-[#0F2942]">Sign in to your account</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in as an Administrator or Employee to continue.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-200 text-xs font-bold text-rose-800">
                !
              </span>
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Work Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                autoComplete="email"
                placeholder="name@company.com"
                value={logindata.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#1E4B7A] focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={logindata.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-16 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#1E4B7A] focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14375A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
            Need a new employee account?{" "}
            <Link to="/register" className="font-semibold text-[#1E4B7A] hover:underline">
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
