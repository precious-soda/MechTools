import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LineChartIcon, BellRingIcon, BellIcon, ClockIcon, SettingsIcon, SlidersIcon, SearchIcon } from "lucide-react";
import { Gauge } from "lucide-react";

const navigationItems = [
  { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: <Gauge className="w-5 h-5" /> },
  { id: "trends", label: "Trends", path: "/trends", icon: <LineChartIcon className="w-5 h-5" /> },
  { id: "active-alert", label: "Active Alert", path: "/active-alert", icon: <BellRingIcon className="w-5 h-5" /> },
  {
    id: "historical-alert",
    label: "Historical Alert",
    path: "/historical-alert",
    icon: (
      <div className="relative w-5 h-5">
        <BellIcon className="absolute w-4 h-5 top-0 left-0" />
        <ClockIcon className="absolute w-2.5 h-2.5 top-0 left-2.5" />
      </div>
    ),
  },
  { id: "configurations", label: "Configurations", path: "/configurations", icon: <SettingsIcon className="w-5 h-5" /> },
  { id: "parameters", label: "Parameters", path: "/parameters", icon: <SlidersIcon className="w-5 h-5" /> },
  { id: "analysis", label: "Analysis", path: "/analysis", icon: <SearchIcon className="w-5 h-5" /> },
];

export const NavigationSection: React.FC<{ isOpen: boolean; toggleOpen: () => void }> = ({ isOpen, toggleOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav
      className={`fixed inset-y-0 left-0 z-50 w-32 bg-[#313541] transform transition-transform duration-300 md:relative md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
    >
      <button className="md:hidden p-2 text-white" onClick={toggleOpen}>
        ✕
      </button>
      <ul className="flex flex-col h-full">
        {navigationItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <li
              key={item.id}
              className={`h-14 border-t border-white cursor-pointer ${isActive ? "bg-[#92d050]" : ""} ${index === navigationItems.length - 1 ? "border-b" : ""}`}
              onClick={() => navigate(item.path)}
            >
              <div className="flex flex-col items-center justify-center h-full">
                <div className={`mb-0.5 ${isActive ? "text-black" : "text-white"}`}>{item.icon}</div>
                <span
                  className={`text-xs font-medium tracking-tight font-['Nunito_Sans'] ${isActive ? "text-[#202224]" : "text-white"}`}
                >
                  {item.label}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};