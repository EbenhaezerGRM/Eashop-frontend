import { createRoot } from "react-dom/client";
// import { StrictMode } from "react";
import { ModalProvider } from "../src/contexts/ModalContext";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  // <StrictMode>
  <ModalProvider>
    <App />
  </ModalProvider>,
  // </StrictMode>,
);
