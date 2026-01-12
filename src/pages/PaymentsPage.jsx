import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function PaymentsPage() {
  const [pagos, setPagos] = useState([]);

  useEffect(() => {
    cargarPagos();
  }, []);

  const cargarPagos = async () => {
    try {
      const res = await fetch('http://localhost:3000/pagos');
      const data = await res.json();
      setPagos(data);
    } catch (error) {
      console.error("Error cargando historial", error);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <Link to="/" className="text-blue-600 hover:underline">← Volver al Menú</Link>
        <h1 className="text-2xl font-bold text-gray-800">Historial de Recibos</h1>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100">
            <tr>
              <th className="px-6 py-3">Folio</th>
              <th className="px-6 py-3">Fecha</th>
              <th className="px-6 py-3">Usuario</th>
              <th className="px-6 py-3">Manzana</th>
              <th className="px-6 py-3 text-right">Monto</th>
            </tr>
          </thead>
          <tbody>
            {pagos.map((pago) => (
              <tr key={pago.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-bold">#{pago.id}</td>
                <td className="px-6 py-4">
                  {new Date(pago.fecha).toLocaleString()}
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">{pago.nombre}</td>
                <td className="px-6 py-4">{pago.manzana}</td>
                <td className="px-6 py-4 text-right font-bold text-green-600">
                  ${pago.monto}
                </td>
              </tr>
            ))}
            {pagos.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center py-8 text-gray-400">
                  No hay pagos registrados aún.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentsPage;