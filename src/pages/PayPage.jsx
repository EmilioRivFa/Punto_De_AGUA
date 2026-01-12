import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import html2pdf from 'html2pdf.js';

const CONFIG = {
  MUNICIPIO: "Municipio de San Juan",
  PUEBLO: "Pueblo del Manantial",
  // PRECIO_POR_METRO ya no se usa de forma global fija
};

// 1. Definimos la función de cálculo fuera del componente
const calcularPrecioEscalonado = (metros) => {
  const m = parseFloat(metros) || 0;
  if (m <= 15) return m * 9;
  if (m <= 30) return (15 * 9) + ((m - 15) * 16);
  return (15 * 9) + (15 * 16) + ((m - 30) * 20);
};


function PayPage({ users }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [lastPayment, setLastPayment] = useState(null);
  const [metros, setMetros] = useState("");
  const [total, setTotal] = useState(0);
  const [ticketData, setTicketData] = useState(null);

  useEffect(() => {
    if (ticketData) {
      setTimeout(() => {
        generatePDF(); 
        window.print();
      }, 800);
    }
  }, [ticketData]);

  const generatePDF = () => {
    const element = document.getElementById('ticket-area');
    const opt = {
      margin:       5,
      filename:     `Ticket_${ticketData.usuario.replace(/\s+/g, '')}_${ticketData.folio}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'mm', format: [80, 150], orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
  };

  const filteredUsers = searchTerm === "" ? [] : users.filter(user => 
    user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.id.toString() === searchTerm
  );

  const handleSelectUser = async (user) => {
    setSelectedUser(user);
    setSearchTerm("");
    setMetros("");
    setTotal(0);
    setTicketData(null);
    setLastPayment(null);

    try {
      const res = await fetch(`http://localhost:3000/pagos/ultimo/${user.id}`);
      const data = await res.json();
      setLastPayment(data);
    } catch (error) { 
      console.error("Error obteniendo último pago", error); 
    }
  };

  // 2. Modificamos el manejador de cambio de metros
  const handleMetrosChange = (e) => {
    const valorInput = e.target.value;
    setMetros(valorInput);
    
    // Aplicamos la lógica de cobro por bloques
    const nuevoTotal = calcularPrecioEscalonado(valorInput);
    setTotal(nuevoTotal.toFixed(2)); // Guardamos con 2 decimales
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!selectedUser || !metros) return;

    try {
      const response = await fetch('http://localhost:3000/pagar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          usuario_id: selectedUser.id, 
          monto: parseFloat(total), // Enviamos el total calculado
          metros: parseFloat(metros)
        })
      });

      if (response.ok) {
        const pagoGuardado = await response.json();
        const fechaHora = new Date();

        setTicketData({
          folio: pagoGuardado.id,
          fecha: fechaHora.toLocaleDateString(),
          hora: fechaHora.toLocaleTimeString(),
          usuario: selectedUser.nombre,
          manzana: selectedUser.manzana,
          metros: metros,
          total: total,
          municipio: CONFIG.MUNICIPIO,
          pueblo: CONFIG.PUEBLO
        });
      }
    } catch (error) {
      alert("Error al guardar el pago");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            #ticket-area, #ticket-area * { visibility: visible; }
            #ticket-area { position: absolute; left: 0; top: 0; width: 100%; }
            .no-print { display: none; }
          }
        `}
      </style>

      <div className="no-print">
        <Link to="/" className="text-blue-600 hover:underline mb-4 block">← Volver al Menú</Link>
        <h1 className="text-3xl font-bold text-gray-800 mb-6">💰 Caja de Cobro</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            {!selectedUser ? (
              <div className="mb-6 relative">
                <label className="block text-sm font-bold text-gray-700 mb-2">Buscar Usuario</label>
                <input 
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Escribe nombre o ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                />
                {filteredUsers.length > 0 && (
                  <div className="absolute z-10 w-full bg-white shadow-lg rounded-lg mt-1 border border-gray-200 max-h-60 overflow-y-auto">
                    {filteredUsers.map(u => (
                      <div key={u.id} onClick={() => handleSelectUser(u)} className="p-3 hover:bg-blue-50 cursor-pointer border-b">
                        <p className="font-bold">{u.nombre}</p>
                        <p className="text-xs text-gray-500">Mza: {u.manzana}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 relative">
                <button onClick={() => setSelectedUser(null)} className="absolute top-2 right-2 text-red-500 font-bold hover:bg-red-100 rounded px-2">✕ Cancelar</button>
                
                <h2 className="text-xl font-bold text-blue-900">{selectedUser.nombre}</h2>
                <div className="text-sm text-blue-800 mt-1 mb-3">
                  <p>📍 {selectedUser.manzana}</p>
                  <p>🆔 Cliente #{selectedUser.id}</p>
                </div>

                <div className="bg-white p-3 rounded border border-blue-100 shadow-sm">
                  <p className="text-xs text-gray-500 uppercase font-bold mb-1">📅 Último Pago Registrado</p>
                  {lastPayment ? (
                    <div className="flex justify-between items-end">
                      <div className="text-sm">
                        <p className="text-gray-700">Fecha: <strong>{new Date(lastPayment.fecha).toLocaleDateString()}</strong></p>
                        <p className="text-gray-500">Consumo: {lastPayment.metros || 0} m³</p>
                      </div>
                      <p className="text-lg font-bold text-green-600 bg-green-50 px-2 rounded border border-green-100">
                        ${lastPayment.monto}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 italic">No hay historial de pagos.</p>
                  )}
                </div>
              </div>
            )}

            {selectedUser && !ticketData && (
              <form onSubmit={handlePay} className="bg-white p-6 shadow-lg rounded-lg border border-gray-200">
                <div className="mb-4">
                  <label className="block text-sm font-bold text-gray-700">Consumo Actual (m³)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="w-full p-3 border rounded text-lg font-mono" 
                    value={metros} 
                    onChange={handleMetrosChange} 
                    placeholder="0.0" 
                    required 
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-bold text-gray-700">Total a Pagar ($)</label>
                  <input 
                    type="number" 
                    className="w-full p-2 text-3xl font-bold bg-transparent border-b-2 border-green-500 outline-none text-gray-800" 
                    value={total} 
                    onChange={(e) => setTotal(e.target.value)} 
                  />
                  <p className="text-[10px] text-gray-400 mt-1 italic">* Basado en tarifas progresivas (9, 16 y 20 pesos)</p>
                </div>
                <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg shadow-md transition transform active:scale-95">
                  ✅ Cobrar, Imprimir y PDF
                </button>
              </form>
            )}
          </div>

          <div className="flex flex-col items-center">
            {ticketData ? (
              <div className="animate-fade-in text-center">
                <p className="text-green-600 font-bold mb-2">¡Proceso Exitoso!</p>
                <button onClick={() => { setSelectedUser(null); setTicketData(null); }} className="text-blue-600 underline text-sm mb-4">
                  Realizar otro cobro
                </button>
                
                <div id="ticket-area" className="bg-white p-4 shadow border w-[300px] text-sm font-mono leading-tight mx-auto text-left">
                  <div className="text-center border-b border-dashed border-gray-400 pb-2 mb-2">
                    <h2 className="font-bold uppercase">{ticketData.municipio}</h2>
                    <p className="text-xs uppercase">{ticketData.pueblo}</p>
                    <p className="text-[10px] mt-1">RECIBO DE AGUA POTABLE</p>
                  </div>
                  
                  <div className="mb-2 text-xs flex justify-between">
                    <span>Folio: #{ticketData.folio}</span>
                    <span>{ticketData.fecha}</span>
                  </div>

                  <div className="border-b border-gray-200 pb-2 mb-2">
                    <p className="font-bold">CLIENTE:</p>
                    <p className="uppercase">{ticketData.usuario}</p>
                    <p className="text-xs text-gray-500">UBICACIÓN: {ticketData.manzana}</p>
                  </div>

                  <div className="flex justify-between mb-1">
                    <span>Consumo:</span>
                    <span>{ticketData.metros} m³</span>
                  </div>
                  
                  <div className="flex justify-between font-bold text-lg border-t border-dashed border-gray-400 pt-2 mt-2">
                    <span>TOTAL:</span>
                    <span>${parseFloat(ticketData.total).toFixed(2)}</span>
                  </div>

                  <div className="text-center mt-4 text-[10px] text-gray-500">
                    <p>¡Gracias por su pago!</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-gray-300 border-2 border-dashed p-10 rounded-lg flex flex-col items-center justify-center h-64 w-full">
                <span className="text-4xl mb-2">🧾</span>
                <p>El ticket aparecerá aquí</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PayPage;