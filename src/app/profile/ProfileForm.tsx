"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserAvatar } from "@/components/UserAvatar";

type Props = {
  initial: {
    id: string;
    name: string | null;
    firstName: string | null;
    lastName: string | null;
    email: string;
    image: string | null;
    bio: string | null;
  };
  hasPassword: boolean;
};

export function ProfileForm({ initial, hasPassword }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState(initial.firstName ?? "");
  const [lastName, setLastName] = useState(initial.lastName ?? "");
  const [bio, setBio] = useState(initial.bio ?? "");
  const [image, setImage] = useState(initial.image);
  const [uploading, setUploading] = useState(false);

  // Password change state (only for credentials accounts)
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordPending, setPasswordPending] = useState(false);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await fetch("/api/me/avatar", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Upload failed");
        return;
      }

      const data = await res.json();
      setImage(data.imageUrl);
      router.refresh();
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    startTransition(async () => {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName || null,
          lastName: lastName || null,
          bio: bio || null,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Save failed");
        return;
      }

      setSaved(true);
      router.refresh();
    });
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSaved(false);

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    setPasswordPending(true);
    try {
      const res = await fetch("/api/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setPasswordError(data.error || "Failed to change password.");
        return;
      }

      setPasswordSaved(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
    } catch {
      setPasswordError("Failed to change password.");
    } finally {
      setPasswordPending(false);
    }
  }

  const inputClass =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800";

  return (
    <form onSubmit={submit} className="space-y-6 text-sm">
      {/* Avatar */}
      <div className="flex items-center gap-4">
        <UserAvatar
          image={image}
          name={initial.name}
          email={initial.email}
          size="lg"
        />
        <div>
          <label className="inline-block cursor-pointer rounded-md border border-gray-300 px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:px-3 sm:py-1.5">
            {uploading ? "Uploading..." : "Change avatar"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
              disabled={uploading}
            />
          </label>
          <p className="mt-1 text-xs text-gray-500">JPG, PNG, WebP up to 1MB</p>
        </div>
      </div>

      {/* Name fields */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
            First name
          </span>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className={inputClass}
            placeholder="Your first name"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
            Last name
          </span>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className={inputClass}
            placeholder="Your last name"
          />
        </label>
      </div>

      {/* Bio */}
      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
          Bio
        </span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className={inputClass}
          rows={3}
          placeholder="Tell us a little about yourself"
          maxLength={500}
        />
        <span className="text-right text-xs text-gray-400">
          {bio.length}/500
        </span>
      </label>

      {/* Email (read-only) */}
      <div>
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
          Email
        </span>
        <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
          {initial.email}
        </p>
      </div>

      {/* Change Password — only for credentials accounts */}
      {hasPassword && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
          {!showPasswordForm ? (
            <button
              type="button"
              onClick={() => setShowPasswordForm(true)}
              className="text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              Change password
            </button>
          ) : (
            <form onSubmit={handlePasswordChange} className="space-y-3">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Change password
              </p>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Current password
                </span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputClass}
                  required
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  New password
                </span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass}
                  required
                  minLength={8}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Confirm new password
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  required
                  minLength={8}
                />
              </label>

              {passwordError && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {passwordError}
                </p>
              )}
              {passwordSaved && (
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  Password updated.
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={passwordPending}
                  className="rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 sm:px-3 sm:py-1.5"
                >
                  {passwordPending ? "Updating…" : "Update password"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordForm(false);
                    setPasswordError(null);
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                  }}
                  className="rounded-md border border-gray-300 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 sm:px-3 sm:py-1.5"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
      {saved && (
        <p className="text-sm text-emerald-700 dark:text-emerald-400">
          Profile saved.
        </p>
      )}

      <button
        type="submit"
        disabled={pending || uploading}
        className="rounded-md bg-emerald-600 px-5 py-3 font-medium text-white hover:bg-emerald-700 disabled:opacity-50 sm:px-4 sm:py-2"
      >
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
