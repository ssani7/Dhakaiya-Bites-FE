import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlusCircle } from 'lucide-react';

export default function App() {
	const location = useLocation(); // Gets the current URL path

	return (
		<div className="min-h-screen flex flex-col bg-gray-50">
			{/* Global Navigation Bar */}
			<nav className="bg-indigo-600 text-white p-4 shadow-md flex justify-between items-center">
				<div className="font-bold text-xl tracking-wider">RESTOMANAGE</div>
				<div className="flex space-x-4">
					<Link to="/" className={`flex items-center px-4 py-2 rounded-md transition-colors ${location.pathname === '/' ? 'bg-indigo-800' : 'hover:bg-indigo-500'}`}>
						<LayoutDashboard className="w-5 h-5 mr-2" />
						Dashboard
					</Link>
					<Link to="/new-order" className={`flex items-center px-4 py-2 rounded-md transition-colors ${location.pathname === '/new-order' ? 'bg-indigo-800' : 'hover:bg-indigo-500'}`}>
						<PlusCircle className="w-5 h-5 mr-2" />
						New Order
					</Link>
				</div>
			</nav>

			{/* Dynamic Page Content */}
			<div className="flex-1 overflow-hidden">
				{/* The Outlet acts as a placeholder. The Router injects either Dashboard or OrderEntry here based on the URL. */}
				<Outlet />
			</div>
		</div>
	);
}
