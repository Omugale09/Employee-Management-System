import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="message-page">
      <h1>404 - Page Not Found</h1>
      <p>The requested page does not exist.</p>
      <Link to="/dashboard">Return to Dashboard</Link>
    </div>
  );
}