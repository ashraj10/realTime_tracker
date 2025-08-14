import { useState } from "react";
import { emailPasswordLogin } from "../firebase/FirebaseAuth/UserLogin";

import { emailPasswordSignUp } from "../firebase/FirebaseAuth/UserSignUp";
import { useNavigate } from "react-router-dom";

import { createDocument } from "../firebase/CloudFirestore/SetData";

export default function LoginPage({ type }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (type === "register" && !username.trim())
      e.username = "Username is required.";
    if (!email.trim()) e.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email.";
    if (!password) e.password = "Password is required.";
    else if (password.length < 6)
      e.password = "Password must be at least 6 characters.";
    return e;
  };

  const handleLogin = async (email, password) => {
    try {
      const user = await emailPasswordLogin(email, password);
      console.log(user);
      let payload = {
        userId: user.user.uid,
        email: user.user.email,
      };

      localStorage.setItem("user", JSON.stringify(payload));
      localStorage.setItem("authToken", true);

      navigate("/");
    } catch (error) {
      let errorMessage = "Login failed. Please try again.";
      switch (error.code) {
        case "auth/user-not-found":
          errorMessage = "No user found with this email.";
          break;
        case "auth/wrong-password":
          errorMessage = "Incorrect password.";
          break;
        case "auth/invalid-email":
          errorMessage = "Invalid email format.";
          break;
        default:
          break;
      }
      setAuthError(errorMessage);
    }
  };

  const handleRegister = async (username, email, password) => {
    try {
      const userCredential = await emailPasswordSignUp(
        username,
        email,
        password
      );

      let payload = {
        username,
        email,
        uid: userCredential.uid,
        task: [],
        createdAt: new Date().toISOString(),
      };

      const user = await createDocument("user", userCredential.uid, payload);
      console.log(user);
      navigate("/login");
    } catch (error) {
      let errorMessage = "Registration failed. Please try again.";
      switch (error.code) {
        case "auth/email-already-in-use":
          errorMessage = "Email already in use.";
          break;
        case "auth/weak-password":
          errorMessage = "Password should be at least 6 characters.";
          break;
        case "auth/invalid-email":
          errorMessage = "Invalid email format.";
          break;
        default:
          break;
      }
      setAuthError(errorMessage);
    }
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    setAuthError(null);

    try {
      if (type === "register") {
        await handleRegister(username, email, password);
      } else {
        await handleLogin(email, password);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold">
            {type === "register" ? "Create Account" : "Welcome Back"}
          </h1>
          <p className="text-sm text-slate-500">
            {type === "register"
              ? "Create an account with your details"
              : "Sign in with your details"}
          </p>
        </div>

        {authError && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            {authError}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {type === "register" && (
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-slate-700"
              >
                Username
              </label>
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className={`mt-1 block w-full rounded-lg border px-3 py-2 shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 ${
                  errors.username ? "border-red-400" : "border-slate-200"
                }`}
              />
              {errors.username && (
                <p className="text-xs text-red-500 mt-1">{errors.username}</p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={`mt-1 block w-full rounded-lg border px-3 py-2 shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 ${
                errors.email ? "border-red-400" : "border-slate-200"
              }`}
            />
            {errors.email && (
              <p className="text-xs text-red-500 mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <div className="mt-1 relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className={`block w-full rounded-lg border px-3 py-2 shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 ${
                  errors.password ? "border-red-400" : "border-slate-200"
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-slate-500 hover:text-slate-700"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-500 mt-1">{errors.password}</p>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white font-semibold shadow hover:bg-indigo-700 disabled:opacity-70"
            >
              {loading
                ? type === "register"
                  ? "Creating account..."
                  : "Signing in..."
                : type === "register"
                ? "Create Account"
                : "Sign In"}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          {type === "register" ? (
            <>
              <span>Already have an account?</span>
              <button
                onClick={() => navigate("/login")}
                className="ml-2 text-indigo-600 hover:underline"
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              <span>Don't have an account?</span>
              <button
                onClick={() => navigate("/register")}
                className="ml-2 text-indigo-600 hover:underline"
              >
                Register
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
