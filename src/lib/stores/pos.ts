import { writable, derived } from 'svelte/store';
import type { Product } from '$lib/types';

export interface CartItem {
    product: Product;
    quantity: number;
}

function createPosStore() {
    // Store content: Items, Tax% (default 0), Discount% (default 0)
    	const { subscribe, update, set } = writable<{ 
		items: CartItem[], 
		taxPercentage: number, 
		discount: {
			id: string | null;
			type: 'PERCENTAGE' | 'FIXED';
			value: number;
		}
	}>({
		items: [],
		taxPercentage: 0,
		discount: {
			id: null,
			type: 'PERCENTAGE',
			value: 0
		}
	});

	return {
		subscribe,
		addToCart: (product: Product) => update(state => {
			const existing = state.items.find(i => i.product.id === product.id);
			if (existing) {
				return { 
					...state, 
					items: state.items.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) 
				};
			}
			return { ...state, items: [...state.items, { product, quantity: 1 }] };
		}),
		removeFromCart: (productId: string) => update(state => ({
			...state,
			items: state.items.filter(i => i.product.id !== productId)
		})),
		updateQuantity: (productId: string, quantity: number) => update(state => {
			if (quantity <= 0) return { ...state, items: state.items.filter(i => i.product.id !== productId) };
			return { 
				...state, 
				items: state.items.map(i => i.product.id === productId ? { ...i, quantity } : i) 
			};
		}),
		setTaxPercentage: (pct: number) => update(state => ({ ...state, taxPercentage: pct })),
		setDiscount: (id: string | null, type: 'PERCENTAGE' | 'FIXED', value: number) => update(state => ({ 
			...state, 
			discount: { id, type, value } 
		})),
		clear: () => set({ 
			items: [], 
			taxPercentage: 0, 
			discount: { id: null, type: 'PERCENTAGE', value: 0 } 
		})
	};
}

export const cart = createPosStore();

export const cartTotals = derived(cart, ($cart) => {
	// 1. Calculate Raw Subtotal (Sum of Item Price * Qty)
	const rawSubtotal = $cart.items.reduce((sum, item) => sum + (parseFloat(item.product.sales_price) * item.quantity), 0);
	
	// 2. Calculate Discount Amount
	let discountAmount = 0;
	if ($cart.discount.type === 'PERCENTAGE') {
		discountAmount = rawSubtotal * ($cart.discount.value / 100);
	} else {
		discountAmount = $cart.discount.value;
	}

	// Ensure discount doesn't exceed subtotal
	if (discountAmount > rawSubtotal) {
		discountAmount = rawSubtotal;
	}
	
	// 3. Calculate Taxable Amount
	const taxableAmount = rawSubtotal - discountAmount;
	
	// 4. Calculate Tax Amount (based on Taxable Amount)
	const taxAmount = taxableAmount * ($cart.taxPercentage / 100);
	
	// 5. Total
	const total = taxableAmount + taxAmount;
	
	return {
		subtotal: rawSubtotal,
		discount: $cart.discount,
		discountAmount,
		taxPercentage: $cart.taxPercentage,
		taxAmount,
		total,
		itemCount: $cart.items.reduce((sum, item) => sum + item.quantity, 0)
	};
});
