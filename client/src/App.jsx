import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Decode from "./pages/Decode";
import Notebook from "./pages/Notebook";

export default function App() {
  return (
    <Routes>
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/decode" element={<Decode />} />
          <Route path="/notebook" element={<Notebook />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/decode" replace />} />
    </Routes>
  );
}