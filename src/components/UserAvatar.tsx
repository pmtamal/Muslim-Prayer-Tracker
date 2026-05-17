"use client";

const DEFAULT_AVATAR = "/images/default-avatar.svg";

type UserAvatarProps = {
  image: string | null | undefined;
  name: string | null | undefined;
  email: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE_MAP = {
  sm: "h-8 w-8",
  md: "h-14 w-14",
  lg: "h-20 w-20",
};

export function UserAvatar({
  image,
  name,
  email,
  size = "md",
  className = "",
}: UserAvatarProps) {
  const sizeClass = SIZE_MAP[size];
  const displayImage = image || DEFAULT_AVATAR;
  const alt = name || email || "User avatar";

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 ${sizeClass} ${className}`}
    >
      <img
        src={displayImage}
        alt={alt}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
