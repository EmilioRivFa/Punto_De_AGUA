import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

// --- IMPORTACIONES DE PÁGINAS ---
import Home from './pages/Home';
import UsersPage from './pages/UsersPage';
import HistorialPagos from './pages/HistorialPagos'; // <--- Nombre actualizado
import PayPage from './pages/PayPage';           
import Deudas from './pages/Deudas';

function App() {
  const [users, setUsers] = useState([]);

  // --- LÓGICA DE DATOS ---
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:3000/users');
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    }
  };

  const handleRegister = async (newUser) => {
    try {
      const response = await fetch('http://localhost:3000/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      if (response.ok) fetchUsers();
    } catch (error) { console.error(error); }
  };

  const handleUpdateClick = async (user) => {
    const nuevaLectura = prompt(`Ingresa la nueva lectura para ${user.nombre}:`, user.consumo);
    if (nuevaLectura && !isNaN(nuevaLectura)) {
      try {
        await fetch(`http://localhost:3000/users/${user.id}/lectura`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nuevo_consumo: parseFloat(nuevaLectura) })
        });
        fetchUsers();
      } catch (error) { console.error(error); }
    }
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100 font-sans">
        {/* Barra de navegación mejorada */}
        <nav className="bg-slate-800 p-4 text-white shadow-xl">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <Link to="/" className="font-black text-2xl tracking-tighter italic">
              💧 AGUA<span className="text-blue-400">APP</span>
            </Link>
            
            <div className="flex gap-6 text-xs font-bold uppercase tracking-widest items-center">
              <Link to="/usuarios" className="hover:text-blue-400 transition">Usuarios</Link>
              <Link to="/pagar" className="hover:text-blue-400 transition">Caja Cobro</Link>
              <Link to="/historial" className="hover:text-blue-400 transition border-b-2 border-blue-400 pb-1">Historial Pagos</Link>
              <Link to="/deudas" className="bg-red-600 px-4 py-2 rounded-full hover:bg-red-700 transition shadow-lg">
                Deudores
              </Link>
            </div>
          </div>
        </nav>

        {/* Definición de Rutas */}
        <Routes>
          <Route path="/" element={<Home totalUsers={users.length} />} />
          
          <Route path="/usuarios" element={
            <UsersPage 
              users={users} 
              onRegister={handleRegister} 
              onUpdateClick={handleUpdateClick} 
            />
          } />

          <Route path="/pagar" element={<PayPage users={users} />} /> 
          
          {/* Aquí la ruta apunta al nuevo componente */}
          <Route path="/historial" element={<HistorialPagos />} />
          
          <Route path="/deudas" element={<Deudas />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;