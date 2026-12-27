import { Link } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "motion/react";
import {
  CheckTickCircleSolidIcon,
  ChevronDownIcon,
  LogOutRightIcon,
  Settings01Icon,
  UserIcon,
} from "./icons";
import { getAvatarUrl, getUserInitials } from "../utils/user";
import { POPOVER_UP_MOTION } from "../utils/motion";

const SidebarProfileMenu = ({
  user,
  isCollapsed,
  isOpen,
  menuRef,
  onToggle,
  onClose,
  onLogoutClick,
}) => {
  const isVerified = Boolean(user?.isEmailVerified);
  const avatarUrl = getAvatarUrl(user);

  return (
    <div
      ref={menuRef}
      className="relative mt-auto shrink-0 border-t border-[#ebebeb] pt-3"
    >
      <AnimatePresence>
        {isOpen && !isCollapsed && (
          <Motion.div
            {...POPOVER_UP_MOTION}
            className="mb-2 md:absolute md:bottom-full md:left-0 md:right-0 md:z-40 md:mb-0 md:pb-2"
          >
            <div
              role="menu"
              aria-orientation="vertical"
              aria-labelledby="sidebar-profile-button"
              className="flex flex-col gap-1 rounded-xl border border-[#ebebeb] bg-white p-1.5 shadow-[0_2px_2px_rgba(0,0,0,0.03),0_8px_16px_-4px_rgba(0,0,0,0.08)]"
            >
              <Link
                to="/profile"
                onClick={onClose}
                className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-[#171717] transition-colors duration-150 hover:bg-[#f2f2f2]"
                role="menuitem"
              >
                <UserIcon className="h-4 w-4 text-[#4d4d4d]" aria-hidden />
                <span>Profile</span>
              </Link>
              <Link
                to="/profile"
                onClick={onClose}
                className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-[#171717] transition-colors duration-150 hover:bg-[#f2f2f2]"
                role="menuitem"
              >
                <Settings01Icon className="h-4 w-4 text-[#4d4d4d]" aria-hidden />
                <span>Settings</span>
              </Link>
              <div className="mt-1 border-t border-[#f2f2f2] pt-1">
                <button
                  type="button"
                  onClick={onLogoutClick}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-md bg-[#fee2e2]/60 px-2.5 py-2 text-left text-sm font-medium text-[#ee0000] transition-colors duration-150 hover:bg-[#fee2e2]"
                  role="menuitem"
                >
                  <LogOutRightIcon className="h-4 w-4" aria-hidden />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

      <button
        id="sidebar-profile-button"
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Open profile menu"
        title={isCollapsed ? user?.fullName || user?.username || "Profile" : undefined}
        className={`group/profile flex h-12 w-full cursor-pointer items-center overflow-hidden rounded-md text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3] ${
          isOpen ? "bg-[#f2f2f2]" : "hover:bg-[#f2f2f2]"
        }`}
      >
        <span className="flex h-12 w-11 shrink-0 items-center justify-center">
          <span className="relative shrink-0">
            <span
              className={`block h-8 w-8 overflow-hidden rounded-full bg-white p-[1.5px] transition-colors duration-150 ${
                isOpen
                  ? "ring-offset-[#f2f2f2]"
                  : "ring-offset-white group-hover/profile:ring-offset-[#f2f2f2]"
              } ${
                isVerified
                  ? "ring-2 ring-[#0d9488] ring-offset-1"
                  : "ring-2 ring-amber-500 ring-offset-1"
              }`}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={user?.fullName || user?.username || "Profile"}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#171717] text-[11px] font-semibold tracking-wide text-white">
                  {getUserInitials(user)}
                </span>
              )}
            </span>
            {isVerified ? (
              <span
                title="Email verified"
                className={`absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full shadow-xs transition-colors duration-150 ${
                  isOpen
                    ? "bg-[#f2f2f2]"
                    : "bg-white group-hover/profile:bg-[#f2f2f2]"
                }`}
              >
                <CheckTickCircleSolidIcon
                  className="h-3.5 w-3.5 text-[#0d9488]"
                  aria-hidden
                />
              </span>
            ) : (
              <span
                title="Email not verified"
                className={`absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-[1.5px] bg-amber-500 shadow-xs transition-colors duration-150 ${
                  isOpen
                    ? "border-[#f2f2f2]"
                    : "border-white group-hover/profile:border-[#f2f2f2]"
                }`}
              >
                <span className="text-[8px] font-bold leading-none text-white">
                  !
                </span>
              </span>
            )}
          </span>
        </span>
        <span
          className={`flex min-w-0 flex-1 items-center gap-2 overflow-hidden pr-2.5 transition-opacity duration-150 motion-reduce:transition-none ${
            isCollapsed
              ? "pointer-events-none opacity-0"
              : "opacity-100 delay-75"
          }`}
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate whitespace-nowrap text-sm font-medium leading-tight text-[#171717]">
              {user?.fullName || user?.username || "Account"}
            </span>
            {user?.email && (
              <span className="block truncate whitespace-nowrap text-xs leading-tight text-[#8f8f8f]">
                {user.email}
              </span>
            )}
          </span>
          <ChevronDownIcon
            className={`h-4 w-4 shrink-0 text-[#8f8f8f] transition-[transform,color] duration-150 group-hover/profile:text-[#171717] motion-reduce:transition-none ${
              isOpen ? "rotate-0" : "rotate-180"
            }`}
            aria-hidden
          />
        </span>
      </button>
    </div>
  );
};

export default SidebarProfileMenu;
