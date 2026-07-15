import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const payload = { name: form.name };
      if (form.password) payload.password = form.password;
      const { data } = await authAPI.updateProfile(payload);
      updateUser(data.user);
      setMessage("Profile updated successfully");
      setForm({ ...form, password: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-content narrow">
      <h2>Your profile</h2>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={user?.email || ""} disabled />
          </div>
          <div className="field">
            <label>Full name</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} />
          </div>
          <div className="field">
            <label>New password <span className="faint">(leave blank to keep current)</span></label>
            <input type="password" name="password" value={form.password} onChange={handleChange} minLength={6} placeholder="At least 6 characters" />
          </div>
          <div className="field">
            <label>Role</label>
            <input type="text" value={user?.role || ""} disabled style={{ textTransform: "capitalize" }} />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </main>
  );
}
