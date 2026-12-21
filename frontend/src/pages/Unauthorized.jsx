import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

function Unauthorized() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <ShieldAlert size={60} className="text-red-500 mb-4" />

      <h1 className="text-3xl font-bold mb-2">403 - Access Denied</h1>

      <p className="text-gray-600 mb-6">
        You don't have permission to access this page.
      </p>

      <Link
        to="/dashboard"
        className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}

export default Unauthorized;