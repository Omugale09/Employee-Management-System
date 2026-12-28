
import React from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  ClipboardList,
  FileText,
  UserCircle,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "hr", "employee"],
  },
  {
    title: "Employees",
    path: "/employees",
    icon: Users,
    roles: ["admin", "hr"],
  },
  {
    title: "Departments",
    path: "/departments",
    icon: Building2,
    roles: ["admin", "hr"],
  },
  {
    title: "Attendance",
    path: "/attendance",
    icon: CalendarCheck,
    roles: ["admin", "hr", "employee"],
  },
  {
    title: "Leave",
    path: "/leave",
    icon: ClipboardList,
    roles: ["admin", "hr", "employee"],
  },
  {
    title: "Reports",
    path: "/reports",
    icon: FileText,
    roles: ["admin", "hr"],
  },
  {
    title: "Profile",
    path: "/profile",
    icon: UserCircle,
    roles: ["admin", "hr", "employee"],
  },
];

export default function Sidebar({ isOpen = false, onClose = () => {} }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    onClose();
    logout();
  };

  return (
    <aside
      className={`sidebar ${isOpen ? "is-open" : ""}`}
      aria-label="Main navigation"
    >
      <div className="sidebar-brand">
        <div className="brand-icon">E</div>

        <div>
          <h2>EMS Portal</h2>
          <span>Employee Management</span>
        </div>
      </div>

      <div className="sidebar-user">
        <div className="avatar">
          {user?.email?.charAt(0).toUpperCase() || "U"}
        </div>

        <div className="user-details">
          <strong>{user?.email || "User"}</strong>
          <span>{user?.role || "Employee"}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-label">MAIN MENU</p>

        {menuItems
          .filter((item) => item.roles.includes(user?.role))
          .map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
      </nav>

      <button
        type="button"
        className="logout-button"
        onClick={handleLogout}
      >
        <LogOut size={19} />
        <span>Logout</span>
      </button>
    </aside>
  );
}
