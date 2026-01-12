import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function PaymentsPage() {
  const [datosAgrupados, setDatosAgrupados] = useState({});
  const [mesAbierto, setMesAbierto] = useState(""); 
  const [loading, setLoading] = useState(true);

  // Mapeo de prefijos de ID a nombres de área
  const AREAS = {
    'VE': 'La Vega',
    'CE': 'El Cerrito',
    'OX': 'Oxthoc',
    'CO': 'La Colonia',
    'EN': 'Los Encinos'
  };

  useEffect(() => {
    cargarPagos();
  }, []);

  const cargarPagos = async () => {
    try {
      const res = await fetch('http://localhost:3000/pagos');
      const data = await res.json();
      organizarPorAnioMes(data);
    } catch (error) {
      console.error("Error", error);
    } finally {
      setLoading(false);
    }
  };

  const organizarPorAnioMes = (pagos) => {
    const estructura = {};
    const hoy = new Date();
    const llaveActual = `${hoy.toLocaleString('es-ES', { month: 'long' })} ${hoy.getFullYear()}`.toLowerCase();

    pagos.forEach(pago => {
      const fecha = new Date(pago.fecha);
      const anio = fecha.getFullYear();
      const mes = fecha.toLocaleString('es-ES', { month: 'long' });
      const llaveMes = `${mes} ${anio}`.toLowerCase();

      if (!estructura[anio]) estructura[anio] = {};
      if (!estructura[anio][mes]) estructura[anio][mes] = { pagos: [], totalesPorArea: {} };

      // Identificar área por el ID (Primeras 2 letras)
      const prefijo = pago.usuario_id?.toString().substring(0, 2).toUpperCase();
      const areaNombre = AREAS[prefijo] || "Otros";

      // Guardar pago
      estructura[anio][mes].pagos.push({ ...pago, areaNombre });

      // Sumar al total del área
      estructura[anio][mes].totalesPorArea[areaNombre] = 
        (estructura[anio][mes].totalesPorArea[areaNombre] || 0) + parseFloat(pago.monto);
    });

    setDatosAgrupados(estructura);
    setMesAbierto(llaveActual);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <Link to="/" className="text-blue-600 hover:underline">← Menú</Link>
        <h1 className="text-3xl font-black text-gray-800 tracking-tight">HISTORIAL DE RECAUDACIÓN</h1>
      </div>

      {loading ? (
        <div className="text-center py-20 animate-pulse text-gray-400">Cargando registros...</div>
      ) : (
        Object.entries(datosAgrupados).reverse().map(([anio, meses]) => (
          <div key={anio} className="mb-10">
            <h2 className="text-4xl font-bold text-gray-300 mb-4 border-b border-gray-200">{anio}</h2>
            
            <div className="space-y-4">
              {Object.entries(meses).map(([mes, contenido]) => {
                const llave = `${mes} ${anio}`.toLowerCase();
                const totalMes = contenido.pagos.reduce((s, p) => s + parseFloat(p.monto), 0);

                return (
                  <div key={mes} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <button 
                      onClick={() => setMesAbierto(mesAbierto === llave ? "" : llave)}
                      className={`w-full p-4 flex justify-between items-center transition-all ${mesAbierto === llave ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-xl font-bold capitalize">{mes}</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${mesAbierto === llave ? 'bg-blue-500' : 'bg-blue-100 text-blue-700'}`}>
                          {contenido.pagos.length} recibos
                        </span>
                      </div>
                      <span className="text-2xl font-black">${totalMes.toLocaleString()}</span>
                    </button>

                    {mesAbierto === llave && (
                      <div className="p-4 bg-gray-50 border-t">
                        {/* Resumen por Zonas/Áreas */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-6">
                          {Object.entries(contenido.totalesPorArea).map(([area, total]) => (
                            <div key={area} className="bg-white p-2 rounded border shadow-sm text-center">
                              <p className="text-[10px] text-gray-400 uppercase font-bold">{area}</p>
                              <p className="text-sm font-bold text-blue-600">${total.toFixed(2)}</p>
                            </div>
                          ))}
                        </div>

                        {/* Tabla de Detalle */}
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="text-gray-400 border-b">
                              <th className="pb-2">Folio</th>
                              <th className="pb-2">ID Area</th>
                              <th className="pb-2">Usuario</th>
                              <th className="pb-2">Fecha</th>
                              <th className="pb-2 text-right">Monto</th>
                            </tr>
                          </thead>
                          <tbody>
                            {contenido.pagos.map(pago => (
                              <tr key={pago.id} className="border-b border-gray-100 last:border-0 hover:bg-white transition-colors">
                                <td className="py-3 font-mono text-gray-400">#{pago.id}</td>
                                <td className="py-3">
                                  <span className="bg-gray-200 px-2 py-0.5 rounded text-[10px] font-bold text-gray-700">{pago.usuario_id}</span>
                                </td>
                                <td className="py-3 font-bold text-gray-700">{pago.nombre}</td>
                                <td className="py-3 text-gray-500">{new Date(pago.fecha).toLocaleDateString()}</td>
                                <td className="py-3 text-right font-bold text-green-600">${parseFloat(pago.monto).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default PaymentsPage;