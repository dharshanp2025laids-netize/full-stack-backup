import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerschema } from "../component/component formschema/registerschema";
import API from "../component/api";

function Register() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerschema),
  });

  const onsubmitdata = async (data) => {
    setServerError("");
    try {
      setSubmitting(true);
      const response = await API.post("/api/auth/register", data);
      if (response.data?.success) {
        navigate("/");
      } else {
        setServerError(response.data?.message || "Registration failed.");
      }
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F1F5F9] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-6">
          <span className="inline-flex rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            WorkPulse Onboarding
          </span>
          <h1 className="mt-3 text-2xl font-bold text-[#0F2942]">Create Employee Account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Register to access your assigned tasks and project updates.
          </p>
        </div>

        {serverError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onsubmitdata)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 uppercase">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your name"
              {...register("name")}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 uppercase">
              Work Email
            </label>
            <input
              type="email"
              placeholder="name@company.com"
              {...register("email")}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 uppercase">
              Password
            </label>
            <input
              type="password"
              placeholder="Minimum 8 characters"
              {...register("password")}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 uppercase">
              Age
            </label>
            <input
              type="number"
              placeholder="18+"
              {...register("age")}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
            />
            {errors.age && (
              <p className="mt-1 text-xs text-rose-600">{errors.age.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#0B2239] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14375A] disabled:opacity-60"
          >
            {submitting ? "Registering..." : "Create Account"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link to="/" className="font-semibold text-[#1E4B7A] hover:underline">
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
