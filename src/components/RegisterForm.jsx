import { useState } from 'react';

function RegisterForm({ onRegister }) {
  const [formData, setFormData] = useState({ nombre: '', manzana: '', consumo: 0 });

  const handleSubmit = (e) => {
    e.preventDefault();
    onRegister(formData);
    setFormData({ nombre: '', manzana: '', consumo: 0 }); // Limpiar form
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100 mb-8">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Nuevo Registro de Toma</h2>
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
        
        <div className="w-full md:w-1/3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Titular</label>
          <input 
            type="text" 
            required
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Ej. Roberto Gomez"
            value={formData.nombre}
            onChange={(e) => setFormData({...formData, nombre: e.target.value})}
          />
        </div>

        <div className="w-full md:w-1/4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Manzana / Lote</label>
          <input 
            type="text" 
            required
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Ej. C-24"
            value={formData.manzana}
            onChange={(e) => setFormData({...formData, manzana: e.target.value})}
          />
        </div>

        <div className="w-full md:w-1/4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Lectura Inicial (m³)</label>
          <input 
            type="number" 
            step="0.01"
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.consumo}
            onChange={(e) => setFormData({...formData, consumo: Number(e.target.value)})}
          />
        </div>

        <button type="submit" className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded transition">
          Guardar
        </button>
      </form>
    </div>
  );
}

export default RegisterForm;