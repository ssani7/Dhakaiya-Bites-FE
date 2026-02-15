import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import OrderEntry from './pages/NewOrder.jsx';

const router = createBrowserRouter([
	{
		path: '/',
		element: <App />, // App acts as the global layout (Navbar, Sidebar)
		children: [
			{
				path: '/',
				element: <Dashboard />, // Renders when URL is exactly "/"
			},
			{
				path: '/new-order',
				element: <OrderEntry />, // Renders when URL is "/new-order"
			},
		],
	},
]);

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<RouterProvider router={router} />
	</StrictMode>
);
