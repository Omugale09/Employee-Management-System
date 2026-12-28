
import { useEffect, useState } from "react";
import {
  Search, Plus, Trash2, RefreshCw, Eye, Pencil, X,
  Users, UserRound, BriefcaseBusiness, GraduationCap,
  HeartHandshake, Save, Filter
} from "lucide-react";
import api from "../services/api";

const emptyForm = {
  employee_code: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "",
  address: "",
  job_title: "",
  employment_status: "active",
  employment_type: "",
  hire_date: "",
  work_location: "",
  reporting_manager: "",
  department_id: "",
  emergency_contact_name: "",
  emergency_contact_relationship: "",
  emergency_contact_phone: "",
  emergency_contact_address: "",
  highest_qualification: "",
  institution: "",
  previous_company: "",
  years_experience: "",
  skills: "",
};

const inputStyle = {
  width: "100%",
  padding: "11px 12px",
  border: "1px solid var(--border-color, #ddd)",
  borderRadius: "8px",
  fontSize: "14px",
  boxSizing: "border-box",
  background: "var(--card-bg, white)",
  color: "var(--text-color, #222)",
};

const labelStyle = {
  display: "block",
  marginBottom: "6px",
  fontSize: "13px",
  fontWeight: 600,
};

const sectionStyle = {
  border: "1px solid var(--border-color, #e5e7eb)",
  borderRadius: "12px",
  padding: "18px",
  marginBottom: "18px",
};

function Field({ label, name, form, onChange, type = "text", required = false, placeholder = "" }) {
  return (
    <div>
      <label style={labelStyle}>{label}{required ? " *" : ""}</label>
      <input
        style={inputStyle}
        name={name}
        type={type}
        value={form[name] ?? ""}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
      />
    </div>
  );
}

function SelectField({ label, name, form, onChange, options }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <select
        style={inputStyle}
        name={name}
        value={form[name] ?? ""}
        onChange={onChange}
      >
        <option value="">Select {label}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextAreaField({ label, name, form, onChange, rows = 3 }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <textarea
        style={{ ...inputStyle, resize: "vertical" }}
        name={name}
        value={form[name] ?? ""}
        onChange={onChange}
        rows={rows}
      />
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <section style={sectionStyle}>
      <h3 style={{
        display: "flex",
        alignItems: "center",
        gap: "9px",
        marginTop: 0,
        marginBottom: "18px",
        fontSize: "16px",
      }}>
        <Icon size={19} />
        {title}
      </h3>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
        gap: "16px",
      }}>
        {children}
      </div>
    </section>
  );
}

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  async function loadEmployees(pageNumber = page) {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/api/v1/employees/", {
        params: {
          q: search.trim() || undefined,
          department_id: departmentFilter || undefined,
          employment_status: statusFilter || undefined,
          employment_type: typeFilter || undefined,
          page: pageNumber,
          page_size: pageSize,
        },
      });

      setEmployees(response.data.items || []);
      setTotal(response.data.total || 0);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load employees.");
    } finally {
      setLoading(false);
    }
  }

  async function loadDepartments() {
    try {
      const response = await api.get("/api/v1/departments/");
      setDepartments(response.data || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load departments.");
    }
  }

  useEffect(() => {
    loadDepartments();
    loadEmployees(1);
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function openCreateForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(employee) {
    setForm({
      ...emptyForm,
      ...employee,
      department_id: employee.department_id ?? "",
      date_of_birth: employee.date_of_birth || "",
      hire_date: employee.hire_date || "",
      years_experience: employee.years_experience ?? "",
      skills: Array.isArray(employee.skills)
        ? employee.skills.join(", ")
        : "",
    });
    setEditingId(employee.id);
    setSelectedEmployee(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function preparePayload() {
    const payload = { ...form };

    payload.department_id = payload.department_id
      ? Number(payload.department_id)
      : null;

    payload.years_experience =
      payload.years_experience === ""
        ? null
        : Number(payload.years_experience);

    payload.skills = payload.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    [
      "employee_code",
      "phone",
      "date_of_birth",
      "gender",
      "address",
      "job_title",
      "employment_type",
      "hire_date",
      "work_location",
      "reporting_manager",
      "emergency_contact_name",
      "emergency_contact_relationship",
      "emergency_contact_phone",
      "emergency_contact_address",
      "highest_qualification",
      "institution",
      "previous_company",
    ].forEach((key) => {
      if (payload[key] === "") payload[key] = null;
    });

    if (editingId && !payload.employee_code) {
      payload.employee_code = null;
    }

    return payload;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = preparePayload();

      if (editingId) {
        await api.put(`/api/v1/employees/${editingId}`, payload);
        setSuccess("Employee updated successfully.");
      } else {
        await api.post("/api/v1/employees/", payload);
        setSuccess("Employee added successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      const nextPage = editingId ? page : 1;
      setPage(nextPage);
      await loadEmployees(nextPage);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : detail || "Unable to save employee. Please check your inputs."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(employee) {
    const confirmed = window.confirm(
      `Delete ${employee.first_name} ${employee.last_name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/api/v1/employees/${employee.id}`);

      setSelectedEmployee(null);

      const nextPage = employees.length === 1 && page > 1
        ? page - 1
        : page;

      setPage(nextPage);
      setSuccess("Employee deleted successfully.");
      await loadEmployees(nextPage);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete employee.");
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    loadEmployees(1);
  }

  function handleFilterChange(setter, value) {
    setter(value);
    setPage(1);
  }

  const totalPages = Math.ceil(total / pageSize);

  const activeOnPage = employees.filter(
    (employee) => employee.employment_status === "active"
  ).length;

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Employee Management</h1>
          <p>Manage employee records, employment details and profiles.</p>
        </div>

        <button className="primary-button" onClick={openCreateForm}>
          <Plus size={18} /> Add Employee
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && (
        <div style={{
          padding: "12px 15px",
          borderRadius: "8px",
          background: "#dcfce7",
          color: "#166534",
          marginBottom: "16px",
        }}>
          {success}
        </div>
      )}

      {/* SUMMARY */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: "14px",
        marginBottom: "22px",
      }}>
        <div className="table-card" style={{ padding: "18px" }}>
          <Users size={23} />
          <h2 style={{ margin: "10px 0 3px" }}>{total}</h2>
          <p style={{ margin: 0 }}>Total matching employees</p>
        </div>

        <div className="table-card" style={{ padding: "18px" }}>
          <UserRound size={23} />
          <h2 style={{ margin: "10px 0 3px" }}>{activeOnPage}</h2>
          <p style={{ margin: 0 }}>Active on this page</p>
        </div>

        <div className="table-card" style={{ padding: "18px" }}>
          <BriefcaseBusiness size={23} />
          <h2 style={{ margin: "10px 0 3px" }}>{departments.length}</h2>
          <p style={{ margin: 0 }}>Departments</p>
        </div>
      </div>

      {/* EMPLOYEE FORM */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="form-card"
          style={{ marginBottom: "22px" }}
        >
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "20px",
          }}>
            <div>
              <h2 style={{ margin: 0 }}>
                {editingId ? "Edit Employee" : "Register New Employee"}
              </h2>
              <p style={{ marginBottom: 0 }}>
                Enter the employee information below.
              </p>
            </div>

            <button
              type="button"
              className="icon-button"
              onClick={() => setShowForm(false)}
              title="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <Section title="Personal Information" icon={UserRound}>
            <Field label="First Name" name="first_name" form={form} onChange={handleChange} required />
            <Field label="Last Name" name="last_name" form={form} onChange={handleChange} required />
            <Field label="Email Address" name="email" form={form} onChange={handleChange} type="email" required />
            <Field label="Phone Number" name="phone" form={form} onChange={handleChange} />
            <Field label="Date of Birth" name="date_of_birth" form={form} onChange={handleChange} type="date" />
            <SelectField
              label="Gender"
              name="gender"
              form={form}
              onChange={handleChange}
              options={[
                { value: "male", label: "Male" },
                { value: "female", label: "Female" },
                { value: "other", label: "Other" },
                { value: "prefer-not-to-say", label: "Prefer not to say" },
              ]}
            />
            <div style={{ gridColumn: "1 / -1" }}>
              <TextAreaField label="Residential Address" name="address" form={form} onChange={handleChange} />
            </div>
          </Section>

          <Section title="Employment Information" icon={BriefcaseBusiness}>
            <Field label="Employee Code (optional)" name="employee_code" form={form} onChange={handleChange} placeholder="Auto-generated if blank" />
            <Field label="Job Title / Designation" name="job_title" form={form} onChange={handleChange} />
            <div>
              <label style={labelStyle}>Department</label>
              <select
                style={inputStyle}
                name="department_id"
                value={form.department_id}
                onChange={handleChange}
              >
                <option value="">Unassigned</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>
            <SelectField
              label="Employment Status"
              name="employment_status"
              form={form}
              onChange={handleChange}
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
            <SelectField
              label="Employment Type"
              name="employment_type"
              form={form}
              onChange={handleChange}
              options={[
                { value: "full-time", label: "Full-time" },
                { value: "part-time", label: "Part-time" },
                { value: "contract", label: "Contract" },
                { value: "intern", label: "Intern" },
              ]}
            />
            <Field label="Joining Date" name="hire_date" form={form} onChange={handleChange} type="date" />
            <Field label="Work Location" name="work_location" form={form} onChange={handleChange} />
            <Field label="Reporting Manager" name="reporting_manager" form={form} onChange={handleChange} />
          </Section>

          <Section title="Education & Experience" icon={GraduationCap}>
            <Field label="Highest Qualification" name="highest_qualification" form={form} onChange={handleChange} />
            <Field label="Institution / University" name="institution" form={form} onChange={handleChange} />
            <Field label="Previous Company" name="previous_company" form={form} onChange={handleChange} />
            <Field label="Years of Experience" name="years_experience" form={form} onChange={handleChange} type="number" />
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Skills (comma-separated)</label>
              <textarea
                style={{ ...inputStyle, resize: "vertical" }}
                name="skills"
                value={form.skills}
                onChange={handleChange}
                rows={3}
                placeholder="Python, React, SQL, FastAPI"
              />
            </div>
          </Section>

          <Section title="Emergency Contact" icon={HeartHandshake}>
            <Field label="Contact Name" name="emergency_contact_name" form={form} onChange={handleChange} />
            <Field label="Relationship" name="emergency_contact_relationship" form={form} onChange={handleChange} />
            <Field label="Contact Phone" name="emergency_contact_phone" form={form} onChange={handleChange} />
            <div style={{ gridColumn: "1 / -1" }}>
              <TextAreaField label="Contact Address" name="emergency_contact_address" form={form} onChange={handleChange} />
            </div>
          </Section>

          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={saving}>
              <Save size={17} />
              {saving ? "Saving..." : editingId ? "Update Employee" : "Save Employee"}
            </button>

            <button
              className="secondary-button"
              type="button"
              onClick={() => setShowForm(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* SEARCH AND FILTERS */}
      <div className="table-card" style={{ padding: "16px", marginBottom: "18px" }}>
        <form
          onSubmit={handleSearch}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
            gap: "10px",
            alignItems: "center",
          }}
        >
          <div style={{ position: "relative" }}>
            <Search
              size={18}
              style={{ position: "absolute", left: "11px", top: "13px" }}
            />
            <input
              style={{ ...inputStyle, paddingLeft: "38px" }}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employees..."
            />
          </div>

          <select
            style={inputStyle}
            value={departmentFilter}
            onChange={(event) =>
              handleFilterChange(setDepartmentFilter, event.target.value)
            }
          >
            <option value="">All Departments</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>

          <select
            style={inputStyle}
            value={statusFilter}
            onChange={(event) =>
              handleFilterChange(setStatusFilter, event.target.value)
            }
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            style={inputStyle}
            value={typeFilter}
            onChange={(event) =>
              handleFilterChange(setTypeFilter, event.target.value)
            }
          >
            <option value="">All Employment Types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="intern">Intern</option>
          </select>

          <button className="primary-button" type="submit">
            <Filter size={17} /> Apply Filters
          </button>
        </form>
      </div>

      {/* EMPLOYEE DIRECTORY */}
      <div className="table-card">
        <div className="table-heading">
          <div>
            <h2>Employee Directory</h2>
            <p>{total} matching employee record(s)</p>
          </div>

          <button
            className="icon-button"
            onClick={() => loadEmployees()}
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (
          <p className="empty-state">Loading employees...</p>
        ) : employees.length === 0 ? (
          <p className="empty-state">No employees found. Try changing your filters.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee Code</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Employment Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <strong>
                        {employee.first_name} {employee.last_name}
                      </strong>
                      <div style={{ fontSize: "12px", opacity: 0.7 }}>
                        {employee.email}
                      </div>
                    </td>
                    <td>{employee.employee_code || `#${employee.id}`}</td>
                    <td>{employee.department?.name || "Unassigned"}</td>
                    <td>{employee.job_title || "Not specified"}</td>
                    <td>{employee.employment_type || "Not specified"}</td>
                    <td>
                      <span className={`status ${employee.employment_status}`}>
                        {employee.employment_status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "7px" }}>
                        <button
                          className="icon-button"
                          title="View profile"
                          onClick={() => setSelectedEmployee(employee)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="icon-button"
                          title="Edit employee"
                          onClick={() => openEditForm(employee)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="delete-button"
                          title="Delete employee"
                          onClick={() => handleDelete(employee)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pagination">
          <span>Total employees: {total}</span>

          <div>
            <button
              className="secondary-button"
              disabled={page <= 1 || loading}
              onClick={() => {
                const next = page - 1;
                setPage(next);
                loadEmployees(next);
              }}
            >
              Previous
            </button>

            <span className="page-number">
              {page} / {Math.max(totalPages, 1)}
            </span>

            <button
              className="secondary-button"
              disabled={page >= totalPages || loading}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                loadEmployees(next);
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* EMPLOYEE PROFILE */}
      {selectedEmployee && (
        <div
          onClick={() => setSelectedEmployee(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "15px",
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              background: "var(--card-bg, white)",
              color: "var(--text-color, #222)",
              borderRadius: "14px",
              padding: "22px",
              width: "100%",
              maxWidth: "760px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
            }}>
              <div>
                <h2 style={{ marginBottom: "4px" }}>
                  {selectedEmployee.first_name} {selectedEmployee.last_name}
                </h2>
                <p style={{ marginTop: 0 }}>
                  {selectedEmployee.employee_code || `Employee #${selectedEmployee.id}`}
                </p>
              </div>
              <button
                className="icon-button"
                onClick={() => setSelectedEmployee(null)}
              >
                <X />
              </button>
            </div>

            <hr />

            {[
              {
                title: "Personal Information",
                fields: [
                  ["Email", selectedEmployee.email],
                  ["Phone", selectedEmployee.phone],
                  ["Date of Birth", selectedEmployee.date_of_birth],
                  ["Gender", selectedEmployee.gender],
                  ["Address", selectedEmployee.address],
                ],
              },
              {
                title: "Employment Information",
                fields: [
                  ["Designation", selectedEmployee.job_title],
                  ["Department", selectedEmployee.department?.name],
                  ["Status", selectedEmployee.employment_status],
                  ["Employment Type", selectedEmployee.employment_type],
                  ["Joining Date", selectedEmployee.hire_date],
                  ["Work Location", selectedEmployee.work_location],
                  ["Reporting Manager", selectedEmployee.reporting_manager],
                ],
              },
              {
                title: "Education & Experience",
                fields: [
                  ["Qualification", selectedEmployee.highest_qualification],
                  ["Institution", selectedEmployee.institution],
                  ["Previous Company", selectedEmployee.previous_company],
                  ["Experience", selectedEmployee.years_experience != null
                    ? `${selectedEmployee.years_experience} years`
                    : null],
                  ["Skills", selectedEmployee.skills?.join(", ")],
                ],
              },
              {
                title: "Emergency Contact",
                fields: [
                  ["Name", selectedEmployee.emergency_contact_name],
                  ["Relationship", selectedEmployee.emergency_contact_relationship],
                  ["Phone", selectedEmployee.emergency_contact_phone],
                  ["Address", selectedEmployee.emergency_contact_address],
                ],
              },
            ].map((section) => (
              <div key={section.title} style={{ margin: "20px 0" }}>
                <h3>{section.title}</h3>
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                  gap: "15px",
                }}>
                  {section.fields.map(([label, value]) => (
                    <div key={label}>
                      <small style={{ opacity: 0.65 }}>{label}</small>
                      <div style={{ fontWeight: 500, overflowWrap: "anywhere" }}>
                        {value || "Not provided"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="form-actions">
              <button
                className="primary-button"
                onClick={() => openEditForm(selectedEmployee)}
              >
                <Pencil size={17} /> Edit Employee
              </button>

              <button
                className="secondary-button"
                onClick={() => setSelectedEmployee(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
