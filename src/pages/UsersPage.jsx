import { useState } from 'react';

function RegisterForm({ onRegister }) {
  const [nombre, setNombre] = useState("");
  const [manzana, setManzana] = useState("");
  const [area, setArea] = useState("VE"); // Área por defecto
  const [folio, setFolio] = useState(""); // Número consecutivo

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Generamos el ID completo (Ejemplo: VE-105)
    const idGenerado = `${area}-${folio}`;

    const newUser = {
      id: idGenerado, // Ahora el ID es un String con el código de área
      nombre,
      manzana,
      consumo: 0
    };

    onRegister(newUser);
    
    // Limpiar campos
    setNombre("");
    setManzana("");
    setFolio("");
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        👤 Nuevo Usuario
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Selector de Área */}
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Área de Clasificación</label>
          <select 
            className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          >
            <option value="VE">La Vega (VE)</option>
            <option value="CE">El Cerrito (CE)</option>
            <option value="OX">Oxthoc (OX)</option>
            <option value="CO">La Colonia (CO)</option>
            <option value="EN">Los Encinos (EN)</option>
          </select>
        </div>

        {/* Número de Folio / ID */}
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Número de ID (Folio)</label>
          <div className="flex">
            <span className="inline-flex items-center px-4 bg-gray-200 border border-r-0 border-gray-300 rounded-l-lg font-bold text-gray-600">
              {area}-
            </span>
            <input 
              type="number"
              placeholder="Ej: 101"
              className="w-full p-3 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={folio}
              onChange={(e) => setFolio(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nombre Completo</label>
          <input 
            type="text"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ubicación / Manzana</label>
          <input 
            type="text"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={manzana}
            onChange={(e) => setManzana(e.target.value)}
            required
          />
        </div>

        <button 
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg transition-all transform active:scale-95"
        >
          Registrar Usuario
        </button>
      </form>
    </div>
  );
}

export default RegisterForm;