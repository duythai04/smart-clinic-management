import { useRef, useState } from "react";
import {
  LockKeyhole,
  LockKeyholeOpen,
  AlertTriangle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import Modal from "../common/Modal";
import UserStatusBadge from "./UserStatusBadge";
import { userService } from "../../services/userService";
import { getApiError } from "../../services/api";
import type { User } from "../../types/user";

interface Props {
  user: User;
  currentUserId?: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function UserStatusModal({
  user,
  currentUserId,
  onClose,
  onSuccess,
}: Props) {
  const isLocking = user.active;
  const isSelf = user.id === currentUserId;

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  async function handleConfirm() {
    if (pending.current || isSelf) return;

    pending.current = true;
    setSubmitting(true);
    setError("");

    try {
      await userService.updateStatus(user.id, {
        active: !user.active,
      });

      toast.success(
        isLocking
          ? "Khóa tài khoản thành công"
          : "Mở khóa tài khoản thành công",
      );

      onSuccess();
    } catch (error) {
      setError(getApiError(error));
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title={isLocking ? "Khóa tài khoản" : "Mở khóa tài khoản"}
      description="Xác nhận thay đổi trạng thái tài khoản"
      onClose={onClose}
      busy={submitting}
      size="md"
    >
      <div className="space-y-5 p-6">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
            isLocking
              ? "bg-red-100 text-red-600"
              : "bg-emerald-100 text-emerald-600"
          }`}
        >
          {isLocking ? (
            <LockKeyhole size={30} />
          ) : (
            <LockKeyholeOpen size={30} />
          )}
        </div>

        <div className="text-center">
          <h3 className="text-lg font-bold text-slate-900">{user.fullName}</h3>

          <p className="mt-1 break-all text-sm text-slate-500">{user.email}</p>

          <div className="mt-3">
            <UserStatusBadge active={user.active} />
          </div>
        </div>

        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            isLocking
              ? "border-amber-200 bg-amber-50 text-amber-700"
              : "border-emerald-100 bg-emerald-50 text-emerald-700"
          }`}
        >
          <AlertTriangle size={20} className="shrink-0" />

          <div className="space-y-2 text-sm leading-6">
            {isLocking ? (
              <>
                <p className="font-semibold">
                  Bạn có chắc chắn muốn khóa tài khoản này?
                </p>

                <p>
                  Nhân viên sẽ không thể đăng nhập hoặc tiếp tục sử dụng phiên
                  đăng nhập hiện tại.
                </p>

                <p>Dữ liệu và lịch sử hoạt động vẫn được giữ nguyên.</p>
              </>
            ) : (
              <>
                <p className="font-semibold">
                  Bạn có muốn kích hoạt lại tài khoản này?
                </p>

                <p>
                  Nhân viên có thể đăng nhập lại bằng thông tin tài khoản hiện
                  tại.
                </p>
              </>
            )}
          </div>
        </div>

        {(error || isSelf) && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-600"
          >
            <AlertCircle size={19} className="shrink-0" />

            <span>
              {isSelf
                ? "Bạn không thể thay đổi trạng thái tài khoản của chính mình."
                : error}
            </span>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
        >
          Hủy bỏ
        </button>

        <button
          type="button"
          disabled={submitting || isSelf}
          onClick={handleConfirm}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${
            isLocking
              ? "bg-red-600 hover:bg-red-700"
              : "bg-emerald-600 hover:bg-emerald-700"
          }`}
        >
          {submitting ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : isLocking ? (
            <LockKeyhole size={17} />
          ) : (
            <LockKeyholeOpen size={17} />
          )}

          {submitting
            ? "Đang xử lý..."
            : isLocking
              ? "Khóa tài khoản"
              : "Mở khóa tài khoản"}
        </button>
      </div>
    </Modal>
  );
}
