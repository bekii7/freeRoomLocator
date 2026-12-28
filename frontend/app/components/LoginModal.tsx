"use client";

import React, { useState } from "react";
import axios from "axios";
import { login } from "../api/auth";
import type { User } from "../libs/interface";
import { DEMO_ACCOUNTS, saveLocalUser } from "../libs/storage";

interface LoginModalProps {
  onClose: () => void;
  onSuccess: (user: User, offline: boolean) => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ onClose, onSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await login(email.trim(), password);
      saveLocalUser(res.user);
      onSuccess(res.user, false);
      onClose();
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        setError(
          (err.response.data as { message?: string })?.message ||
            "Invalid email or password."
        );
      } else {
        // Offline fallback authentication against demo accounts
        const matched = DEMO_ACCOUNTS.find(
          (acc) =>
            (acc.user.email.toLowerCase() === email.trim().toLowerCase() ||
              acc.user.userId.toLowerCase() === email.trim().toLowerCase()) &&
            acc.password === password
        );
        if (matched) {
          saveLocalUser(matched.user);
          onSuccess(matched.user, true);
          onClose();
        } else {
          setError(
            "Backend unreachable and credentials did not match a demo account."
          );
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-dialog-title"
      className="fixed inset-0 bg-gray-700 bg-opacity-75 flex items-center justify-center p-4 z-50"
    >
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md text-black">
        <div className="flex items-center justify-between mb-4">
          <h3 id="login-dialog-title" className="text-2xl font-bold text-gray-900">
            Sign In
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 text-xl font-bold px-2"
            aria-label="Close login modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email or User ID
            </label>
            <input
              id="login-email"
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="almaz.bekele@unity.edu"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-gray-200">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
            Quick-fill demo accounts
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.user.id}
                type="button"
                onClick={() => {
                  setEmail(acc.user.email);
                  setPassword(acc.password);
                  setError(null);
                }}
                className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-2.5 py-1.5 rounded-md transition"
              >
                {acc.user.name} ({acc.user.role})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
