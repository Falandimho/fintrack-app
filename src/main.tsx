import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { createBrowserRouter, RouterProvider } from "react-router";
import { PAGES } from "./pages.ts";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: PAGES.map(({ path, Component }) =>
      path === "/" ? { index: true, Component } : { path, Component },
    ),
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
