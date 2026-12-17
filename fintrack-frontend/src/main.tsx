import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { createBrowserRouter, RouterProvider } from "react-router";
import { PAGES } from "./pages.ts";
import { CarregandoApp } from "./components/CarregandoApp/CarregandoApp.tsx";
import {
  RotaProtegida,
  RotaPublica,
} from "./components/RotaProtegida/RotaProtegida.tsx";
// telas de entrada (boas-vindas, login, cadastro) vão no pacote principal: são a primeira tela de quem não está logado
import { Login } from "./Pages/Auth/Login.tsx";
import { Cadastro } from "./Pages/Auth/Cadastro.tsx";
import { BoasVindas } from "./Pages/BoasVindas/BoasVindas.tsx";

const router = createBrowserRouter([
  {
    path: "/bem-vindo",
    element: (
      <RotaPublica>
        <BoasVindas />
      </RotaPublica>
    ),
  },
  {
    path: "/login",
    element: (
      <RotaPublica>
        <Login />
      </RotaPublica>
    ),
  },
  {
    path: "/cadastro",
    element: (
      <RotaPublica>
        <Cadastro />
      </RotaPublica>
    ),
  },
  {
    path: "/",
    // key: trocar de conta descarta os dados carregados da conta anterior
    element: (
      <RotaProtegida>{(usuarioId) => <App key={usuarioId} />}</RotaProtegida>
    ),
    // exibido enquanto a página inicial (lazy) é baixada na primeira carga
    HydrateFallback: CarregandoApp,
    children: PAGES.map(({ path, lazy }) =>
      path === "/" ? { index: true, lazy } : { path, lazy },
    ),
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
