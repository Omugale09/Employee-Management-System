import { UserCircle, ShieldCheck } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>Your account information.</p>
        </div>
      </div>

      <div className="profile-card">
        <UserCircle size={60} />

        <h2>{user?.email}</h2>

        <div className="profile-details">
          <div>
            <span>User ID</span>
            <strong>{user?.id}</strong>
          </div>

          <div>
            <span>Email</span>
            <strong>{user?.email}</strong>
          </div>

          <div>
            <span>Role</span>
            <strong>{user?.role}</strong>
          </div>

          <div>
            <span>Account status</span>
            <strong>
              {user?.is_active ? "Active" : "Inactive"}
            </strong>
          </div>
        </div>

        <div className="profile-security">
          <ShieldCheck size={20} />
          Account authenticated through JWT.
        </div>
      </div>
    </div>
  );
}