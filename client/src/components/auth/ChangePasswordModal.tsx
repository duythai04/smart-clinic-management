import { useRef, useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import axios from "axios";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import Modal from "../common/Modal";
import { useAuth } from "../../hooks/useAuth";
import { getApiError } from "../../services/api";

const schema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Vui lòng nhập mật khẩu hiện tại")
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "Mật khẩu không được vượt quá 72 byte",
      ),

    newPassword: z
      .string()
      .min(12, "Mật khẩu mới phải có ít nhất 12 ký tự")
      .refine(
        (value) => value.trim().length > 0,
        "Mật khẩu không được chỉ chứa khoảng trắng",
      )
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "Mật khẩu không được vượt quá 72 byte",
      ),

    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu mới"),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Mật khẩu xác nhận không khớp",
      });
    }

    if (data.currentPassword === data.newPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: "Mật khẩu mới phải khác mật khẩu hiện tại",
      });
    }
  });

type FormValues = z.infer<typeof schema>;

interface Props {
  onClose: () => void;
}

interface PasswordFieldProps {
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
}

function PasswordField({
  label,
  registration,
  error,
  placeholder,
  autoComplete,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-2">
      <label
        htmlFor={registration.name}
        className="block text-sm font-semibold text-slate-700"
      >
        {label}
        <span className="ml-1 text-red-500">*</span>
      </label>

      <div className="relative">
        <input
          {...registration}
          id={registration.name}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${registration.name}-error` : undefined}
          className={`w-full rounded-xl border px-4 py-3 pr-12
            text-sm outline-none transition
            placeholder:text-slate-400
            ${
              error
                ? "border-red-400 focus:ring-2 focus:ring-red-100"
                : "border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            }`}
        />

        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Ẩn mật khẩu" : "Hiển thị mật khẩu"}
          className="absolute inset-y-0 right-0 flex items-center
            px-4 text-slate-400 hover:text-slate-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && (
        <p id={`${registration.name}-error`} className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ChangePasswordModal({ onClose }: Props) {
  const { changePassword } = useAuth();
  const [serverError, setServerError] = useState("");
  const pending = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    if (pending.current) {
      return;
    }

    pending.current = true;
    setServerError("");

    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      reset();

      toast.success("Đổi mật khẩu thành công. Vui lòng đăng nhập lại.");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setServerError(
          "Mật khẩu hiện tại không chính xác hoặc phiên đăng nhập không còn hợp lệ.",
        );
      } else {
        setServerError(getApiError(error));
      }
    } finally {
      pending.current = false;
    }
  };

  return (
    <Modal
      title="Đổi mật khẩu"
      description="Cập nhật mật khẩu để bảo vệ tài khoản của bạn"
      size="md"
      busy={isSubmitting}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div
          className="flex items-start gap-3 rounded-2xl
          border border-emerald-100 bg-emerald-50 p-4"
        >
          <div
            className="rounded-xl bg-emerald-100 p-2.5
            text-emerald-600"
          >
            <ShieldCheck size={24} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-emerald-800">
              Bảo mật tài khoản
            </h3>

            <p className="mt-1 text-xs leading-5 text-emerald-700">
              Sau khi đổi mật khẩu thành công, tất cả phiên đăng nhập hiện tại
              sẽ bị vô hiệu hóa. Bạn cần đăng nhập lại bằng mật khẩu mới.
            </p>
          </div>
        </div>

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl
              border border-red-200 bg-red-50 p-4
              text-sm text-red-600"
          >
            <AlertCircle size={19} className="shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <fieldset
          disabled={isSubmitting}
          className="space-y-5 disabled:opacity-70"
        >
          <PasswordField
            label="Mật khẩu hiện tại"
            registration={register("currentPassword")}
            error={errors.currentPassword?.message}
            placeholder="Nhập mật khẩu hiện tại"
            autoComplete="current-password"
          />

          <PasswordField
            label="Mật khẩu mới"
            registration={register("newPassword")}
            error={errors.newPassword?.message}
            placeholder="Nhập mật khẩu mới"
            autoComplete="new-password"
          />

          <PasswordField
            label="Xác nhận mật khẩu mới"
            registration={register("confirmPassword")}
            error={errors.confirmPassword?.message}
            placeholder="Nhập lại mật khẩu mới"
            autoComplete="new-password"
          />
        </fieldset>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="mb-2 text-sm font-semibold text-slate-700">
            Yêu cầu mật khẩu
          </p>

          <ul className="space-y-1.5 text-xs text-slate-500">
            <li>• Tối thiểu 12 ký tự.</li>
            <li>• Không vượt quá 72 byte UTF-8.</li>
            <li>• Khác với mật khẩu hiện tại.</li>
            <li>• Nên kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt.</li>
          </ul>
        </div>

        <div
          className="flex justify-end gap-3 border-t
          border-slate-100 pt-5"
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-200
              px-5 py-2.5 text-sm font-semibold text-slate-600
              transition hover:bg-slate-50 disabled:opacity-50"
          >
            Hủy bỏ
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center justify-center gap-2
              rounded-xl bg-emerald-600 px-5 py-2.5
              text-sm font-semibold text-white transition
              hover:bg-emerald-700 disabled:cursor-not-allowed
              disabled:opacity-60"
          >
            {isSubmitting ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <KeyRound size={18} />
            )}

            {isSubmitting ? "Đang xử lý..." : "Đổi mật khẩu"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
