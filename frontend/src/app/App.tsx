import "../styles/fonts.css";
import { Navigate, Route, Routes } from "react-router";
import { PortfolioDataProvider } from "./data/portfolioData";
import { AdminAuthProvider } from "./admin/AdminAuthContext";
import { AdminRouteGuard } from "./admin/AdminRouteGuard";
import { AdminLoginPage } from "./admin/AdminLoginPage";
import { AdminHeroEditorPage } from "./admin/AdminHeroEditorPage";
import { AdminProjectsPage } from "./admin/AdminProjectsPage";
import { AdminExperiencePage } from "./admin/AdminExperiencePage";
import { AdminEducationPage } from "./admin/AdminEducationPage";
import { AdminAboutPage } from "./admin/AdminAboutPage";
import { Toaster } from "./components/ui/sonner";
import { HomePage } from "./kv/HomePage";
import ProjectsPage from "./ProjectsPage";

export default function App() {
  return (
    <PortfolioDataProvider>
      <AdminAuthProvider>
        <Toaster />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <AdminRouteGuard>
                <AdminHeroEditorPage />
              </AdminRouteGuard>
            }
          />
          <Route
            path="/admin/projects"
            element={
              <AdminRouteGuard>
                <AdminProjectsPage />
              </AdminRouteGuard>
            }
          />
          <Route
            path="/admin/experience"
            element={
              <AdminRouteGuard>
                <AdminExperiencePage />
              </AdminRouteGuard>
            }
          />
          <Route
            path="/admin/education"
            element={
              <AdminRouteGuard>
                <AdminEducationPage />
              </AdminRouteGuard>
            }
          />
          <Route
            path="/admin/about"
            element={
              <AdminRouteGuard>
                <AdminAboutPage />
              </AdminRouteGuard>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AdminAuthProvider>
    </PortfolioDataProvider>
  );
}
