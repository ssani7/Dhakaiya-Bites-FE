import { useState, useRef, useEffect } from 'react';
import { Trash2, ShoppingBag, Search, Plus, Minus, Tag, Keyboard } from 'lucide-react';

export default function OrderEntry() {
	// --- 1. DUMMY DATA ---
	const menuItems = [
		{ id: 1, name: 'Classic Burger', price: 12.5, category: 'Mains' },
		{ id: 2, name: 'Cheese Pizza', price: 14.0, category: 'Mains' },
		{ id: 3, name: 'Caesar Salad', price: 9.0, category: 'Starters' },
		{ id: 4, name: 'French Fries', price: 4.5, category: 'Sides' },
		{ id: 5, name: 'Coca Cola', price: 2.5, category: 'Drinks' },
		{ id: 6, name: 'Craft Beer', price: 6.0, category: 'Drinks' },
	];

	// --- 2. STATE ---
	const [cart, setCart] = useState([]);
	const [tableNumber, setTableNumber] = useState('');
	const [searchQuery, setSearchQuery] = useState('');

	const [discount, setDiscount] = useState({ type: 'none', value: 0 });
	const [customDiscountValue, setCustomDiscountValue] = useState('');
	const [customDiscountType, setCustomDiscountType] = useState('percent');
	const [isSubmitting, setIsSubmitting] = useState(false);

	// --- 3. REFS (For Keyboard Control) ---
	const searchInputRef = useRef(null);
	const orderSubmitRef = useRef(null);

	// --- 4. FILTERING ---
	const filteredMenu = menuItems.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.category.toLowerCase().includes(searchQuery.toLowerCase()));

	// --- 5. CART OPERATIONS ---
	const addToCart = (item) => {
		const existingItem = cart.find((cartItem) => cartItem.id === item.id);
		if (existingItem) {
			setCart(cart.map((cartItem) => (cartItem.id === item.id ? { ...cartItem, quantity: parseInt(cartItem.quantity || 0) + 1 } : cartItem)));
		} else {
			setCart([...cart, { ...item, quantity: 1 }]);
		}
	};

	const decreaseQuantity = (id) => {
		const existingItem = cart.find((cartItem) => cartItem.id === id);
		if (existingItem.quantity === 1 || existingItem.quantity === '') {
			removeFromCart(id);
		} else {
			setCart(cart.map((cartItem) => (cartItem.id === id ? { ...cartItem, quantity: parseInt(cartItem.quantity) - 1 } : cartItem)));
		}
	};

	const removeFromCart = (id) => {
		setCart(cart.filter((item) => item.id !== id));
	};

	const handleQuantityChange = (id, value) => {
		// Allow the input to be temporarily empty while the user is typing
		if (value === '') {
			setCart(cart.map((cartItem) => (cartItem.id === id ? { ...cartItem, quantity: '' } : cartItem)));
			return;
		}

		const newQuantity = parseInt(value, 10);
		if (isNaN(newQuantity) || newQuantity < 0) return;

		if (newQuantity === 0) {
			removeFromCart(id);
			return;
		}

		setCart(cart.map((cartItem) => (cartItem.id === id ? { ...cartItem, quantity: newQuantity } : cartItem)));
	};

	const handleQuantityBlur = (id, currentQuantity) => {
		if (currentQuantity === '' || currentQuantity < 1) {
			setCart(cart.map((cartItem) => (cartItem.id === id ? { ...cartItem, quantity: 1 } : cartItem)));
		}
	};

	// --- 6. CALCULATIONS ---
	// Treat empty string quantity as 0 so math doesn't break while typing
	const subtotal = cart.reduce((total, item) => total + item.price * (parseInt(item.quantity) || 0), 0);
	const discountAmount = discount.type === 'percent' ? subtotal * (discount.value / 100) : discount.type === 'fixed' ? discount.value : 0;
	const total = Math.max(0, subtotal - discountAmount).toFixed(2);

	// --- 7. DISCOUNTS ---
	const applyDiscount = (type, value) => {
		if (discount.type === type && discount.value === value) {
			setDiscount({ type: 'none', value: 0 });
		} else {
			setDiscount({ type, value });
		}
	};

	const applyCustomDiscount = () => {
		const val = parseFloat(customDiscountValue);
		if (!isNaN(val) && val > 0) {
			setDiscount({ type: customDiscountType, value: val });
		}
	};

	// Clear discount if cart is emptied
	if (cart.length === 0 && discount.type !== 'none') {
		setDiscount({ type: 'none', value: 0 });
	}

	// --- 8. SUBMIT HANDLER ---
	const handleSubmitOrder = async () => {
		if (cart.length === 0) return alert('Cannot submit an empty order.');
		if (!tableNumber) return alert('Please enter a table number.');

		setIsSubmitting(true);

		const orderPayload = {
			table_number: tableNumber,
			items: cart,
			subtotal: subtotal.toFixed(2),
			discount: discountAmount.toFixed(2),
			total: total,
		};

		try {
			const response = await fetch('http://localhost:8000/api/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify(orderPayload),
			});

			if (response.ok) {
				alert('Order submitted successfully!');
				setCart([]);
				setTableNumber('');
				setDiscount({ type: 'none', value: 0 });
				setCustomDiscountValue('');
				searchInputRef.current?.focus(); // Return focus to search for next order
			} else {
				const errorData = await response.json();
				alert('Failed to submit order: ' + (errorData.message || 'Unknown error'));
			}
		} catch (error) {
			console.error('Network error:', error);
			alert('Could not connect to the server. Is Laravel running?');
		} finally {
			setIsSubmitting(false);
		}
	};

	// --- 9. KEYBOARD EFFECTS ---
	useEffect(() => {
		orderSubmitRef.current = handleSubmitOrder;
	}, [handleSubmitOrder]);

	useEffect(() => {
		const handleGlobalKeyDown = (e) => {
			// Focus search when pressing '/' (unless already typing in an input)
			if (e.key === '/' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT') {
				e.preventDefault();
				searchInputRef.current?.focus();
			}
			// Submit order on Ctrl + Enter
			if (e.ctrlKey && e.key === 'Enter') {
				e.preventDefault();
				orderSubmitRef.current();
			}
		};

		window.addEventListener('keydown', handleGlobalKeyDown);
		return () => window.removeEventListener('keydown', handleGlobalKeyDown);
	}, []);

	const handleSearchKeyDown = (e) => {
		if (e.key === 'Enter' && filteredMenu.length > 0) {
			e.preventDefault();
			addToCart(filteredMenu[0]); // Automatically add the top result
			setSearchQuery(''); // Clear search
		}
	};

	// --- 10. RENDER ---
	return (
		<div className="flex h-full flex-col md:flex-row p-6 gap-6 outline-none">
			{/* Left Column: Menu & Search */}
			<div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
					<div className="flex items-center gap-2">
						<h2 className="text-lg font-bold text-gray-800">Menu</h2>
						<div className="hidden md:flex items-center text-xs text-gray-400 bg-white px-2 py-1 border border-gray-200 rounded-md">
							<Keyboard className="w-3 h-3 mr-1" /> Press <strong className="mx-1">/</strong> to search
						</div>
					</div>

					<div className="relative w-64">
						<Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
						<input
							ref={searchInputRef}
							autoFocus
							type="text"
							placeholder="Search items... (Press Enter to add)"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							onKeyDown={handleSearchKeyDown}
							className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
						/>
					</div>
				</div>

				<div className="p-4 overflow-y-auto grid grid-cols-2 lg:grid-cols-3 gap-4 content-start">
					{filteredMenu.length > 0 ? (
						filteredMenu.map((item, index) => (
							<button
								key={item.id}
								onClick={() => addToCart(item)}
								className={`p-4 border rounded-lg text-left transition-all active:scale-95 flex flex-col justify-between h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
									searchQuery && index === 0 ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-indigo-500 hover:shadow-md bg-white'
								}`}>
								<div>
									<div className="text-xs font-semibold text-indigo-500 mb-1 uppercase tracking-wider">{item.category}</div>
									<div className="font-bold text-gray-800 leading-tight mb-2">{item.name}</div>
								</div>
								<div className="text-gray-600 font-medium">${item.price.toFixed(2)}</div>
							</button>
						))
					) : (
						<div className="col-span-full text-center text-gray-400 py-10">No items match your search.</div>
					)}
				</div>
			</div>

			{/* Right Column: Order Ticket */}
			<div className="w-full md:w-96 flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
				<div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
					<h2 className="text-lg font-bold text-gray-800 flex items-center">
						<ShoppingBag className="w-5 h-5 mr-2 text-indigo-600" />
						Current Order
					</h2>
					<input
						type="text"
						placeholder="Table #"
						value={tableNumber}
						onChange={(e) => setTableNumber(e.target.value)}
						className="w-24 px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 font-bold text-center transition-all"
					/>
				</div>

				{/* Cart Items List */}
				<div className="flex-1 overflow-y-auto p-4 space-y-4">
					{cart.length === 0 ? (
						<div className="text-center text-gray-400 mt-10 flex flex-col items-center">
							<ShoppingBag className="w-12 h-12 text-gray-200 mb-3" />
							<p>No items added yet.</p>
						</div>
					) : (
						cart.map((item) => (
							<div key={item.id} className="flex justify-between items-center border-b border-gray-100 pb-3">
								<div className="flex-1 pr-2">
									<div className="font-bold text-gray-800">{item.name}</div>
									<div className="text-sm text-gray-500">${item.price.toFixed(2)}</div>
								</div>

								{/* Editable Quantity Controls */}
								<div className="flex items-center space-x-1 bg-gray-50 border border-gray-200 rounded-lg px-1 py-1 mr-2">
									<button
										onClick={() => decreaseQuantity(item.id)}
										className="p-1 hover:text-indigo-600 hover:bg-white rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
										<Minus className="w-4 h-4" />
									</button>

									<input
										type="number"
										value={item.quantity}
										onChange={(e) => handleQuantityChange(item.id, e.target.value)}
										onBlur={() => handleQuantityBlur(item.id, item.quantity)}
										onFocus={(e) => e.target.select()}
										className="font-bold w-10 text-center text-sm outline-none focus:ring-2 focus:ring-indigo-500 rounded bg-white py-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
									/>

									<button onClick={() => addToCart(item)} className="p-1 hover:text-indigo-600 hover:bg-white rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
										<Plus className="w-4 h-4" />
									</button>
								</div>

								<div className="font-bold text-gray-800 w-16 text-right">${(item.price * (parseInt(item.quantity) || 0)).toFixed(2)}</div>
								<button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 p-2 ml-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-md">
									<Trash2 className="w-4 h-4" />
								</button>
							</div>
						))
					)}
				</div>

				{/* Discounts & Totals Area */}
				<div className="bg-gray-50 border-t border-gray-200">
					<div className="px-4 pt-4 pb-4 border-b border-gray-200 border-dashed">
						<div className="flex justify-between items-center mb-2">
							<div className="flex items-center text-sm font-medium text-gray-600">
								<Tag className="w-4 h-4 mr-1" /> Discount
							</div>
							{discount.type !== 'none' && (
								<button
									onClick={() => setDiscount({ type: 'none', value: 0 })}
									className="text-xs text-red-500 hover:text-red-700 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded px-1">
									Remove Discount
								</button>
							)}
						</div>

						<div className="flex gap-2 mb-3">
							{[
								{ type: 'percent', val: 10, label: '10% Off' },
								{ type: 'percent', val: 20, label: '20% Off' },
								{ type: 'fixed', val: 5, label: '$5 Off' },
							].map((d) => (
								<button
									key={d.label}
									onClick={() => applyDiscount(d.type, d.val)}
									className={`flex-1 py-1.5 rounded-md text-sm font-medium border focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors ${
										discount.type === d.type && discount.value === d.val ? 'bg-indigo-100 border-indigo-300 text-indigo-700' : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-100'
									}`}>
									{d.label}
								</button>
							))}
						</div>

						<div className="flex items-center gap-2">
							<select
								value={customDiscountType}
								onChange={(e) => setCustomDiscountType(e.target.value)}
								className="border border-gray-300 rounded-md text-sm py-1.5 px-2 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white">
								<option value="percent">%</option>
								<option value="fixed">$</option>
							</select>
							<input
								type="number"
								placeholder="Custom amount..."
								value={customDiscountValue}
								onChange={(e) => setCustomDiscountValue(e.target.value)}
								onKeyDown={(e) => e.key === 'Enter' && applyCustomDiscount()}
								className="flex-1 border border-gray-300 rounded-md text-sm py-1.5 px-3 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
								min="0"
								step="0.01"
							/>
							<button
								onClick={applyCustomDiscount}
								disabled={!customDiscountValue}
								className="bg-gray-800 disabled:bg-gray-400 text-white text-sm font-medium py-1.5 px-4 rounded-md hover:bg-gray-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-800">
								Apply
							</button>
						</div>
					</div>

					<div className="p-4">
						<div className="space-y-1 mb-3 text-sm">
							<div className="flex justify-between text-gray-600">
								<span>Subtotal</span>
								<span>${subtotal.toFixed(2)}</span>
							</div>
							{discountAmount > 0 && (
								<div className="flex justify-between text-green-600 font-medium">
									<span>Discount ({discount.type === 'percent' ? `${discount.value}%` : `$${discount.value}`})</span>
									<span>-${discountAmount.toFixed(2)}</span>
								</div>
							)}
						</div>

						<div className="flex justify-between items-center mb-4 text-2xl font-black text-gray-900">
							<span>Total</span>
							<span>${total}</span>
						</div>

						<button
							onClick={handleSubmitOrder}
							disabled={isSubmitting || cart.length === 0}
							className={`w-full py-3.5 rounded-lg font-bold text-white shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 ${
								isSubmitting || cart.length === 0 ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-md'
							}`}>
							{isSubmitting ? 'Sending...' : 'Send to Kitchen'}
							{!isSubmitting && cart.length > 0 && <span className="bg-indigo-800 text-indigo-100 text-xs px-2 py-1 rounded ml-2 hidden sm:inline-block border border-indigo-500">Ctrl+Enter</span>}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
