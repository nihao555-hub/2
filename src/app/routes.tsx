import { createBrowserRouter, Navigate } from "react-router";
import AdminAuthGuard from "../admin/AdminAuthGuard";
import AdminLayout from "../admin/AdminLayout";
import AdminLogin from "../admin/pages/AdminLogin";
import AdminLeads from "../admin/pages/AdminLeads";
import AdminSettings from "../admin/pages/AdminSettings";
import AdminLine from "../admin/pages/AdminLine";
import AdminPagesList from "../admin/pages/AdminPagesList";
import AdminPageEditor from "../admin/pages/AdminPageEditor";
import AdminEnterpriseCatalog from "../admin/pages/AdminEnterpriseCatalog";
import AdminCaseStudies from "../admin/pages/AdminCaseStudies";
import AdminCaseStudyEdit from "../admin/pages/AdminCaseStudyEdit";
import Root from "./components/Root";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Team from "./pages/Team";
import Contact from "./pages/Contact";
import CaseStudies from "./pages/CaseStudies";
import EnterpriseLibrary from "./pages/EnterpriseLibrary";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Sitemap from "./pages/Sitemap";
import LineConnect from "./pages/LineConnect";
import LineConnected from "./pages/LineConnected";
import LineLiff from "./pages/LineLiff";
import SupportCheck from "./pages/SupportCheck";

export const router = createBrowserRouter([
  { path: "/admin/login", Component: AdminLogin },
  {
    path: "/admin",
    Component: AdminAuthGuard,
    children: [
      { path: "pages/:slug/edit", Component: AdminPageEditor },
      { path: "cases/:id/edit", Component: AdminCaseStudyEdit },
      {
        Component: AdminLayout,
        children: [
          { index: true, element: <Navigate to="/admin/leads" replace /> },
          { path: "leads", Component: AdminLeads },
          { path: "enterprises", Component: AdminEnterpriseCatalog },
          { path: "cases", Component: AdminCaseStudies },
          { path: "pages", Component: AdminPagesList },
          { path: "settings", Component: AdminSettings },
          { path: "line", Component: AdminLine },
        ],
      },
    ],
  },
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "services", Component: Services },
      { path: "cases", Component: CaseStudies },
      { path: "enterprises", Component: EnterpriseLibrary },
      { path: "team", Component: Team },
      { path: "contact", Component: Contact },
      { path: "line/connect", Component: LineConnect },
      { path: "line/connected", Component: LineConnected },
      { path: "line/liff", Component: LineLiff },
      { path: "support-check", Component: SupportCheck },
      { path: "privacy", Component: Privacy },
      { path: "terms", Component: Terms },
      { path: "sitemap", Component: Sitemap },
      { path: "*", Component: NotFound },
    ],
  },
]);
