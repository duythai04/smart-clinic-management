import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MoreHorizontal,
  Eye,
  Pencil,
  ShieldCheck,
  KeyRound,
  LockKeyhole,
  LockKeyholeOpen,
} from "lucide-react";
import type { User } from "../../types/user";

interface Props {
  user: User;
  currentUserId?: number;
  onView: () => void;
  onEdit: () => void;
  onUpdateRoles: () => void;
  onResetPassword: () => void;
  onUpdateStatus: () => void;
}

interface Position {
  top: number;
  left: number;
}

const itemClass =
  "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

export default function UserActionMenu({
  user,
  currentUserId,
  onView,
  onEdit,
  onUpdateRoles,
  onResetPassword,
  onUpdateStatus,
}: Props) {
  const [open, setOpen] = useState(false);

  const [position, setPosition] = useState<Position>({
    top: 0,
    left: 0,
  });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isSelf = user.id === currentUserId;

  useEffect(() => {
    if (!open) return;

    menuRef.current
      ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
      ?.focus();

    function handleOutside(event: MouseEvent) {
      const target = event.target as Node;

      if (
        !buttonRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    function closeMenu() {
      setOpen(false);
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("scroll", closeMenu, true);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, [open]);

  function toggleMenu() {
    if (open) {
      setOpen(false);
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();

    if (!rect) return;

    const width = 230;
    const height = Math.min(270, window.innerHeight - 16);

    setPosition({
      left: Math.max(
        8,
        Math.min(rect.right - width, window.innerWidth - width - 8),
      ),
      top: Math.max(
        8,
        Math.min(rect.bottom + 6, window.innerHeight - height - 8),
      ),
    });

    setOpen(true);
  }

  function handleAction(action: () => void) {
    setOpen(false);
    buttonRef.current?.focus();
    action();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Thao tác với ${user.fullName}`}
        aria-expanded={open}
        onClick={toggleMenu}
        className="rounded-lg border border-transparent p-2 text-slate-500 transition hover:border-slate-200 hover:bg-slate-100 hover:text-slate-800"
      >
        <MoreHorizontal size={20} />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              top: position.top,
              left: position.left,
            }}
            className="fixed z-40 max-h-[calc(100dvh-16px)] w-[230px] max-w-[calc(100vw-16px)] overflow-y-auto rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl"
          >
            <button
              type="button"
              onClick={() => handleAction(onView)}
              className={`${itemClass} text-slate-600 hover:text-emerald-600`}
            >
              <Eye size={17} />
              Xem chi tiết
            </button>

            <button
              type="button"
              onClick={() => handleAction(onEdit)}
              className={`${itemClass} text-slate-600 hover:text-emerald-600`}
            >
              <Pencil size={17} />
              Chỉnh sửa thông tin
            </button>

            <div className="my-1 border-t border-slate-100" />

            <button
              type="button"
              disabled={isSelf}
              title={isSelf ? "Không thể tự phân quyền" : undefined}
              onClick={() => handleAction(onUpdateRoles)}
              className={`${itemClass} text-slate-600 hover:text-violet-600`}
            >
              <ShieldCheck size={17} />
              Thay đổi vai trò
            </button>

            <button
              type="button"
              disabled={isSelf}
              title={
                isSelf ? "Sử dụng chức năng đổi mật khẩu cá nhân" : undefined
              }
              onClick={() => handleAction(onResetPassword)}
              className={`${itemClass} text-slate-600 hover:text-violet-600`}
            >
              <KeyRound size={17} />
              Đặt lại mật khẩu
            </button>

            <div className="my-1 border-t border-slate-100" />

            <button
              type="button"
              disabled={isSelf}
              title={isSelf ? "Không thể tự khóa tài khoản" : undefined}
              onClick={() => handleAction(onUpdateStatus)}
              className={`${itemClass} ${
                user.active
                  ? "text-red-600 hover:bg-red-50"
                  : "text-emerald-600 hover:bg-emerald-50"
              }`}
            >
              {user.active ? (
                <LockKeyhole size={17} />
              ) : (
                <LockKeyholeOpen size={17} />
              )}

              {user.active ? "Khóa tài khoản" : "Mở khóa tài khoản"}
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
