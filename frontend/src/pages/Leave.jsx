
import React, { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Send,
  RefreshCw,
  Ban,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const styles = {
  page: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "24px",
    color: "#1e293b",
  },
  heading: {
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
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  card: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 8px rgba(15,23,42,0.04)",
    marginBottom: "22px",
  },
  statLabel: {
    color: "#64748b",
    fontSize: "14px",
    margin: "10px 0 5px",
  },
  statValue: {
    fontSize: "26px",
    fontWeight: 700,
    margin: 0,
  },
  sectionTitle: {
    fontSize: "19px",
    fontWeight: 700,
    margin: "0 0 18px",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },
  label: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#334155",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    background: "#fff",
    color: "#1e293b",
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "11px 17px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "14px",
  },
  secondaryButton: {
    padding: "8px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    background: "#fff",
    color: "#334155",
    cursor: "pointer",
    fontWeight: 600,
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "750px",
  },
  th: {
    padding: "13px 12px",
    textAlign: "left",
    fontSize: "12px",
    color: "#64748b",
    background: "#f8fafc",
    borderBottom: "1px solid #e2e8f0",
    textTransform: "uppercase",
  },
  td: {
    padding: "14px 12px",
    fontSize: "14px",
    borderBottom: "1px solid #f1f5f9",
    verticalAlign: "middle",
  },
  message: {
    padding: "12px 15px",
    borderRadius: "8px",
    marginBottom: "18px",
    fontSize: "14px",
  },
};

function StatusBadge({ status }) {
  const colors = {
    pending: { bg: "#fef3c7", color: "#92400e" },
    approved: { bg: "#dcfce7", color: "#166534" },
    rejected: { bg: "#fee2e2", color: "#991b1b" },
    cancelled: { bg: "#e2e8f0", color: "#475569" },
  };

  const color = colors[status] || colors.pending;

  return (
    <span
      style={{
        display: "inline-block",
        padding: "5px 10px",
        borderRadius: "20px",
        background: color.bg,
        color: color.color,
        fontSize: "12px",
        fontWeight: 700,
        textTransform: "capitalize",
      }}
    >
      {status}
    </span>
  );
}

export default function Leave() {
  const { user } = useAuth();

  const isEmployee = user?.role === "employee";
  const canReview = ["admin", "hr"].includes(user?.role);

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [remarks, setRemarks] = useState({});
  const [filter, setFilter] = useState("all");

  const [form, setForm] = useState({
    leave_type: "Casual Leave",
    start_date: "",
    end_date: "",
    reason: "",
  });

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const endpoint = isEmployee
        ? "/api/v1/leaves/me"
        : "/api/v1/leaves/";

      const response = await api.get(endpoint);
      setLeaves(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load leave requests."
      );
    } finally {
      setLoading(false);
    }
  }, [isEmployee]);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");
  };

  const handleFormChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const applyLeave = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.end_date < form.start_date) {
      setError("End date cannot be before start date.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/api/v1/leaves/", form);

      setForm({
        leave_type: "Casual Leave",
        start_date: "",
        end_date: "",
        reason: "",
      });

      showSuccess("Leave application submitted successfully.");
      await loadLeaves();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to submit leave application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cancelLeave = async (leaveId) => {
    if (!window.confirm("Are you sure you want to cancel this leave?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.patch(`/api/v1/leaves/${leaveId}/cancel`);
      showSuccess("Leave request cancelled successfully.");
      await loadLeaves();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to cancel leave request."
      );
    }
  };

  const reviewLeave = async (leaveId, status) => {
    setError("");
    setSuccess("");

    try {
      await api.patch(`/api/v1/leaves/${leaveId}/review`, {
        status,
        admin_remarks: remarks[leaveId] || null,
      });

      showSuccess(`Leave request ${status} successfully.`);
      await loadLeaves();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to review leave request."
      );
    }
  };

  const filteredLeaves = leaves.filter((leave) => {
    return filter === "all" || leave.status === filter;
  });

  const counts = {
    total: leaves.length,
    pending: leaves.filter((item) => item.status === "pending").length,
    approved: leaves.filter((item) => item.status === "approved").length,
    rejected: leaves.filter((item) => item.status === "rejected").length,
  };

  return (
    <div style={styles.page}>
      <div style={styles.heading}>
        <h1 style={styles.title}>Leave Management</h1>
        <p style={styles.subtitle}>
          {isEmployee
            ? "Apply for leave and track your applications."
            : "Manage employee leave applications and approvals."}
        </p>
      </div>

      {error && (
        <div style={{
          ...styles.message,
          background: "#fee2e2",
          color: "#991b1b",
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          ...styles.message,
          background: "#dcfce7",
          color: "#166534",
        }}>
          {success}
        </div>
      )}

      <div style={styles.grid}>
        {[
          { label: "Total Requests", value: counts.total, icon: FileText },
          { label: "Pending", value: counts.pending, icon: Clock },
          { label: "Approved", value: counts.approved, icon: CheckCircle },
          { label: "Rejected", value: counts.rejected, icon: XCircle },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} style={styles.card}>
              <Icon size={23} color="#2563eb" />
              <p style={styles.statLabel}>{item.label}</p>
              <h2 style={styles.statValue}>{item.value}</h2>
            </div>
          );
        })}
      </div>

      {isEmployee && (
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>Apply for Leave</h2>

          <form onSubmit={applyLeave}>
            <div style={styles.formGrid}>
              <div style={styles.field}>
                <label style={styles.label}>Leave Type</label>
                <select
                  name="leave_type"
                  value={form.leave_type}
                  onChange={handleFormChange}
                  style={styles.input}
                  required
                >
                  <option>Casual Leave</option>
                  <option>Sick Leave</option>
                  <option>Earned Leave</option>
                  <option>Unpaid Leave</option>
                  <option>Other</option>
                </select>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Start Date</label>
                <input
                  type="date"
                  name="start_date"
                  value={form.start_date}
                  min={new Date().toLocaleDateString("en-CA")}
                  onChange={handleFormChange}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>End Date</label>
                <input
                  type="date"
                  name="end_date"
                  value={form.end_date}
                  min={form.start_date || new Date().toLocaleDateString("en-CA")}
                  onChange={handleFormChange}
                  style={styles.input}
                  required
                />
              </div>

              <div style={{ ...styles.field, gridColumn: "1 / -1" }}>
                <label style={styles.label}>Reason for Leave</label>
                <textarea
                  name="reason"
                  value={form.reason}
                  onChange={handleFormChange}
                  placeholder="Explain why you need leave..."
                  minLength={5}
                  maxLength={2000}
                  rows={3}
                  style={{
                    ...styles.input,
                    resize: "vertical",
                  }}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                ...styles.button,
                marginTop: "18px",
                opacity: submitting ? 0.6 : 1,
              }}
            >
              <Send size={16} />
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        </div>
      )}

      <div style={styles.card}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "18px",
        }}>
          <h2 style={{ ...styles.sectionTitle, margin: 0 }}>
            {isEmployee ? "My Leave History" : "Employee Leave Requests"}
          </h2>

          <div style={{ display: "flex", gap: "10px" }}>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              style={{ ...styles.input, width: "auto" }}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <button
              type="button"
              onClick={loadLeaves}
              style={styles.secondaryButton}
              title="Refresh"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading leave records...</p>
        ) : filteredLeaves.length === 0 ? (
          <div style={{ textAlign: "center", padding: "35px 10px" }}>
            <CalendarDays size={35} color="#94a3b8" />
            <p style={{ color: "#64748b" }}>No leave records found.</p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {canReview && <th style={styles.th}>Employee</th>}
                  <th style={styles.th}>Leave Type</th>
                  <th style={styles.th}>Dates</th>
                  <th style={styles.th}>Reason</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Remarks</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredLeaves.map((leave) => (
                  <tr key={leave.id}>
                    {canReview && (
                      <td style={styles.td}>
                        <strong>{leave.employee_name}</strong>
                        <br />
                        <small style={{ color: "#64748b" }}>
                          {leave.employee_email}
                        </small>
                      </td>
                    )}

                    <td style={styles.td}>{leave.leave_type}</td>

                    <td style={styles.td}>
                      {leave.start_date}
                      <br />
                      <span style={{ color: "#64748b" }}>
                        to {leave.end_date}
                      </span>
                    </td>

                    <td style={{
                      ...styles.td,
                      maxWidth: "180px",
                      whiteSpace: "normal",
                    }}>
                      {leave.reason}
                    </td>

                    <td style={styles.td}>
                      <StatusBadge status={leave.status} />
                    </td>

                    <td style={styles.td}>
                      {leave.admin_remarks || "—"}
                    </td>

                    <td style={styles.td}>
                      {isEmployee && leave.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => cancelLeave(leave.id)}
                          style={{
                            ...styles.secondaryButton,
                            color: "#dc2626",
                            borderColor: "#fecaca",
                          }}
                        >
                          <Ban size={14} />
                          Cancel
                        </button>
                      )}

                      {canReview && leave.status === "pending" && (
                        <div style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "7px",
                          minWidth: "145px",
                        }}>
                          <input
                            type="text"
                            placeholder="Remarks (optional)"
                            value={remarks[leave.id] || ""}
                            onChange={(event) =>
                              setRemarks({
                                ...remarks,
                                [leave.id]: event.target.value,
                              })
                            }
                            style={styles.input}
                          />

                          <button
                            type="button"
                            onClick={() => reviewLeave(leave.id, "approved")}
                            style={{
                              ...styles.button,
                              background: "#16a34a",
                              padding: "8px",
                            }}
                          >
                            <CheckCircle size={14} />
                            Approve
                          </button>

                          <button
                            type="button"
                            onClick={() => reviewLeave(leave.id, "rejected")}
                            style={{
                              ...styles.button,
                              background: "#dc2626",
                              padding: "8px",
                            }}
                          >
                            <XCircle size={14} />
                            Reject
                          </button>
                        </div>
                      )}

                      {!(
                        (isEmployee && leave.status === "pending") ||
                        (canReview && leave.status === "pending")
                      ) && (
                        <span style={{ color: "#94a3b8" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
