import React from 'react';
import { useState } from 'react';

export default function InventoryView() {
	// In a real app, you would fetch this from Laravel: fetch('http://localhost:8000/api/inventory')
	const [inventory, setInventory] = useState([
		{ id: 1, name: 'Ground Beef', category: 'Meat', stock: 12, unit: 'kg', status: 'Good' },
		{ id: 2, name: 'Burger Buns', category: 'Bakery', stock: 15, unit: 'packs', status: 'Low Stock' },
		{ id: 3, name: 'Tomatoes', category: 'Produce', stock: 4, unit: 'kg', status: 'Critical' },
	]);

	const getStockColor = (status) => {
		switch (status) {
			case 'Low Stock':
				return 'text-yellow-600 bg-yellow-50';
			case 'Critical':
				return 'text-red-600 bg-red-50';
			default:
				return 'text-green-600 bg-green-50';
		}
	};

	return (
		<div className="bg-white rounded-xl shadow-sm border border-gray-200">
			<div className="p-6 border-b border-gray-200 flex justify-between items-center">
				<h2 className="text-xl font-semibold text-gray-800">Inventory Management</h2>
				<button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">+ Add Item</button>
			</div>
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 bg-gray-50 border-b border-gray-200">
				{/* Quick Stats Cards */}
				<div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm text-center">
					<p className="text-sm text-gray-500 font-medium">Total Items</p>
					<p className="text-2xl font-bold text-gray-900 mt-1">128</p>
				</div>
				<div className="bg-white p-4 rounded-lg border border-red-100 shadow-sm text-center">
					<p className="text-sm text-red-500 font-medium">Items Low on Stock</p>
					<p className="text-2xl font-bold text-red-600 mt-1">14</p>
				</div>
				<div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm text-center">
					<p className="text-sm text-gray-500 font-medium">Pending Deliveries</p>
					<p className="text-2xl font-bold text-gray-900 mt-1">3</p>
				</div>
			</div>
			<div className="overflow-x-auto">
				<table className="w-full text-left border-collapse">
					<thead>
						<tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
							<th className="p-4 font-medium">Item Name</th>
							<th className="p-4 font-medium">Category</th>
							<th className="p-4 font-medium">In Stock</th>
							<th className="p-4 font-medium">Status</th>
							<th className="p-4 font-medium">Action</th>
						</tr>
					</thead>
					<tbody className="text-sm divide-y divide-gray-200">
						{inventory.map((item) => (
							<tr key={item.id} className="hover:bg-gray-50">
								<td className="p-4 font-medium text-gray-900">{item.name}</td>
								<td className="p-4 text-gray-600">{item.category}</td>
								<td className="p-4 text-gray-600">
									{item.stock} {item.unit}
								</td>
								<td className="p-4">
									<span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStockColor(item.status)}`}>{item.status}</span>
								</td>
								<td className="p-4">
									<button className="text-indigo-600 hover:text-indigo-800 font-medium mr-3">Edit</button>
									<button className="text-gray-400 hover:text-gray-600">Restock</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
