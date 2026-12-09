import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import VaquitaProvider from './context/VaquitaProvider.jsx'
import Navegacion from './components/Navegacion.jsx'
import RutaPrivada from './components/RutaPrivada.jsx'
import Inicio from './pages/Inicio.jsx'
import Grupos from './pages/Grupos.jsx'
import GastosModif from './pages/GastosModif.jsx'
import Registro from './pages/Registro.jsx'
import Ingresar from './pages/Ingresar.jsx'
import Bandeja from './pages/Bandeja.jsx'
import Unirse from './pages/Unirse.jsx'

function App() {
  return (
    <VaquitaProvider>
      <BrowserRouter>
        <div className="container-fluid">
          <div className="row d-flex justify-content-center">
            <div className="col-12 col-md-10 col-lg-8">
              <Navegacion />
              <Routes>
                <Route path="/registro" element={<Registro />} />
                <Route path="/ingresar" element={<Ingresar />} />
                <Route path="/ingresar/:token" element={<Ingresar />} />
                <Route path="/bandeja" element={<Bandeja />} />
                <Route path="/unirse/:grupoId" element={<Unirse />} />
                <Route element={<RutaPrivada />}>
                  <Route path="/" element={<Inicio />} />
                  <Route path="/grupos" element={<Grupos />} />
                  <Route path="/GastosModif/:id" element={<GastosModif />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </div>
        </div>
        <ToastContainer
          position="top-center"
          autoClose={2000}
          hideProgressBar={true}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          draggable
          pauseOnHover
          theme="dark"
        />
      </BrowserRouter>
    </VaquitaProvider>
  )
}

export default App