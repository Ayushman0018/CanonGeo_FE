import React, { useState } from "react";
import { Mail } from "lucide-react";

const Signup = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  // Send OTP (signup step 1)
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password.trim()) {
      return alert("Please enter username, email and password.");
    }

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/signup/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();
      if (res.ok && data.status === "success") {
        setOtpSent(true);
        alert("OTP sent — check backend console.");
      } else {
        alert(data.message || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      alert("Network/server error.");
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP (signup step 2)
  const handleSignup = async (e) => {
    e.preventDefault();
    if (!otp.trim()) return alert("Enter OTP.");

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/verify-otp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (res.ok && data.status === "success") {
        alert("Signup successful!");
        window.location.href = "/chat";
      } else {
        alert(data.message || "OTP verification failed");
      }
    } catch (err) {
      console.error(err);
      alert("Network/server error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-blue-700 text-center mb-2">CanonGeo</h1>
        <p className="text-gray-500 text-center mb-8">
          Create your account to explore geospatial intelligence
        </p>

        <form onSubmit={otpSent ? handleSignup : handleSendOtp} className="flex flex-col gap-4">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your username"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Choose a strong password"
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
            />
          </div>

          {/* Send OTP button (disabled after sent) */}
          {!otpSent && (
            <div className="flex">
              <button
                onClick={handleSendOtp}
                className={`w-full px-4 py-2 rounded-xl text-white ${
                  loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                }`}
                disabled={loading}
                type="button"
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </div>
          )}

          {/* OTP Field (visible after OTP sent) */}
          {otpSent && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Enter OTP</label>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !otp.trim()}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-white transition ${
                  loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {loading ? "Verifying..." : <><Mail size={18} /> Sign up</>}
              </button>
            </>
          )}
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <hr className="flex-grow border-gray-300" />
          <span className="mx-3 text-gray-400 text-sm">or</span>
          <hr className="flex-grow border-gray-300" />
        </div>

        {/* Google */}
        <button className="w-full flex flex-col items-center justify-center gap-1 border border-gray-300 py-2 rounded-xl hover:bg-gray-50 transition" disabled>
          <div className="flex items-center gap-2">
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
            <span className="font-medium text-gray-700">Sign up with Google</span>
          </div>
          <span className="text-xs text-gray-400">(coming soon)</span>
        </button>

        <p className="text-sm text-center text-gray-500 mt-8">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600 hover:underline">
            Log In
          </a>
        </p>
      </div>
    </div>
  );
};

export default Signup;
