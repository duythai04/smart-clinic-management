import { useEffect, useRef, useState } from "react";

import {
  ChevronDown,
  KeyRound,
  LoaderCircle,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";
import { roleLabels } from "../../types/auth";
import { getApiError } from "../../services/api";

import ChangePasswordModal from "./ChangePasswordModal";

export default function UserMenu() {
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const logoutPending = useRef(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleLogout = async () => {
    if (logoutPending.current) {
      return;
    }

    logoutPending.current = true;
    setLoggingOut(true);

    try {
      await logout();

      setOpen(false);
      toast.success("Đăng xuất thành công");
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      logoutPending.current = false;
      setLoggingOut(false);
    }
  };

  const handleChangePassword = () => {
    setOpen(false);
    setShowChangePassword(true);
  };

  const handleClosePassword = () => {
    setShowChangePassword(false);
    triggerRef.current?.focus();
  };

  if (!user) {
    return null;
  }

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const roles = user.roles.map((role) => roleLabels[role] ?? role).join(", ");

  return (
    <>
      <div ref={menuRef} className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          disabled={loggingOut}
          aria-expanded={open}
          aria-label="Menu tài khoản"
          className="flex items-center gap-3 rounded-xl
            p-1.5 text-left transition hover:bg-slate-50"
        >
          <div
            className="flex h-10 w-10 shrink-0 items-center
            justify-center rounded-full bg-emerald-100
            font-bold text-emerald-700"
          >
            {initials || "U"}
          </div>

          <div className="hidden sm:block">
            <p
              className="max-w-40 truncate text-sm
              font-semibold text-slate-800"
            >
              {user.fullName}
            </p>

            <p className="max-w-40 truncate text-xs text-slate-400">{roles}</p>
          </div>

          <ChevronDown
            size={17}
            className={`text-slate-400 transition-transform
              ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            className="absolute right-0 top-full z-40 mt-3
            w-72 max-w-[calc(100vw-2rem)] overflow-hidden
            rounded-2xl border border-slate-100 bg-white
            shadow-xl shadow-slate-200/60"
          >
            <div className="border-b border-slate-100 p-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 shrink-0
                  items-center justify-center rounded-full
                  bg-emerald-100 font-bold text-emerald-700"
                >
                  {initials || "U"}
                </div>

                <div className="min-w-0">
                  <p
                    className="truncate text-sm font-semibold
                    text-slate-800"
                  >
                    {user.fullName}
                  </p>

                  <p className="mt-1 truncate text-xs text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <div
                className="mt-3 flex items-start gap-2
                rounded-lg bg-emerald-50 px-3 py-2
                text-xs font-medium text-emerald-700"
              >
                <ShieldCheck size={16} className="shrink-0" />
                <span>{roles}</span>
              </div>
            </div>

            <div className="space-y-1 p-2">
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={loggingOut}
                className="flex w-full items-center gap-3
                  rounded-xl px-3 py-3 text-left text-sm
                  font-medium text-slate-600 transition
                  hover:bg-emerald-50 hover:text-emerald-700
                  disabled:opacity-50"
              >
                <KeyRound size={18} />
                Đổi mật khẩu
              </button>
            </div>

            <div className="border-t border-slate-100 p-2">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3
                  rounded-xl px-3 py-3 text-left text-sm
                  font-medium text-red-600 transition
                  hover:bg-red-50 disabled:opacity-50"
              >
                {loggingOut ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <LogOut size={18} />
                )}

                {loggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
              </button>
            </div>
          </div>
        )}
      </div>

      {showChangePassword && (
        <ChangePasswordModal onClose={handleClosePassword} />
      )}
    </>
  );
}
