import React from "react";
import { Link } from "react-router-dom";

const BrandBar = () => {
  return (
    <nav className="w-full flex items-center justify-between px-8 py-4 bg-white shadow-md">
      {/* Brand Name */}
      <Link to="/" className="text-2xl font-bold text-blue-700">
        CanonGeo
      </Link>

      {/* Buttons */}
      <div className="flex gap-4">
        <Link
          to="/signup"
          className="px-5 py-2 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 transition"
        >
          Get Started
        </Link>
        <Link
          to="/login"
          className="px-5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition"
        >
          Log In
        </Link>
      </div>
    </nav>
  );
};

export default BrandBar;
