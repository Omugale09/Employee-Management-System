
import React, { useEffect, useState } from "react";
import {
  Users,
  Building2,
  Activity,
  CalendarCheck,
  CalendarDays,
  UserCircle,
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const styles = {
  page: {
    minHeight: "100%",
    width: "100%",
    padding: "28px",
    background: "#F4F6FB",
    boxSizing: "border-box",
  },
  container: {
    maxWidth: "1100px",
    width: "100%",
    margin: "0 auto",
  },
  welcomeCard: {
    borderRadius: "18px",
    padding: "30px",
    background: "linear-gradient(120deg, #1D4ED8, #4338CA)",
    color: "#FFFFFF",
    marginBottom: "24px",
    boxShadow: "0 8px 25px rgba(37,99,235,0.15)",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "18px",
    marginBottom: "24px",
  },
  statCard: {
    background: "#FFFFFF",
    border: "1px solid #E8EDF4",
    borderRadius: "15px",
    padding: "22px",
    boxShadow: "0 4px 15px rgba(15,23,42,0.04)",
  },
  chartCard: {
    background: "#FFFFFF",
    border: "1px solid #E8EDF4",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 15px rgba(15,23,42,0.04)",
  },
};

const quickActions = [
  {
    title: "Attendance",
    description: "View your attendance records",
    icon: CalendarCheck,
    color: "#2563EB",
    background: "#DBEAFE",
    path: "/attendance",
  },
  {
    title: "Leave Management",
    description: "Manage your leave requests",
    icon: CalendarDays,
    color: "#7C3AED",
    background: "#F3E8FF",
    path: "/leave",
  },
  {
    title: "My Profile",
    description: "View your employee information",
    icon: UserCircle,
    color: "#059669",
    background: "#D1FAE5",
    path: "/profile",
  },
];

export default function Dashboard() {
  const { user } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const canViewCompanyData = ["admin", "hr"].includes(user?.role);

  useEffect(() => {
    async function loadDashboard() {
      try {
        if (canViewCompanyData) {
          const [employeeResponse, departmentResponse] =
            await Promise.all([
              api.get("/api/v1/employees/", {
                params: { page: 1, page_size: 100 },
              }),
              api.get("/api/v1/departments/"),
            ]);

          setEmployees(employeeResponse.data.items || []);
          setTotalEmployees(employeeResponse.data.total || 0);
          setDepartments(departmentResponse.data || []);
        }
      } catch (err) {
        const detail = err.response?.data?.detail;

        if (typeof detail === "string") {
          setError(detail);
        } else if (Array.isArray(detail)) {
          setError(
            detail.map((item) => item.msg || "Request failed").join(", ")
          );
        } else {
          setError("Unable to load dashboard data.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [canViewCompanyData]);

  const activeEmployees = employees.filter(
    (employee) => employee.employment_status === "active"
  ).length;

  const chartData = departments.map((department) => ({
    name: department.name,
    employees: employees.filter(
      (employee) => employee.department_id === department.id
    ).length,
  }));

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.statCard}>
            <p style={{ color: "#64748B", textAlign: "center" }}>
              Loading dashboard...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Employee Dashboard
  if (!canViewCompanyData) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>

          <div style={styles.welcomeCard}>
            <div style={{ fontSize: "13px", color: "#DBEAFE" }}>
              EMPLOYEE MANAGEMENT SYSTEM
            </div>

            <h1 style={{
              fontSize: "30px",
              fontWeight: 800,
              margin: "18px 0 8px",
            }}>
              Welcome back!
            </h1>

            <p style={{
              fontSize: "15px",
              color: "#DBEAFE",
              margin: 0,
            }}>
              {user?.email}
            </p>

            <div style={{
              marginTop: "22px",
              fontSize: "13px",
              color: "#DBEAFE",
            }}>
              {today}
            </div>
          </div>

          <div style={{
            background: "#FFFFFF",
            borderRadius: "16px",
            border: "1px solid #E8EDF4",
            padding: "24px",
            marginBottom: "22px",
          }}>
            <h2 style={{
              margin: "0 0 7px",
              fontSize: "19px",
              color: "#172033",
            }}>
              Your Employee Dashboard
            </h2>

            <p style={{
              margin: 0,
              fontSize: "14px",
              color: "#64748B",
            }}>
              Access your attendance, leave requests and personal profile.
            </p>
          </div>

          <h2 style={{
            fontSize: "19px",
            fontWeight: 750,
            color: "#172033",
            marginBottom: "16px",
          }}>
            Quick Access
          </h2>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "17px",
          }}>
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <a
                  key={action.title}
                  href={action.path}
                  style={{
                    display: "block",
                    textDecoration: "none",
                    color: "inherit",
                    background: "#FFFFFF",
                    border: "1px solid #E8EDF4",
                    borderRadius: "15px",
                    padding: "22px",
                    boxShadow: "0 4px 15px rgba(15,23,42,0.04)",
                  }}
                >
                  <div style={{
                    width: "45px",
                    height: "45px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "12px",
                    background: action.background,
                    color: action.color,
                  }}>
                    <Icon size={23} />
                  </div>

                  <h3 style={{
                    margin: "17px 0 6px",
                    fontSize: "16px",
                    fontWeight: 750,
                    color: "#172033",
                  }}>
                    {action.title}
                  </h3>

                  <p style={{
                    margin: 0,
                    fontSize: "13px",
                    color: "#64748B",
                  }}>
                    {action.description}
                  </p>

                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    marginTop: "18px",
                    color: action.color,
                    fontSize: "13px",
                    fontWeight: 700,
                  }}>
                    Open <ArrowRight size={15} />
                  </div>
                </a>
              );
            })}
          </div>

        </div>
      </div>
    );
  }

  // Admin and HR Dashboard
  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <div style={{ marginBottom: "24px" }}>
          <h1 style={{
            margin: 0,
            fontSize: "27px",
            fontWeight: 800,
            color: "#172033",
          }}>
            Dashboard
          </h1>

          <p style={{
            margin: "7px 0 0",
            fontSize: "14px",
            color: "#64748B",
          }}>
            Organization overview · {today}
          </p>
        </div>

        {error && (
          <div style={{
            padding: "14px",
            marginBottom: "18px",
            borderRadius: "10px",
            background: "#FEE2E2",
            color: "#B91C1C",
          }}>
            {error}
          </div>
        )}

        {/* Statistics */}
        <div style={styles.statsGrid}>

          <div style={styles.statCard}>
            <div style={{
              width: "45px",
              height: "45px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "12px",
              background: "#DBEAFE",
              color: "#2563EB",
            }}>
              <Users size={23} />
            </div>

            <p style={{
              margin: "18px 0 5px",
              color: "#64748B",
              fontSize: "13px",
              fontWeight: 600,
            }}>
              Total Employees
            </p>

            <h2 style={{
              margin: 0,
              color: "#172033",
              fontSize: "30px",
              fontWeight: 800,
            }}>
              {totalEmployees}
            </h2>
          </div>

          <div style={styles.statCard}>
            <div style={{
              width: "45px",
              height: "45px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "12px",
              background: "#D1FAE5",
              color: "#059669",
            }}>
              <Activity size={23} />
            </div>

            <p style={{
              margin: "18px 0 5px",
              color: "#64748B",
              fontSize: "13px",
              fontWeight: 600,
            }}>
              Active Employees
            </p>

            <h2 style={{
              margin: 0,
              color: "#172033",
              fontSize: "30px",
              fontWeight: 800,
            }}>
              {activeEmployees}
            </h2>
          </div>

          <div style={styles.statCard}>
            <div style={{
              width: "45px",
              height: "45px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "12px",
              background: "#F3E8FF",
              color: "#9333EA",
            }}>
              <Building2 size={23} />
            </div>

            <p style={{
              margin: "18px 0 5px",
              color: "#64748B",
              fontSize: "13px",
              fontWeight: 600,
            }}>
              Departments
            </p>

            <h2 style={{
              margin: 0,
              color: "#172033",
              fontSize: "30px",
              fontWeight: 800,
            }}>
              {departments.length}
            </h2>
          </div>

        </div>

        {/* Department Chart */}
        <div style={styles.chartCard}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "24px",
          }}>
            <div style={{
              background: "#EFF6FF",
              color: "#2563EB",
              borderRadius: "10px",
              padding: "10px",
            }}>
              <BriefcaseBusiness size={21} />
            </div>

            <div>
              <h2 style={{
                margin: 0,
                fontSize: "18px",
                color: "#172033",
                fontWeight: 750,
              }}>
                Department-wise Employees
              </h2>

              <p style={{
                margin: "4px 0 0",
                fontSize: "12px",
                color: "#94A3B8",
              }}>
                Employee distribution across departments
              </p>
            </div>
          </div>

          {chartData.length === 0 ? (
            <p style={{
              textAlign: "center",
              padding: "50px 10px",
              color: "#64748B",
              fontSize: "14px",
            }}>
              No department data available.
            </p>
          ) : (
            <div style={{ width: "100%", height: "320px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 15, left: 0, bottom: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E9EDF3"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#EFF6FF" }}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 5px 15px rgba(15,23,42,0.08)",
                    }}
                  />
                  <Bar
                    dataKey="employees"
                    name="Employees"
                    fill="#3B82F6"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={55}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
