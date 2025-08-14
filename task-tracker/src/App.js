import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import PublicRoute from "./router/PublicRoute";
import { ProtectedRoute } from "./router/ProtectedRoute.jsx";
import LoginPage from "./components/LoginPage.jsx";
import Header from "./components/Header.jsx";
import TaskForm from "./components/TaskForm.js";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage type="login" />} />
          <Route path="/register" element={<LoginPage type="register" />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
              <>
                <Header />
                <TaskForm />
              </>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
