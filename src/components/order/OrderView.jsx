import { useState } from 'react';
const OrderView = () => {
	const [orders, setOrders] = useState([
		{ id: '1024', table: '4', items: '2x Burger, 1x Fries', total: '$24.50', status: 'Preparing' },
		{ id: '1025', table: 'Takeaway', items: '1x Pasta, 1x Salad', total: '$18.00', status: 'Pending' },
		{ id: '1026', table: '12', items: '3x Steak, 3x Wine', total: '$145.00', status: 'Ready' },
	]);

	const getStatusColor = (status) => {
		switch (status) {
			case 'Preparing':
				return 'bg-yellow-100 text-yellow-800';
			case 'Ready':
				return 'bg-green-100 text-green-800';
			default:
				return 'bg-gray-100 text-gray-800';
		}
	};

	return (
		<div className="bg-white rounded-xl shadow-sm border border-gray-200">
			<div className="p-6 border-b border-gray-200 flex justify-between items-center">
				<h2 className="text-xl font-semibold text-gray-800">Live Orders</h2>
				<button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">+ New Order</button>
			</div>
			<div className="overflow-x-auto">
				<table className="w-full text-left border-collapse">
					<thead>
						<tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
							<th className="p-4 font-medium">Order ID</th>
							<th className="p-4 font-medium">Table/Type</th>
							<th className="p-4 font-medium">Items</th>
							<th className="p-4 font-medium">Total</th>
							<th className="p-4 font-medium">Status</th>
							<th className="p-4 font-medium">Action</th>
						</tr>
					</thead>
					<tbody className="text-sm divide-y divide-gray-200">
						{orders.map((order) => (
							<tr key={order.id} className="hover:bg-gray-50">
								<td className="p-4 font-medium text-gray-900">#{order.id}</td>
								<td className="p-4 text-gray-600">{order.table}</td>
								<td className="p-4 text-gray-600">{order.items}</td>
								<td className="p-4 font-medium text-gray-900">{order.total}</td>
								<td className="p-4">
									<span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>{order.status}</span>
								</td>
								<td className="p-4">
									<button className="text-indigo-600 hover:text-indigo-800 font-medium">Update</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
};

export default OrderView;
