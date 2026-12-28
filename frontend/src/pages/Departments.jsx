import { useEffect, useState } from "react";
import { Plus, Building2, Trash2 } from "lucide-react";

import api from "../services/api";

export default function Departments() {
  const [departments, setDepartments] = useState([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadDepartments() {
    setLoading(true);

    try {
      const response = await api.get("/api/v1/departments/");
      setDepartments(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load departments."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDepartments();
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    setError("");

    try {
      await api.post("/api/v1/departments/", {
        name,
        description,
      });

      setName("");
      setDescription("");

      await loadDepartments();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to create department."
      );
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this department?")) {
      return;
    }

    try {
      await api.delete(`/api/v1/departments/${id}`);
      await loadDepartments();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete department."
      );
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Departments</h1>
          <p>Manage company departments.</p>
        </div>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <form className="form-card" onSubmit={handleCreate}>
        <h2>Create Department</h2>

        <div className="form-grid">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Department name"
            required
            minLength={2}
          />

          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Department description"
          />
        </div>

        <button className="primary-button" type="submit">
          <Plus size={18} />
          Add Department
        </button>
      </form>

      <div className="department-grid">
        {loading ? (
          <p>Loading departments...</p>
        ) : departments.length === 0 ? (
          <p>No departments available.</p>
        ) : (
          departments.map((department) => (
            <div className="department-card" key={department.id}>
              <Building2 size={28} />

              <h3>{department.name}</h3>

              <p>{department.description || "No description"}</p>

              <button
                className="delete-button"
                onClick={() => handleDelete(department.id)}
                title="Delete department"
              >
                <Trash2 size={17} />
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}