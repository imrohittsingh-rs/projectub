import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckTickCircleSolidIcon,
  ChevronDownIcon,
  FolderIcon,
  GridDashboard02Icon,
  LogOutRightIcon,
  PlusIcon,
  Settings01Icon,
  SidebarMenuIcon,
  UserCircleIcon,
  UserIcon,
} from "./icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getProjects } from "../services/projectService";
import { getAvatarUrl, getUserInitials } from "../utils/user";
import CreateProjectModal from "./CreateProjectModal";
import ConfirmDialog from "./ConfirmDialog";

const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [projectsError, setProjectsError] = useState("");
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches
      : true,
  );
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const profileMenuRef = useRef(null);

  const isVerified = Boolean(user?.isEmailVerified);
  const avatarUrl = getAvatarUrl(user);

  const getInitials = () => getUserInitials(user);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    const handleClickOutside = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const handleChange = (event) => {
      setIsDesktop(event.matches);
      if (!event.matches) {
        setIsHovered(false);
        setIsFocused(false);
      }
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const isCollapsed = isDesktop && !isHovered && !isFocused && !profileMenuOpen;

  const loadProjects = useCallback(async () => {
    try {
      const response = await getProjects();
      setProjects(response?.data ?? []);
    } catch {
      setProjectsError("Unable to load projects");
    }
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;

    getProjects()
      .then((response) => {
        if (active) setProjects(response?.data ?? []);
      })
      .catch(() => {
        if (active) setProjectsError("Unable to load projects");
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleLogoutClick = () => {
    setProfileMenuOpen(false);
    setShowLogoutConfirm(true);
  };

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
      setShowLogoutConfirm(false);
      navigate("/login");
    } catch (err) {
      console.error("Failed to log out:", err);
    } finally {
      setSigningOut(false);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <div className="w-full shrink-0 md:sticky md:top-0 md:z-30 md:h-screen md:w-[69px]">
        <aside
          onMouseEnter={() => isDesktop && setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => isDesktop && setIsFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setIsFocused(false);
          }}
          className={`w-full overflow-hidden border-b border-[#ebebeb] bg-white md:absolute md:inset-y-0 md:left-0 md:border-b-0 md:border-r md:transition-[width,box-shadow] md:duration-200 md:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isCollapsed
              ? "md:w-[69px] md:shadow-none"
              : "md:w-[256px] md:shadow-[0_2px_2px_rgba(0,0,0,0.03),0_8px_16px_-4px_rgba(0,0,0,0.08)]"
          }`}
        >
          <nav
            className="flex h-full flex-col gap-4 px-3 py-4"
            aria-label={`${user?.fullName || user?.username || "User"} dashboard navigation`}
          >
            {/* Brand link */}
            <Link
              to="/dashboard"
              className="flex h-11 w-full shrink-0 items-center overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3]"
              aria-label="Projectub Dashboard"
              title={isCollapsed ? "Projectub" : undefined}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center">
                <img
                  src="/assets/logo.svg"
                  alt=""
                  className="h-7 w-7 object-contain"
                />
              </span>
              <span
                className={`whitespace-nowrap pr-3 font-geist text-sm font-semibold uppercase tracking-wider text-[#171717] transition-opacity duration-150 motion-reduce:transition-none ${
                  isCollapsed
                    ? "pointer-events-none opacity-0"
                    : "opacity-100 delay-75"
                }`}
              >
                Projectub
              </span>
            </Link>

            {/* Workspace section */}
            <section className="shrink-0">
              <div className="space-y-1">
                <SidebarLink
                  to="/dashboard"
                  icon={<GridDashboard02Icon className="h-5 w-5" aria-hidden />}
                  label="Dashboard"
                  active={isActive("/dashboard")}
                  collapsed={isCollapsed}
                />
                <SidebarLink
                  to="/tasks"
                  icon={<SidebarMenuIcon className="h-5 w-5" aria-hidden />}
                  label="All Tasks"
                  active={isActive("/tasks")}
                  collapsed={isCollapsed}
                />
                <SidebarLink
                  to="/team"
                  icon={<UserCircleIcon className="h-5 w-5" aria-hidden />}
                  label="Team"
                  active={isActive("/team")}
                  collapsed={isCollapsed}
                />
              </div>
            </section>

            <div className="shrink-0 border-t border-[#ebebeb]" aria-hidden="true" />

            {/* Projects section */}
            <section className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
              <div className="relative flex h-11 w-full items-center">
                <button
                  type="button"
                  onClick={() => setProjectsOpen((o) => !o)}
                  className="flex h-11 w-full items-center overflow-hidden rounded-md text-xs font-medium uppercase tracking-wide text-[#8f8f8f] transition-colors hover:bg-[#fafafa] hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3]"
                  aria-expanded={projectsOpen}
                  aria-label="Toggle projects"
                  title={isCollapsed ? "Projects" : undefined}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center">
                    <FolderIcon className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <span
                    className={`flex min-w-0 items-center gap-1.5 whitespace-nowrap pr-11 transition-opacity duration-150 motion-reduce:transition-none ${
                      isCollapsed
                        ? "pointer-events-none opacity-0"
                        : "opacity-100 delay-75"
                    }`}
                  >
                    Projects
                    <ChevronDownIcon
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                        projectsOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden
                    />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreate(true)}
                  tabIndex={isCollapsed ? -1 : 0}
                  aria-hidden={isCollapsed}
                  aria-label="New project"
                  className={`absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-md text-[#8f8f8f] transition-[opacity,background-color,color] duration-150 hover:bg-[#f2f2f2] hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3] motion-reduce:transition-none ${
                    isCollapsed
                      ? "pointer-events-none opacity-0"
                      : "opacity-100 delay-75"
                  }`}
                  title="New project"
                >
                  <PlusIcon className="h-4 w-4" aria-hidden />
                </button>
              </div>

              {projectsOpen && (
                <div className="relative mt-1 space-y-0.5">
                  {projects.length > 0 && (
                    <span
                      className="pointer-events-none absolute bottom-5 left-[22px] top-2 w-px -translate-x-1/2 bg-[#ebebeb]"
                      aria-hidden="true"
                    />
                  )}
                  {projectsError && (
                    <p
                      className={`overflow-hidden whitespace-nowrap pl-11 pr-3 text-xs text-[#ee0000] transition-opacity duration-150 motion-reduce:transition-none ${
                        isCollapsed
                          ? "pointer-events-none h-0 py-0 opacity-0"
                          : "py-2 opacity-100 delay-75"
                      }`}
                      aria-hidden={isCollapsed}
                    >
                      {projectsError}
                    </p>
                  )}
                  {!projectsError && projects.length === 0 && (
                    <p
                      className={`overflow-hidden whitespace-nowrap pl-11 pr-3 text-xs text-[#8f8f8f] transition-opacity duration-150 motion-reduce:transition-none ${
                        isCollapsed
                          ? "pointer-events-none h-0 py-0 opacity-0"
                          : "py-2 opacity-100 delay-75"
                      }`}
                      aria-hidden={isCollapsed}
                    >
                      No projects yet
                    </p>
                  )}
                  {projects.map(({ project }) => {
                    const projectPath = `/projects/${project._id}`;
                    const isProjectActive =
                      location.pathname.startsWith(projectPath);
                    return (
                      <Link
                        key={project._id}
                        to={projectPath}
                        title={isCollapsed ? project.name : undefined}
                        className={`relative flex h-11 w-full items-center overflow-hidden rounded-md text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3] ${
                          isProjectActive
                            ? "bg-[#f2f2f2] font-medium text-[#171717]"
                            : "text-[#4d4d4d] hover:bg-[#fafafa] hover:text-[#171717]"
                        }`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center">
                          <span
                            className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white text-[10px] font-semibold ${
                              isProjectActive
                                ? "bg-[#171717] text-white"
                                : "bg-[#f2f2f2] text-[#4d4d4d]"
                            }`}
                          >
                            {project.name.charAt(0).toUpperCase()}
                          </span>
                        </span>
                        <span
                          className={`min-w-0 flex-1 truncate whitespace-nowrap pr-3 transition-opacity duration-150 motion-reduce:transition-none ${
                            isCollapsed
                              ? "pointer-events-none opacity-0"
                              : "opacity-100 delay-75"
                          }`}
                        >
                          {project.name}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            <div
              ref={profileMenuRef}
              className="relative mt-auto shrink-0 border-t border-[#ebebeb] pt-3"
            >
              {profileMenuOpen && !isCollapsed && (
                <div className="mb-2 md:absolute md:bottom-full md:left-0 md:right-0 md:z-40 md:mb-0 md:pb-2">
                  <div
                    role="menu"
                    aria-orientation="vertical"
                    aria-labelledby="sidebar-profile-button"
                    className="flex flex-col gap-1 rounded-xl border border-[#ebebeb] bg-white p-1.5 shadow-[0_2px_2px_rgba(0,0,0,0.03),0_8px_16px_-4px_rgba(0,0,0,0.08)]"
                  >
                    <Link
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-[#171717] transition-colors duration-150 hover:bg-[#f2f2f2]"
                      role="menuitem"
                    >
                      <UserIcon className="h-4 w-4 text-[#4d4d4d]" aria-hidden />
                      <span>Profile</span>
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-[#171717] transition-colors duration-150 hover:bg-[#f2f2f2]"
                      role="menuitem"
                    >
                      <Settings01Icon
                        className="h-4 w-4 text-[#4d4d4d]"
                        aria-hidden
                      />
                      <span>Settings</span>
                    </Link>
                    <div className="mt-1 border-t border-[#f2f2f2] pt-1">
                      <button
                        type="button"
                        onClick={handleLogoutClick}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-md bg-[#fee2e2]/60 px-2.5 py-2 text-left text-sm font-medium text-[#ee0000] transition-colors duration-150 hover:bg-[#fee2e2]"
                        role="menuitem"
                      >
                        <LogOutRightIcon className="h-4 w-4" aria-hidden />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <button
                id="sidebar-profile-button"
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                aria-label="Open profile menu"
                title={isCollapsed ? user?.fullName || user?.username || "Profile" : undefined}
                className={`group/profile flex h-12 w-full cursor-pointer items-center overflow-hidden rounded-md text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3] ${
                  profileMenuOpen ? "bg-[#f2f2f2]" : "hover:bg-[#f2f2f2]"
                }`}
              >
                <span className="flex h-12 w-11 shrink-0 items-center justify-center">
                  <span className="relative shrink-0">
                    <span
                      className={`block h-8 w-8 overflow-hidden rounded-full bg-white p-[1.5px] transition-colors duration-150 ${
                        profileMenuOpen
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
                          {getInitials()}
                        </span>
                      )}
                    </span>
                    {isVerified ? (
                      <span
                        title="Email verified"
                        className={`absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full shadow-xs transition-colors duration-150 ${
                          profileMenuOpen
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
                          profileMenuOpen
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
                      profileMenuOpen ? "rotate-0" : "rotate-180"
                    }`}
                    aria-hidden
                  />
                </span>
              </button>
            </div>
          </nav>
        </aside>
      </div>

      <CreateProjectModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={loadProjects}
      />

      <ConfirmDialog
        isOpen={showLogoutConfirm}
        title="Sign out"
        message="Are you sure you want to sign out of your account?"
        confirmLabel="Sign Out"
        loadingLabel="Signing out..."
        loading={signingOut}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </>
  );
};

const SidebarLink = ({ to, icon, label, active, collapsed }) => (
  <Link
    to={to}
    aria-current={active ? "page" : undefined}
    className={`flex h-11 w-full items-center overflow-hidden rounded-md text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3] ${
      active
        ? "bg-[#f2f2f2] font-medium text-[#171717]"
        : "text-[#4d4d4d] hover:bg-[#fafafa] hover:text-[#171717]"
    }`}
    title={collapsed ? label : undefined}
  >
    {icon && (
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center transition-colors ${
          active ? "text-[#171717]" : "text-[#8f8f8f]"
        }`}
      >
        {icon}
      </span>
    )}
    <span
      className={`min-w-0 flex-1 truncate whitespace-nowrap pr-3 transition-opacity duration-150 motion-reduce:transition-none ${
        collapsed ? "pointer-events-none opacity-0" : "opacity-100 delay-75"
      }`}
    >
      {label}
    </span>
  </Link>
);

export default Sidebar;
