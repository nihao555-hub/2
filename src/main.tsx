
  import { createRoot } from "react-dom/client";
  import "sonner/dist/styles.css";
  import "./i18n/index.ts";
  import App from "./app/App.tsx";
  import "./styles/index.css";

  createRoot(document.getElementById("root")!).render(<App />);
  