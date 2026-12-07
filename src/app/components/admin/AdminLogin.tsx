import { useState, type FormEvent } from "react";
import { Lock, Mail, Eye, EyeOff, ArrowLeft, ShieldCheck } from "lucide-react";

const ADMIN_EMAIL = "robelguesh21@gmail.com";
const ADMIN_PASSWORD = "rob3l@Robel.com";

interface AdminLoginProps {
  onSuccess: () => void;
  onBackToSite: () => void;
}

export function AdminLogin({ onSuccess, onBackToSite }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
      onSuccess();
    } else {
      setError("Invalid email or password. Access is restricted to the portfolio owner.");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: "linear-gradient(135deg, #f0f7f4 0%, #f8fffe 50%, #eef6ff 100%)" }}
    >
      <div className="w-full max-w-md">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-sm text-[#4a5568] hover:text-[#0d2137] mb-6 transition-colors cursor-pointer"
          style={{ fontWeight: 500 }}
        >
          <ArrowLeft size={16} />
          Back to Portfolio
        </button>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] flex items-center justify-center mb-4">
              <ShieldCheck size={28} className="text-[#16a34a]" />
            </div>
            <h1 className="text-[#0d2137] text-2xl" style={{ fontWeight: 800 }}>
              Portfolio Admin
            </h1>
            <p className="text-[#6b7280] text-sm mt-1">
              Sign in to manage sections, projects, colors, and JSON data
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="robelguesh21@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-[#0d2137] focus:outline-none focus:border-[#16a34a] focus:ring-2 focus:ring-green-100 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-gray-200 text-sm text-[#0d2137] focus:outline-none focus:border-[#16a34a] focus:ring-2 focus:ring-green-100 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#0d2137] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#0d2137] hover:bg-[#16a34a] text-white py-3 rounded-xl text-sm transition-colors shadow-md cursor-pointer mt-1"
              style={{ fontWeight: 600 }}
            >
              Sign In to Admin
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
