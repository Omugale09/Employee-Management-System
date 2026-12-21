
import React, { useCallback, useEffect, useState } from "react";
import {
  Users,
  Building2,
  CalendarCheck,
  Clock,
  RefreshCw,
  Download,
  FileSpreadsheet,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import api from "../services/api";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626"];

const styles = {
  page: {
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "24px",
    color: "#1e293b",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "24px",
  },
  title: {
    fontSize: "28px",
    fontWeight: 700,
    margin: 0,
  },
  subtitle: {
    color: "#64748b",
    marginTop: "7px",
  },
  card: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 8px rgba(15,23,42,0.04)",
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "16px",
    marginBottom: "22px",
  },
  statLabel: {
    color: "#64748b",
    fontSize: "14px",
    margin: "10px 0 5px",
  },
  statValue: {
    fontSize: "28px",
    fontWeight: 700,
    margin: 0,
  },
  charts: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
    marginBottom: "22px",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: 700,
    margin: "0 0 20px",
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px 15px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer",
  },
  input: {
    padding: "10px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    background: "#fff",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "650px",
  },
  th: {
    padding: "13px",
    textAlign: "left",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "12px",
    borderBottom: "1px solid #e2e8f0",
  },
  td: {
    padding: "13px",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "14px",
  },
};

function downloadCSV(filename, rows) {
  if (!rows.length) {
    alert("No records available to export.");
    return;
  }

  const headers = Object.keys(rows[0]);

  const escapeCSV = (value) => {
    const text = value == null ? "" : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCSV(row[header])).join(",")
    ),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div style={styles.card}>
      <Icon size={25} color={color} />
      <p style={styles.statLabel}>{label}</p>
      <h2 style={styles.statValue}>{value ?? 0}</h2>
    </div>
  );
}

export default function Reports() {
  const [overview, setOverview] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {};

      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;

      const [overviewResponse, attendanceResponse, leaveResponse] =
        await Promise.all([
          api.get("/api/v1/reports/overview", { params }),
          api.get("/api/v1/reports/attendance", { params }),
          api.get("/api/v1/reports/leaves", { params }),
        ]);

      setOverview(overviewResponse.data);
      setAttendance(attendanceResponse.data || []);
      setLeaves(leaveResponse.data || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load reports. Check your login and Reports API."
      );
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const departmentData =
    overview?.departments?.distribution || [];

  const leaveData = [
    {
      name: "Pending",
      value: overview?.leaves?.pending || 0,
    },
    {
      name: "Approved",
      value: overview?.leaves?.approved || 0,
    },
    {
      name: "Rejected",
      value: overview?.leaves?.rejected || 0,
    },
    {
      name: "Cancelled",
      value: overview?.leaves?.cancelled || 0,
    },
  ];

  const exportAttendance = () => {
    downloadCSV(
      "attendance-report.csv",
      attendance.map((item) => ({
        Employee: item.employee_name,
        Email: item.employee_email,
        Date: item.attendance_date,
        CheckIn: item.check_in,
        CheckOut: item.check_out || "",
        Status: item.status,
      }))
    );
  };

  const exportLeaves = () => {
    downloadCSV(
      "leave-report.csv",
      leaves.map((item) => ({
        Employee: item.employee_name,
        Email: item.employee_email,
        LeaveType: item.leave_type,
        StartDate: item.start_date,
        EndDate: item.end_date,
        Reason: item.reason,
        Status: item.status,
        Remarks: item.admin_remarks || "",
      }))
    );
  };

  const exportDepartments = () => {
    downloadCSV(
      "department-report.csv",
      departmentData.map((item) => ({
        Department: item.department_name,
        Employees: item.employee_count,
      }))
    );
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Reports & Analytics</h1>
          <p style={styles.subtitle}>
            Organization performance and workforce overview
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
          style={styles.button}
        >
          <RefreshCw size={16} />
          Refresh Reports
        </button>
      </div>

      <div style={{
        ...styles.card,
        marginBottom: "22px",
        display: "flex",
        alignItems: "end",
        flexWrap: "wrap",
        gap: "15px",
      }}>
        <div>
          <label style={{ display: "block", marginBottom: "7px", fontSize: "13px" }}>
            From Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={styles.input}
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "7px", fontSize: "13px" }}>
            To Date
          </label>
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
            style={styles.input}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setStartDate("");
            setEndDate("");
          }}
          style={{
            ...styles.button,
            background: "#475569",
          }}
        >
          Clear Filters
        </button>
      </div>

      {error && (
        <div style={{
          padding: "13px",
          marginBottom: "20px",
          background: "#fee2e2",
          color: "#991b1b",
          borderRadius: "8px",
        }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={styles.card}>
          Loading reports...
        </div>
      ) : overview ? (
        <>
          <div style={styles.stats}>
            <StatCard
              icon={Users}
              label="Total Employees"
              value={overview.employees?.total}
              color="#2563eb"
            />
            <StatCard
              icon={Users}
              label="Active Employees"
              value={overview.employees?.active}
              color="#16a34a"
            />
            <StatCard
              icon={Building2}
              label="Departments"
              value={overview.departments?.total}
              color="#9333ea"
            />
            <StatCard
              icon={CalendarCheck}
              label="Attendance Records"
              value={overview.attendance?.total_records}
              color="#d97706"
            />
            <StatCard
              icon={Clock}
              label="Pending Leaves"
              value={overview.leaves?.pending}
              color="#ea580c"
            />
          </div>

          <div style={styles.charts}>
            <div style={styles.card}>
              <h2 style={styles.sectionTitle}>
                Department-wise Employees
              </h2>

              {departmentData.length ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="department_name"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="employee_count"
                      fill="#2563eb"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>No department data available.</p>
              )}

              <button
                type="button"
                onClick={exportDepartments}
                style={{ ...styles.button, marginTop: "12px" }}
              >
                <Download size={15} />
                Export Departments
              </button>
            </div>

            <div style={styles.card}>
              <h2 style={styles.sectionTitle}>
                Leave Status Distribution
              </h2>

              {leaveData.some((item) => item.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={leaveData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label
                    >
                      {leaveData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p>No leave data available.</p>
              )}
            </div>
          </div>

          <div style={{
            ...styles.card,
            marginBottom: "22px",
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "18px",
            }}>
              <h2 style={{ ...styles.sectionTitle, margin: 0 }}>
                Attendance Report
              </h2>

              <button
                type="button"
                onClick={exportAttendance}
                style={styles.button}
              >
                <FileSpreadsheet size={16} />
                Export CSV
              </button>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Employee</th>
                    <th style={styles.th}>Date</th>
                    <th style={styles.th}>Check In</th>
                    <th style={styles.th}>Check Out</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.length ? attendance.map((item) => (
                    <tr key={item.id}>
                      <td style={styles.td}>
                        {item.employee_name}
                        <br />
                        <small>{item.employee_email}</small>
                      </td>
                      <td style={styles.td}>{item.attendance_date}</td>
                      <td style={styles.td}>
                        {item.check_in
                          ? new Date(item.check_in).toLocaleTimeString()
                          : "—"}
                      </td>
                      <td style={styles.td}>
                        {item.check_out
                          ? new Date(item.check_out).toLocaleTimeString()
                          : "—"}
                      </td>
                      <td style={styles.td}>{item.status}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" style={styles.td}>
                        No attendance records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={styles.card}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "18px",
            }}>
              <h2 style={{ ...styles.sectionTitle, margin: 0 }}>
                Leave Report
              </h2>

              <button
                type="button"
                onClick={exportLeaves}
                style={styles.button}
              >
                <FileSpreadsheet size={16} />
                Export CSV
              </button>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Employee</th>
                    <th style={styles.th}>Leave Type</th>
                    <th style={styles.th}>Start Date</th>
                    <th style={styles.th}>End Date</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.length ? leaves.map((item) => (
                    <tr key={item.id}>
                      <td style={styles.td}>
                        {item.employee_name}
                        <br />
                        <small>{item.employee_email}</small>
                      </td>
                      <td style={styles.td}>{item.leave_type}</td>
                      <td style={styles.td}>{item.start_date}</td>
                      <td style={styles.td}>{item.end_date}</td>
                      <td style={styles.td}>
                        {item.status}
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" style={styles.td}>
                        No leave records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div style={styles.card}>
          No report data available.
        </div>
      )}
    </div>
  );
}
