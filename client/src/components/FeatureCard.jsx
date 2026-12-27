import React from "react";
import { motion as Motion } from "motion/react";
import {
  ClockIcon,
  File02Icon,
  FolderIcon,
  GraphTrendLineIcon,
  LightningThunderElectricOnIcon,
  LinkSlantIcon,
  LockCloseIcon,
  SearchIcon,
  CheckTickSquareIcon,
  UserCircleIcon,
} from "./icons";

const FeatureCard = ({ title, description, icon, children }) => {
  const renderIcon = () => {
    switch (icon) {
      case "FaFolderOpen":
        return <FolderIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaListCheck":
        return <CheckTickSquareIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaUsers":
        return <UserCircleIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaNoteSticky":
        return <File02Icon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaLink":
        return <LinkSlantIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaMagnifyingGlass":
        return <SearchIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaBoltLightning":
        return <LightningThunderElectricOnIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaLock":
        return <LockCloseIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaChartLine":
        return <GraphTrendLineIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      case "FaUserClock":
        return <ClockIcon className="h-4 w-4 text-gray-500" aria-hidden />;
      default:
        return null;
    }
  };

  return (
    <Motion.div
      className="flex flex-col group"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Motion.div
        className="bg-gray-50/70 border border-gray-200/60 rounded-2xl p-5 min-h-64 lg:h-64 flex flex-col justify-between shadow-xs relative overflow-hidden transition-all duration-300 select-none"
        whileHover={{ y: -5, boxShadow: "0 12px 30px rgba(23, 23, 23, 0.08)" }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {children}
      </Motion.div>

      <div className="mt-4 px-1">
        <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
          {renderIcon()}
          {title}
        </h3>
        <p className="text-sm text-gray-500 mt-1 leading-relaxed">
          {description}
        </p>
      </div>
    </Motion.div>
  );
};

export default FeatureCard;
