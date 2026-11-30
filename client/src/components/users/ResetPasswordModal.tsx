import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  KeyRound,
  LockKeyhole,
  Eye,
  EyeOff,
  AlertTriangle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import Modal from "../common/Modal";
import { userService } from "../../services/userService";
import { getApiError } from "../../services/api";
import type { User } from "../../types/user";

const schema = z
  .object({
    newPassword: z
      .string()
      .min(12, "Mật khẩu phải có ít nhất 12 ký tự")
      .refine(
        (value) => value.trim().length > 0,
        "Mật khẩu không được để trống",
      )
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "Mật khẩu không được vượt quá 72 byte",
      ),

    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu xác nhận không khớp",
  });

type FormValues = z.infer<typeof schema>;

interface Props {
  user: User;
  currentUserId?: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ResetPasswordModal({
  user,
  currentUserId,
  onClose,
  onSuccess,
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");

  const isSelf = user.id === currentUserId;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: FormValues) {
    if (isSelf) return;

    setServerError("");

    try {
      await userService.resetPassword(user.id, {
        newPassword: values.newPassword,
      });

      reset();

      toast.success("Đặt lại mật khẩu thành công");

      onSuccess();
    } catch (error) {
      setServerError(getApiError(error));
    }
  }

  return (
    <Modal
      title="Đặt lại mật khẩu"
      description="Cấp mật khẩu mới cho tài khoản nhân viên"
      onClose={onClose}
      busy={isSubmitting}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <fieldset disabled={isSubmitting || isSelf} className="space-y-5 p-6">
          <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
              <KeyRound size={24} />
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-slate-800">{user.fullName}</p>

              <p className="mt-1 break-all text-sm text-slate-500">
                {user.email}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="reset-new-password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Mật khẩu mới <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-3.5 top-3.5 text-slate-400"
              />

              <input
                id="reset-new-password"
                {...register("newPassword")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Nhập mật khẩu mới"
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-11 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />

              <button
                type="button"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {errors.newPassword && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reset-confirm-password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Xác nhận mật khẩu <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-3.5 top-3.5 text-slate-400"
              />

              <input
                id="reset-confirm-password"
                {...register("confirmPassword")}
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu mới"
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-11 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />

              <button
                type="button"
                aria-label={showConfirm ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-3.5 text-slate-400"
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <p className="text-xs leading-5 text-slate-500">
            Mật khẩu phải có ít nhất 12 ký tự và không vượt quá 72 byte.
          </p>

          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertTriangle size={20} className="shrink-0 text-amber-600" />

            <div className="space-y-2 text-sm leading-6 text-amber-700">
              <p className="font-semibold">Lưu ý bảo mật</p>

              <p>
                Mật khẩu cũ và các phiên đăng nhập hiện tại sẽ không còn hiệu
                lực.
              </p>

              <p>
                Hãy chuyển mật khẩu mới cho nhân viên qua kênh liên lạc an toàn.
              </p>
            </div>
          </div>

          {(serverError || isSelf) && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-600"
            >
              <AlertCircle size={19} className="shrink-0" />

              <span>
                {isSelf
                  ? "Vui lòng sử dụng chức năng đổi mật khẩu cá nhân."
                  : serverError}
              </span>
            </div>
          )}
        </fieldset>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            Hủy bỏ
          </button>

          <button
            type="submit"
            disabled={isSubmitting || isSelf}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {isSubmitting ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <KeyRound size={17} />
            )}

            {isSubmitting ? "Đang xử lý..." : "Đặt lại mật khẩu"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
