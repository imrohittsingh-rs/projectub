import { useState } from "react";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CameraIcon,
  CheckTickCircleIcon,
  CheckTickCircleSolidIcon,
  EnvelopeIcon,
  EyeOffIcon,
  EyeOnIcon,
  LockCloseIcon,
  RefreshIcon,
  UserIcon,
} from "../components/icons";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import toast from "../utils/toast.js";

const PasswordInput = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  show,
  onToggle,
  error,
  autoComplete = "current-password",
}) => (
  <div>
    <label
      htmlFor={id}
      className="mb-1.5 block text-sm font-medium tracking-[-0.28px] text-[#171717]"
    >
      {label}
    </label>
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#8f8f8f]">
        <LockCloseIcon aria-hidden="true" className="h-4 w-4" />
      </div>
      <input
        id={id}
        type={show ? "text" : "password"}
        placeholder="••••••••"
        required
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-10 w-full rounded-[6px] border bg-white pl-9 pr-10 text-sm text-[#171717] placeholder:text-[#a1a1a1] transition-all focus:outline-none focus:ring-2 ${
          error
            ? "border-[#ee0000] focus:border-[#ee0000] focus:ring-[#fee2e2]"
            : "border-[#ebebeb] focus:border-[#0070f3] focus:ring-[#d3e5ff]"
        }`}
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#8f8f8f] transition-colors hover:text-[#171717] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-inset"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? (
          <EyeOffIcon aria-hidden="true" className="h-4 w-4" />
        ) : (
          <EyeOnIcon aria-hidden="true" className="h-4 w-4" />
        )}
      </button>
    </div>
    {error && (
      <p id={`${id}-error`} className="mt-1 text-xs text-[#ee0000]">
        {error}
      </p>
    )}
  </div>
);

const Profile = () => {
  const { user, updateAvatar, changePassword, resendVerificationEmail } =
    useAuth();

  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState({});
  const [saving, setSaving] = useState(false);
  const [pwError, setPwError] = useState("");
  const [resending, setResending] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState("");

  const avatarUrl =
    user?.avatar?.url || (typeof user?.avatar === "string" ? user.avatar : "");

  const passwordChecks = {
    length: passwords.newPassword.length >= 8,
    uppercase: /[A-Z]/.test(passwords.newPassword),
    lowercase: /[a-z]/.test(passwords.newPassword),
    number: /[0-9]/.test(passwords.newPassword),
    special: /[^A-Za-z0-9]/.test(passwords.newPassword),
  };
  const isNewPasswordValid = Object.values(passwordChecks).every(Boolean);

  const passwordErrors = {
    oldPassword:
      passwordTouched.oldPassword && !passwords.oldPassword
        ? "Current password is required."
        : "",
    newPassword:
      passwordTouched.newPassword && !passwords.newPassword
        ? "Password is required."
        : passwordTouched.newPassword && !isNewPasswordValid
          ? "Please satisfy all password requirements."
          : "",
    confirmPassword:
      passwordTouched.confirmPassword && !passwords.confirmPassword
        ? "Please confirm your password."
        : passwordTouched.confirmPassword &&
            passwords.newPassword !== passwords.confirmPassword
          ? "Passwords do not match."
          : "",
  };

  const handlePasswordFieldChange = (field, value) => {
    setPasswords((current) => ({ ...current, [field]: value }));
    setPwError("");
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarError("");
    if (!file.type.startsWith("image/")) {
      setAvatarError("Choose an image file.");
      event.target.value = "";
      return;
    }
    if (file.size > 1_000_000) {
      setAvatarError("Image must be 1 MB or smaller.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);
    setAvatarBusy(true);
    try {
      await updateAvatar(formData);
      toast.success("Profile picture updated");
    } catch (err) {
      setAvatarError(
        err?.response?.data?.message || "Unable to update profile picture.",
      );
    } finally {
      setAvatarBusy(false);
      event.target.value = "";
    }
  };

  const getInitials = () => {
    if (!user) return "U";
    if (user.fullName) {
      const parts = user.fullName.trim().split(" ");
      return parts.length > 1
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : user.fullName.slice(0, 2).toUpperCase();
    }
    return (user.username || "U").slice(0, 2).toUpperCase();
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError("");

    setPasswordTouched({
      oldPassword: true,
      newPassword: true,
      confirmPassword: true,
    });
    if (
      !passwords.oldPassword ||
      !isNewPasswordValid ||
      passwords.newPassword !== passwords.confirmPassword
    ) {
      return;
    }

    setSaving(true);
    try {
      await changePassword({
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
      });
      toast.success("Password changed successfully");
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordTouched({});
    } catch (err) {
      setPwError(err?.response?.data?.message || "Failed to change password.");
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const res = await resendVerificationEmail();
      toast.success(res?.message || "Verification email sent.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to resend verification email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-xl">
        <header className="mb-8">
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#171717]">
            Profile
          </h1>
        </header>

        {/* User info card */}
        <div className="mb-6 rounded-2xl border border-[#ebebeb] bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-4">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={`${user?.fullName || user?.username}'s profile`}
                  className="h-14 w-14 shrink-0 rounded-full border border-[#ebebeb] object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#171717] text-xl font-semibold text-white">
                  {getInitials()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-[#171717]">
                  {user?.fullName || user?.username}
                </p>
                <p className="truncate text-sm text-[#8f8f8f]">{user?.email}</p>
                {user?.isEmailVerified === false && (
                  <span className="mt-1 inline-block rounded-full bg-[#fff3e0] px-2 py-0.5 text-[11px] font-medium text-[#ab570a]">
                    Email not verified
                  </span>
                )}
                {user?.isEmailVerified === true && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#d9f7ec] px-2 py-0.5 text-[11px] font-medium text-[#13795b]">
                    <CheckTickCircleIcon className="h-3 w-3" aria-hidden /> Email verified
                  </span>
                )}
              </div>
            </div>

            <div className="sm:shrink-0">
              <label
                htmlFor="profile-picture"
                className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-dashed border-black/50 bg-white px-3 text-sm font-medium text-[#171717] transition-colors hover:bg-[#fafafa] ${avatarBusy ? "pointer-events-none opacity-60" : ""}`}
              >
                {avatarBusy ? (
                  <RefreshIcon className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <CameraIcon className="h-4 w-4" aria-hidden />
                )}
                {avatarBusy
                  ? "Uploading..."
                  : avatarUrl
                    ? "Change picture"
                    : "Upload picture"}
              </label>
              <input
                id="profile-picture"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                disabled={avatarBusy}
                className="sr-only"
              />
              <p className="mt-1.5 pl-4 text-xs text-[#8f8f8f]">
                Image file, up to 1 MB.
              </p>
              {avatarError && (
                <p role="alert" className="mt-2 text-xs text-[#c50000]">
                  {avatarError}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-[#f2f2f2] pt-5">
            <div className="flex items-center gap-3 text-sm">
              <UserIcon className="h-4 w-4 shrink-0 text-[#8f8f8f]" aria-hidden />
              <span className="text-[#4d4d4d]">@{user?.username}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <EnvelopeIcon className="h-4 w-4 shrink-0 text-[#8f8f8f]" aria-hidden />
              <span className="text-[#4d4d4d]">{user?.email}</span>
            </div>
          </div>
        </div>

        {/* Email verification resend */}
        {user?.isEmailVerified === false && (
          <div className="mb-6 rounded-xl border border-[#f0e3bb] bg-[#fffbeb] p-4">
            <p className="text-sm text-[#ab570a]">
              Your email address is not yet verified.
            </p>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resending}
              className="mt-3 inline-flex items-center gap-1.5 h-8 px-3 text-sm font-medium rounded-full bg-[#171717] text-white hover:bg-[#4d4d4d] disabled:opacity-50 transition-colors"
            >
              {resending && <RefreshIcon className="h-3.5 w-3.5 animate-spin" aria-hidden />}
              Resend verification email
            </button>
          </div>
        )}

        {/* Change password */}
        <div className="rounded-[12px] border border-[#ebebeb] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-8">
          <h2 className="mb-5 text-xl font-semibold tracking-[-0.4px] text-[#171717]">
            Change Password
          </h2>
          {pwError && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fff5f5] px-3 py-2 text-xs text-[#c50000]">
              <AlertCircleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {pwError}
            </div>
          )}
          <form
            onSubmit={handlePasswordChange}
            noValidate
            className="space-y-4"
          >
            <PasswordInput
              id="old-password"
              label="Current password"
              value={passwords.oldPassword}
              onChange={(e) =>
                handlePasswordFieldChange("oldPassword", e.target.value)
              }
              onBlur={() =>
                setPasswordTouched((t) => ({ ...t, oldPassword: true }))
              }
              error={passwordErrors.oldPassword}
              show={showOld}
              onToggle={() => setShowOld((v) => !v)}
            />
            <PasswordInput
              id="new-password"
              label="New password"
              value={passwords.newPassword}
              onChange={(e) =>
                handlePasswordFieldChange("newPassword", e.target.value)
              }
              onBlur={() =>
                setPasswordTouched((t) => ({ ...t, newPassword: true }))
              }
              error={passwordErrors.newPassword}
              show={showNew}
              autoComplete="new-password"
              onToggle={() => setShowNew((v) => !v)}
            />
            {passwords.newPassword && (
              <div className="-mt-2.5 rounded-[6px] border border-[#ebebeb] bg-[#fafafa] p-2.5 text-xs text-[#4d4d4d]">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <CheckTickCircleSolidIcon
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 transition-colors ${passwordChecks.length ? "text-emerald-500" : "text-gray-300"}`}
                    />
                    <span>8 characters</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckTickCircleSolidIcon
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 transition-colors ${passwordChecks.uppercase ? "text-emerald-500" : "text-gray-300"}`}
                    />
                    <span>Uppercase letter</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckTickCircleSolidIcon
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 transition-colors ${passwordChecks.lowercase ? "text-emerald-500" : "text-gray-300"}`}
                    />
                    <span>Lowercase letter</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckTickCircleSolidIcon
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 transition-colors ${passwordChecks.number ? "text-emerald-500" : "text-gray-300"}`}
                    />
                    <span>Number</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckTickCircleSolidIcon
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 shrink-0 transition-colors ${passwordChecks.special ? "text-emerald-500" : "text-gray-300"}`}
                    />
                    <span>Special character</span>
                  </div>
                </div>
              </div>
            )}
            <PasswordInput
              id="confirm-password"
              label="Confirm new password"
              value={passwords.confirmPassword}
              onChange={(e) =>
                handlePasswordFieldChange("confirmPassword", e.target.value)
              }
              onBlur={() =>
                setPasswordTouched((t) => ({ ...t, confirmPassword: true }))
              }
              error={passwordErrors.confirmPassword}
              show={showConfirm}
              autoComplete="new-password"
              onToggle={() => setShowConfirm((v) => !v)}
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-[#171717] px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#262626] active:bg-black disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {saving && <RefreshIcon className="h-3.5 w-3.5 animate-spin" aria-hidden />}
              Change Password
              {!saving && (
                <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </form>
        </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
