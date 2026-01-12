import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Deudas() {
  const [deudores, setDeudores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeudores();
  }, []);

  const fetchDeudores = async () => {
    try {
      const res = await fetch('http://localhost:3000/deudores');
      const data = await res.json();
      setDeudores(data);
    } catch (error) {
      console.error("Error al obtener deudores:", error);
    } finally {
      setLoading(false);
    }
  };

  const mesActual = new Date().toLocaleString('es-ES', { month: 'long' });

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="no-print">
        <Link to="/" className="text-blue-600 hover:underline mb-4 block">← Volver al Menú</Link>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📋 Padrón de Deudores</h1>
            <p className="text-gray-500 mt-1">
              Usuarios sin pago registrado en <span className="capitalize font-semibold text-red-500">{mesActual}</span>
            </p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg px-6 py-3 text-center">
            <p className="text-sm text-red-600 font-bold uppercase">Pendientes</p>
            <p className="text-3xl font-black text-red-700">{deudores.length}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-gray-100">
            <table className="w-full text-left">
              <thead className="bg-gray-800 text-white">
                <tr>
                  <th className="p-4 text-sm font-semibold uppercase tracking-wider">ID</th>
                  <th className="p-4 text-sm font-semibold uppercase tracking-wider">Nombre del Usuario</th>
                  <th className="p-4 text-sm font-semibold uppercase tracking-wider">Manzana</th>
                  <th className="p-4 text-sm font-semibold uppercase tracking-wider">Último Pago</th>
                  <th className="p-4 text-sm font-semibold uppercase tracking-wider text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {deudores.length > 0 ? (
                  deudores.map((u) => (
                    <tr key={u.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="p-4 text-gray-400 font-mono">#{u.id.toString().padStart(3, '0')}</td>
                      <td className="p-4 font-bold text-gray-700">{u.nombre}</td>
                      <td className="p-4 text-gray-600">
                        <span className="bg-gray-100 px-2 py-1 rounded text-xs">Mza: {u.manzana}</span>
                      </td>
                      <td className="p-4 text-sm text-gray-500">
                        {u.ultima_fecha ? new Date(u.ultima_fecha).toLocaleDateString() : '---'}
                      </td>
                      <td className="p-4 text-center">
                        <Link 
                          to="/pay" 
                          className="inline-block bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg text-sm transition-transform active:scale-95 shadow-sm"
                        >
                          Realizar Cobro
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="p-20 text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-5xl mb-4">✨</span>
                        <p className="text-xl font-bold text-gray-800">¡Todo al corriente!</p>
                        <p className="text-gray-500">No hay deudas pendientes para este mes.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Deudas;