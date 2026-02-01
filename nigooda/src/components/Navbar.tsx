// src/components/Navbar.tsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { CATEGORIES } from "../constants";

interface NavbarProps {
  activeCategory: string | null;
  onCategoryClick: (categoryId: string) => void;
  onCloseCategory: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  onCategoryClick,
  onCloseCategory,
}) => {
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 md:px-6">

        {/* ================= TOP ROW ================= */}
        <div className="flex items-center justify-between h-20">

          {/* LOGO */}
          <Link
            to="/"
            onClick={() => {
              onCloseCategory();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2"
          >
            <img
              src={logo}
              alt="Nigooda"
              className="h-6 w-auto"
            />
            
          </Link>

          {/* SEARCH */}
          <div className="hidden md:block flex-1 max-w-md mx-8">
            <input
              type="text"
              placeholder="Search Products…"
              className="w-full px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* RIGHT ACTIONS */}
          <div className="flex items-center gap-3">

            {/* WISHLIST */}
            <button className="px-4 py-2 rounded-full border text-sm font-medium hover:bg-slate-100 transition">
              Wishlist ♥
            </button>

            {/* ACCOUNT */}
            <div className="relative">
              <button
                onClick={() => setIsAccountOpen(!isAccountOpen)}
                className="px-4 py-2 border rounded-full text-sm font-medium hover:bg-slate-100 transition"
              >
                Account
              </button>

              {isAccountOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white border rounded-lg shadow">
                  <button className="block w-full text-left px-4 py-2 hover:bg-slate-100">
                    Profile
                  </button>

                  <button className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50">
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= CATEGORY ROW ================= */}
        <div className="py-3 overflow-x-auto">
          <div className="flex space-x-3 min-w-max">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  onCloseCategory();
                  onCategoryClick(cat.id);
                  navigate(`/category/${cat.id}`);
                }}
                className={`px-4 py-2 rounded-full text-sm font-semibold border transition
                  ${
                    activeCategory === cat.id
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-700 hover:border-indigo-500"
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
