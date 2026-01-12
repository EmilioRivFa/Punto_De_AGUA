import { Link } from 'react-router-dom';

function Home({ totalUsers }) {
  const menuItems = [
    { title: "Pagar Agua", path: "/pagar", icon: "💰", color: "bg-green-100 text-green-700" },
    { title: "Lista de Usuarios", path: "/usuarios", icon: "📋", color: "bg-blue-100 text-blue-700" },
    { title: "Buscar Usuarios", path: "/usuarios", icon: "🔍", color: "bg-purple-100 text-purple-700" }, // Redirige a la lista con filtro
    { title: "Historial de Pagos", path: "/historial", icon: "📅", color: "bg-orange-100 text-orange-700" },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Panel de Control</h1>
      <p className="text-gray-500 mb-8">Bienvenido al sistema de gestión de agua.</p>

      {/* Tarjeta de Resumen (Usuarios Totales) */}
      <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500 mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-gray-500 font-medium">Usuarios Totales Registrados</h2>
          <p className="text-4xl font-bold text-gray-800">{totalUsers}</p>
        </div>
        <div className="text-5xl">👥</div>
      </div>

      {/* Grid del Menú */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {menuItems.map((item, index) => (
          <Link to={item.path} key={index} className="transform hover:scale-105 transition duration-200">
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl border border-gray-100 flex flex-col items-center text-center cursor-pointer h-full">
              <div className={`p-4 rounded-full mb-4 ${item.color} text-3xl`}>
                {item.icon}
              </div>
              <h3 className="font-bold text-lg text-gray-700">{item.title}</h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Home;