function UserTable({ users, onUpdateClick }) {
  return (
    <div className="overflow-x-auto shadow-md rounded-lg border border-gray-200">
      <table className="w-full text-sm text-left text-gray-500">
        <thead className="text-xs text-gray-700 uppercase bg-gray-100">
          <tr>
            <th className="px-6 py-3">Nombre</th>
            <th className="px-6 py-3">Manzana</th>
            <th className="px-6 py-3">Consumo Total (m³)</th>
            <th className="px-6 py-3 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-gray-900">
                {user.nombre}
              </td>
              <td className="px-6 py-4">
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                  {user.manzana}
                </span>
              </td>
              <td className="px-6 py-4 font-mono text-gray-700">
                {user.consumo} m³
              </td>
              <td className="px-6 py-4 text-center">
                <button 
                  onClick={() => onUpdateClick(user)}
                  className="font-medium text-blue-600 hover:underline"
                >
                  Registrar Lectura
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;