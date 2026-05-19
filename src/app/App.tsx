import { RouterProvider } from "react-router";
import { Toaster } from "sonner";
import { SiteSettingsProvider } from "./contexts/SiteSettingsContext";
import DesignSystemProvider from "./providers/DesignSystemProvider";
import { router } from "./routes";

export default function App() {
  return (
    <DesignSystemProvider>
      <SiteSettingsProvider>
        <RouterProvider router={router} />
      </SiteSettingsProvider>
      <Toaster position="top-center" richColors closeButton duration={4000} theme="light" />
    </DesignSystemProvider>
  );
}
