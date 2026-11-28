import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App'
import Explorar from './pages/Explorar'
import VisualizarProjeto from './pages/VisualizarProjeto'
import CriarProjeto from './pages/CriarProjeto'
import SobreNos from './pages/SobreNos'
import Perfil from './pages/Perfil'
import Ajuda from './pages/Ajuda'
import Feedback from './pages/Feedback'
import Privacidade from './pages/Privacidade'
import TermosDeUso from './pages/TermosDeUso'
import NotFoundPage from './pages/NotFoundPage'
 
const router = createBrowserRouter([
  { path: "/", element: <App /> },
  { path: "/explorar", element: <Explorar /> },
  { path: "/vizualizarProjeto/:id", element: <VisualizarProjeto /> },
  { path: "/criar-projeto", element: <CriarProjeto /> },
  { path: "/sobre", element: <SobreNos /> },
  { path: "/perfil", element: <Perfil /> },
  { path: "/ajuda", element: <Ajuda /> },
  { path: "/feedback", element: <Feedback /> },
  { path: "/termos", element: <TermosDeUso /> },
  { path: "/privacidade", element: <Privacidade /> },
  { path: "*", element: <NotFoundPage /> }
]);
 
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)