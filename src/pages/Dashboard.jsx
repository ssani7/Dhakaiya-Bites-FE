import { useState } from 'react';
import { TrendingUp, Users, ShoppingBag, AlertTriangle, ArrowRight, MoreVertical } from 'lucide-react';

export default function Dashboard() {
	// Dummy data (To be replaced with a fetch call to your Laravel API)
	const [recentOrders] = useState([
		{ id: '1024', table: '4', items: '2x Burger, 1x Fries', total: '$24.50', status: 'Preparing', time: '10 mins ago' },
		{ id: '1025', table: 'Takeaway', items: '1x Pasta, 1x Salad', total: '$18.00', status: 'Pending', time: '15 mins ago' },
		{ id: '1026', table: '12', items: '3x Steak, 3x Wine', total: '$145.00', status: 'Ready', time: '22 mins ago' },
		{ id: '1027', table: '2', items: '1x Vegan Bowl', total: '$14.00', status: 'Served', time: '1 hour ago' },
	]);

	const [lowStockItems] = useState([
		{ id: 1, name: 'Tomatoes', currentStock: '4 kg', minimumRequired: '10 kg' },
		{ id: 2, name: 'Burger Buns', currentStock: '15 packs', minimumRequired: '30 packs' },
		{ id: 3, name: 'Water Bottles', currentStock: '12 bottles', minimumRequired: '48 bottles' },
	]);

	const getStatusColor = (status) => {
		switch (status) {
			case 'Preparing':
				return 'bg-yellow-100 text-yellow-800';
			case 'Ready':
				return 'bg-green-100 text-green-800';
			case 'Served':
				return 'bg-gray-100 text-gray-600';
			default:
				return 'bg-indigo-100 text-indigo-800';
		}
	};

	return (
		<div className="p-6 h-full overflow-y-auto">
			<div className="mb-8">
				<h1 className="text-2xl font-bold text-gray-900">Today's Overview</h1>
				<p className="text-gray-500">Here is what is happening in your restaurant right now.</p>
			</div>

			{/* Top Stats Row */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				<StatCard title="Total Revenue" value="$1,284.50" trend="+12.5%" isPositive={true} icon={<TrendingUp className="w-6 h-6 text-indigo-600" />} />
				<StatCard title="Active Orders" value="24" trend="+4" isPositive={true} icon={<ShoppingBag className="w-6 h-6 text-blue-600" />} />
				<StatCard title="Customers Served" value="142" trend="-2.4%" isPositive={false} icon={<Users className="w-6 h-6 text-green-600" />} />
				<StatCard title="Low Stock Alerts" value="3" trend="Needs action" isPositive={false} icon={<AlertTriangle className="w-6 h-6 text-red-600" />} alert={true} />
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				{/* Main Column: Recent Orders */}
				<div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
					<div className="p-6 border-b border-gray-200 flex justify-between items-center">
						<h2 className="text-lg font-bold text-gray-800">Recent Orders</h2>
						<button className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center">
							View All <ArrowRight className="w-4 h-4 ml-1" />
						</button>
					</div>
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
									<th className="p-4 font-medium">Order ID</th>
									<th className="p-4 font-medium">Table</th>
									<th className="p-4 font-medium">Status</th>
									<th className="p-4 font-medium">Time</th>
									<th className="p-4 font-medium text-right">Total</th>
								</tr>
							</thead>
							<tbody className="text-sm divide-y divide-gray-200">
								{recentOrders.map((order) => (
									<tr key={order.id} className="hover:bg-gray-50 transition-colors">
										<td className="p-4 font-bold text-gray-900">#{order.id}</td>
										<td className="p-4 text-gray-600">{order.table}</td>
										<td className="p-4">
											<span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>{order.status}</span>
										</td>
										<td className="p-4 text-gray-500">{order.time}</td>
										<td className="p-4 font-bold text-gray-900 text-right">{order.total}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				{/* Side Column: Inventory Alerts */}
				<div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
					<div className="p-6 border-b border-gray-200 flex justify-between items-center">
						<h2 className="text-lg font-bold text-gray-800 flex items-center">
							<AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
							Low Stock Alerts
						</h2>
						<button className="text-gray-400 hover:text-gray-600">
							<MoreVertical className="w-5 h-5" />
						</button>
					</div>
					<div className="p-6 flex-1">
						<ul className="space-y-4">
							{lowStockItems.map((item) => (
								<li key={item.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100">
									<div>
										<div className="font-bold text-gray-800">{item.name}</div>
										<div className="text-xs text-red-600 mt-1">Minimum required: {item.minimumRequired}</div>
									</div>
									<div className="text-right">
										<div className="text-sm font-bold text-red-700">{item.currentStock}</div>
										<div className="text-xs text-gray-500">Remaining</div>
									</div>
								</li>
							))}
						</ul>
						<button className="w-full mt-6 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Go to Inventory Manager</button>
					</div>
				</div>
			</div>
		</div>
	);
}

// Reusable Sub-Component for the Metric Cards at the top
function StatCard({ title, value, trend, isPositive, icon, alert }) {
	return (
		<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col">
			<div className="flex justify-between items-start mb-4">
				<div className={`p-3 rounded-lg ${alert ? 'bg-red-50' : 'bg-gray-50'}`}>{icon}</div>
				<span className={`text-sm font-medium px-2 py-1 rounded-full ${alert ? 'text-red-600 bg-red-100' : isPositive ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'}`}>{trend}</span>
			</div>
			<div>
				<h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
				<h2 className="text-3xl font-bold text-gray-900">{value}</h2>
			</div>
		</div>
	);
}
