import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Decode from "./pages/Decode";

function Placeholder({ title }) {
  return <h1>{title} (coming next)</h1>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/decode" element={<Decode />} />
        <Route path="/notebook" element={<Placeholder title="Notebook" />} />
      </Route>
      <Route path="*" element={<Navigate to="/decode" replace />} />
    </Routes>
  );
}