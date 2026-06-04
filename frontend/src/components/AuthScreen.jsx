import React, { useState } from "react";
import { motion } from "framer-motion";
import { BriefcaseBusiness } from "lucide-react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export default function AuthScreen({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const endpoint = isLogin ? "/auth/login" : "/auth/register";

    try {
      const { data } = await axios.post(`${API_URL}${endpoint}`, formData);
      localStorage.setItem("token", data.token); // Save token
      // Attach token to all future Axios requests
      axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
      onLoginSuccess(); // Notify App to load dashboard
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-surface border border-border rounded-3xl p-8 shadow-card"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="p-3 bg-primary/10 rounded-full text-primary mb-4">
            <BriefcaseBusiness size={32} />
          </div>
          <h1 className="text-2xl font-medium text-text-primary">
            {isLogin ? "Sign in" : "Create an account"}
          </h1>
          <p className="text-text-secondary mt-2">to continue to Job Tracker</p>
        </div>

        {error && (
          <div className="bg-danger/10 text-danger text-sm p-3 rounded-md mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email address"
            required
            className="w-full bg-background border border-border rounded-md px-4 py-3 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
          <input
            type="password"
            placeholder="Password"
            required
            minLength={6}
            className="w-full bg-background border border-border rounded-md px-4 py-3 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
          />

          <div className="flex items-center justify-between mt-4">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary text-sm font-medium hover:bg-primary/5 px-3 py-2 rounded-md transition-colors"
            >
              {isLogin ? "Create account" : "Sign in instead"}
            </button>
            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-full font-medium transition-colors"
            >
              {isLogin ? "Sign in" : "Register"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
