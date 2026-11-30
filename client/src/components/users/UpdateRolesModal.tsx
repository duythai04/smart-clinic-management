import { useRef, useState } from "react";
import {
  ShieldCheck,
  Stethoscope,
  ClipboardList,
  Pill,
  FlaskConical,
  Wallet,
  AlertTriangle,
  AlertCircle,
  LoaderCircle,
  Save,
} from "lucide-react";
import toast from "react-hot-toast";
import Modal from "../common/Modal";
import RoleBadge from "./RoleBadge";
import { userService } from "../../services/userService";
import { getApiError } from "../../services/api";
import { roleLabels } from "../../types/auth";
import { roleOptions } from "../../types/user";
import type { Role } from "../../types/auth";
import type { User } from "../../types/user";

interface Props {
  user: User;
  currentUserId?: number;
  onClose: () => void;
  onSuccess: () => void;
}

const roleConfig = {
  ADMIN: {
    icon: ShieldCheck,
    description: "Quản trị và cấu hình hệ thống",
  },
  DOCTOR: {
    icon: Stethoscope,
    description: "Khám bệnh và quản lý hồ sơ bệnh án",
  },
  RECEPTIONIST: {
    icon: ClipboardList,
    description: "Tiếp đón bệnh nhân và quản lý lịch hẹn",
  },
  PHARMACIST: {
    icon: Pill,
    description: "Quản lý thuốc và cấp phát đơn thuốc",
  },
  LAB_TECHNICIAN: {
    icon: FlaskConical,
    description: "Quản lý yêu cầu và kết quả xét nghiệm",
  },
  CASHIER: {
    icon: Wallet,
    description: "Quản lý hóa đơn và thanh toán",
  },
};

export default function UpdateRolesModal({
  user,
  currentUserId,
  onClose,
  onSuccess,
}: Props) {
  const [selectedRoles, setSelectedRoles] = useState<Role[]>([...user.roles]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  const isSelf = user.id === currentUserId;

  const hasChanged =
    selectedRoles.length !== user.roles.length ||
    selectedRoles.some((role) => !user.roles.includes(role));

  function toggleRole(role: Role) {
    if (submitting || isSelf) return;

    setError("");

    setSelectedRoles((previous) =>
      previous.includes(role)
        ? previous.filter((item) => item !== role)
        : [...previous, role],
    );
  }

  async function handleSubmit() {
    if (pending.current || !hasChanged || isSelf) return;

    if (selectedRoles.length === 0) {
      setError("Tài khoản phải có ít nhất một vai trò");
      return;
    }

    pending.current = true;
    setSubmitting(true);
    setError("");

    try {
      await userService.updateRoles(user.id, {
        roles: selectedRoles,
      });

      toast.success("Cập nhật vai trò thành công");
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
      title="Thay đổi vai trò"
      description="Cập nhật quyền truy cập hệ thống của nhân viên"
      onClose={onClose}
      busy={submitting}
      size="lg"
    >
      <div className="space-y-6 p-6">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <p className="font-semibold text-slate-800">{user.fullName}</p>

          <p className="mt-1 break-all text-sm text-slate-500">{user.email}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            {user.roles.map((role) => (
              <RoleBadge key={role} role={role} />
            ))}
          </div>
        </div>

        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-800">Lựa chọn vai trò</h3>

            <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              Đã chọn {selectedRoles.length} vai trò
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {roleOptions.map((role) => {
              const config = roleConfig[role];
              const Icon = config.icon;
              const checked = selectedRoles.includes(role);

              return (
                <label
                  key={role}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    checked
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  <div
                    className={`rounded-lg p-2 ${
                      checked
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {roleLabels[role]}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {config.description}
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={submitting || isSelf}
                    onChange={() => toggleRole(role)}
                    className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
                  />
                </label>
              );
            })}
          </div>
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={20} className="shrink-0 text-amber-600" />

          <p className="text-sm leading-6 text-amber-700">
            Sau khi thay đổi vai trò, các phiên đăng nhập hiện tại của nhân viên
            sẽ bị thu hồi. Nhân viên cần đăng nhập lại để sử dụng quyền mới.
          </p>
        </div>

        {(error || isSelf) && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-600"
          >
            <AlertCircle size={19} className="shrink-0" />

            <span>
              {isSelf ? "Không thể tự thay đổi vai trò của chính mình." : error}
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
          disabled={
            submitting || !hasChanged || selectedRoles.length === 0 || isSelf
          }
          onClick={handleSubmit}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          {submitting ? "Đang cập nhật..." : "Lưu thay đổi"}
        </button>
      </div>
    </Modal>
  );
}
