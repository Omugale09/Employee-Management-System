
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const styles = {
  page: {
    width: "100%",
    minHeight: "100%",
    padding: "28px",
    background: "#F4F6FB",
    boxSizing: "border-box",
  },
  container: {
    width: "100%",
    maxWidth: "1050px",
    margin: "0 auto",
  },
  mainCard: {
    background: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: "18px",
    boxShadow: "0 8px 30px rgba(15, 23, 42, 0.07)",
    overflow: "hidden",
  },
  header: {
    padding: "24px 28px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    borderBottom: "1px solid #E9EDF3",
  },
  content: {
    padding: "26px 28px",
  },
  timeGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginBottom: "26px",
  },
  timeCard: {
    borderRadius: "14px",
    padding: "23px",
    color: "#FFFFFF",
    minHeight: "125px",
    boxSizing: "border-box",
  },
  actionBox: {
    background: "#F8FAFC",
    border: "1px solid #E5EAF1",
    borderRadius: "14px",
    padding: "20px",
    marginBottom: "26px",
  },
  buttonGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "14px",
  },
  button: {
    width: "100%",
    minHeight: "48px",
    border: "none",
    borderRadius: "10px",
    padding: "12px 18px",
    fontSize: "14px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "background 0.2s ease",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#172033",
    margin: 0,
  },
  tableWrapper: {
    width: "100%",
    overflowX: "auto",
    border: "1px solid #E5EAF1",
    borderRadius: "12px",
  },
  table: {
    width: "100%",
    minWidth: "550px",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: "13px",
  },
  th: {
    background: "#F1F5F9",
    color: "#64748B",
    padding: "15px 16px",
    fontWeight: 700,
    whiteSpace: "nowrap",
    borderBottom: "1px solid #E2E8F0",
  },
  td: {
    padding: "16px",
    color: "#475569",
    borderBottom: "1px solid #EDF0F4",
    whiteSpace: "nowrap",
  },
};

const getToday = () => {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "--:--";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export default function Attendance() {
  const { user } = useAuth();

  const isEmployee = user?.role === "employee";
  const isAdminOrHR = ["admin", "hr"].includes(user?.role);

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAttendance = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const endpoint = isEmployee
        ? "/api/v1/attendance/me"
        : "/api/v1/attendance/";

      const response = await api.get(endpoint);
      setRecords(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  }, [isEmployee]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const todayRecord = records.find(
    (record) => record.attendance_date === getToday()
  );

  const checkedIn = Boolean(todayRecord?.check_in);
  const checkedOut = Boolean(todayRecord?.check_out);

  const status = checkedOut
    ? "Completed"
    : checkedIn
      ? "Checked In"
      : "Not Started";

  const handleAttendance = async (action) => {
    try {
      setActionLoading(true);
      setMessage("");
      setError("");

      await api.post(`/api/v1/attendance/${action}`);

      setMessage(
        action === "check-in"
          ? "Check-in recorded successfully."
          : "Check-out recorded successfully."
      );

      await loadAttendance();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Attendance action failed."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const statusStyle = checkedOut
    ? { background: "#DCFCE7", color: "#15803D" }
    : checkedIn
      ? { background: "#DBEAFE", color: "#1D4ED8" }
      : { background: "#F1F5F9", color: "#64748B" };

  const badgeStyle = (completed) => ({
    display: "inline-block",
    padding: "6px 11px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 700,
    background: completed ? "#DCFCE7" : "#DBEAFE",
    color: completed ? "#15803D" : "#1D4ED8",
  });

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Page Heading */}
        <div style={{ marginBottom: "22px" }}>
          <h1
            style={{
              margin: 0,
              fontSize: "27px",
              fontWeight: 800,
              color: "#172033",
            }}
          >
            Attendance Management
          </h1>

          <p style={{ margin: "7px 0 0", color: "#64748B", fontSize: "14px" }}>
            Manage and monitor employee attendance.
          </p>
        </div>

        {/* Notifications */}
        {message && (
          <div
            role="status"
            style={{
              padding: "13px 16px",
              marginBottom: "14px",
              borderRadius: "10px",
              background: "#DCFCE7",
              color: "#166534",
              fontSize: "13px",
            }}
          >
            ✓ {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            style={{
              padding: "13px 16px",
              marginBottom: "14px",
              borderRadius: "10px",
              background: "#FEE2E2",
              color: "#B91C1C",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        {/* Main Attendance Card */}
        <div style={styles.mainCard}>

          {/* Header */}
          <div style={styles.header}>
            <div>
              <h2
                style={{
                  margin: 0,
                  color: "#172033",
                  fontSize: "21px",
                  fontWeight: 750,
                }}
              >
                Today's Attendance
              </h2>

              <p style={{ margin: "6px 0 0", color: "#94A3B8", fontSize: "13px" }}>
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <span
              style={{
                ...statusStyle,
                padding: "8px 15px",
                borderRadius: "30px",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              ● {status}
            </span>
          </div>

          <div style={styles.content}>

            {/* Check In / Check Out */}
            <div style={styles.timeGrid}>

              <div
                style={{
                  ...styles.timeCard,
                  background: "linear-gradient(135deg, #2563EB, #4338CA)",
                  boxShadow: "0 5px 15px rgba(37,99,235,0.16)",
                }}
              >
                <div style={{ fontSize: "14px", color: "#DBEAFE", fontWeight: 600 }}>
                  ↘ &nbsp; CHECK IN
                </div>

                <div style={{ fontSize: "29px", fontWeight: 800, marginTop: "17px" }}>
                  {formatTime(todayRecord?.check_in)}
                </div>

                <div style={{ fontSize: "12px", color: "#DBEAFE", marginTop: "4px" }}>
                  Arrival time
                </div>
              </div>

              <div
                style={{
                  ...styles.timeCard,
                  background: "linear-gradient(135deg, #7C3AED, #A21CAF)",
                  boxShadow: "0 5px 15px rgba(124,58,237,0.16)",
                }}
              >
                <div style={{ fontSize: "14px", color: "#F3E8FF", fontWeight: 600 }}>
                  ↗ &nbsp; CHECK OUT
                </div>

                <div style={{ fontSize: "29px", fontWeight: 800, marginTop: "17px" }}>
                  {formatTime(todayRecord?.check_out)}
                </div>

                <div style={{ fontSize: "12px", color: "#F3E8FF", marginTop: "4px" }}>
                  Departure time
                </div>
              </div>

            </div>

            {/* Actions */}
            {isEmployee && (
              <div style={styles.actionBox}>
                <h3
                  style={{
                    margin: "0 0 16px",
                    fontSize: "15px",
                    fontWeight: 750,
                    color: "#334155",
                  }}
                >
                  Attendance Actions
                </h3>

                <div style={styles.buttonGrid}>

                  <button
                    type="button"
                    onClick={() => handleAttendance("check-in")}
                    disabled={checkedIn || actionLoading}
                    style={{
                      ...styles.button,
                      background: checkedIn ? "#DCFCE7" : "#2563EB",
                      color: checkedIn ? "#15803D" : "#FFFFFF",
                      cursor: checkedIn || actionLoading ? "not-allowed" : "pointer",
                      border: checkedIn ? "1px solid #BBF7D0" : "1px solid #2563EB",
                    }}
                  >
                    {checkedIn ? "✓  Checked In" : "↘  Check In"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAttendance("check-out")}
                    disabled={!checkedIn || checkedOut || actionLoading}
                    style={{
                      ...styles.button,
                      background: checkedOut
                        ? "#DCFCE7"
                        : !checkedIn
                          ? "#E2E8F0"
                          : "#7C3AED",
                      color: checkedOut
                        ? "#15803D"
                        : !checkedIn
                          ? "#94A3B8"
                          : "#FFFFFF",
                      cursor: !checkedIn || checkedOut || actionLoading
                        ? "not-allowed"
                        : "pointer",
                      border: checkedOut
                        ? "1px solid #BBF7D0"
                        : "1px solid transparent",
                    }}
                  >
                    {checkedOut ? "✓  Checked Out" : "↗  Check Out"}
                  </button>

                </div>

                {actionLoading && (
                  <p style={{ margin: "12px 0 0", fontSize: "12px", color: "#64748B" }}>
                    Processing attendance...
                  </p>
                )}
              </div>
            )}

            {/* History */}
            <div style={{ borderTop: "1px solid #E9EDF3", paddingTop: "23px" }}>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginBottom: "17px",
                }}
              >
                <div>
                  <h3 style={styles.sectionTitle}>
                    {isEmployee ? "My Attendance History" : "Attendance History"}
                  </h3>

                  <p style={{ margin: "5px 0 0", color: "#94A3B8", fontSize: "12px" }}>
                    Your recorded attendance details
                  </p>
                </div>

                <button
                  type="button"
                  onClick={loadAttendance}
                  disabled={loading}
                  style={{
                    background: "#EFF6FF",
                    color: "#1D4ED8",
                    border: "1px solid #BFDBFE",
                    borderRadius: "9px",
                    padding: "10px 16px",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: loading ? "not-allowed" : "pointer",
                  }}
                >
                  ↻ &nbsp; Refresh
                </button>
              </div>

              {loading ? (
                <div style={{ padding: "35px", textAlign: "center", color: "#64748B" }}>
                  Loading attendance...
                </div>
              ) : records.length === 0 ? (
                <div
                  style={{
                    padding: "35px 15px",
                    textAlign: "center",
                    background: "#F8FAFC",
                    border: "1px dashed #CBD5E1",
                    borderRadius: "12px",
                    color: "#64748B",
                    fontSize: "13px",
                  }}
                >
                  No attendance records found.
                </div>
              ) : (
                <div style={styles.tableWrapper}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Date</th>

                        {isAdminOrHR && (
                          <th style={styles.th}>Employee</th>
                        )}

                        <th style={styles.th}>Check In</th>
                        <th style={styles.th}>Check Out</th>
                        <th style={styles.th}>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {records.map((record) => (
                        <tr key={record.id}>
                          <td style={{ ...styles.td, fontWeight: 650, color: "#334155" }}>
                            {formatDate(record.attendance_date)}
                          </td>

                          {isAdminOrHR && (
                            <td style={styles.td}>
                              {record.employee_name}
                            </td>
                          )}

                          <td style={styles.td}>
                            {formatTime(record.check_in)}
                          </td>

                          <td style={styles.td}>
                            {formatTime(record.check_out)}
                          </td>

                          <td style={styles.td}>
                            <span style={badgeStyle(Boolean(record.check_out))}>
                              {record.check_out ? "Completed" : "Present"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Total */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: "17px",
                  padding: "14px 16px",
                  borderRadius: "10px",
                  background: "#F8FAFC",
                }}
              >
                <span style={{ fontSize: "13px", color: "#64748B", fontWeight: 600 }}>
                  Total records
                </span>

                <span
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "8px",
                    padding: "5px 13px",
                    color: "#1E293B",
                    fontWeight: 800,
                    fontSize: "14px",
                  }}
                >
                  {records.length}
                </span>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
