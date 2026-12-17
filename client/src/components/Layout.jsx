import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearToken } from "../api/api";

export default function Layout() {
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate("/login", { replace: true });
  }

  return (
    <>
      <nav className="navbar">
        <strong>ErrorDecoder</strong>
        <NavLink to="/decode">Decode</NavLink>
        <NavLink to="/notebook">Notebook</NavLink>
        <button onClick={handleLogout}>Log out</button>
      </nav>
      <Outlet />
    </>
  );
}