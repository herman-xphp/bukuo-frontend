import { writable, derived } from 'svelte/store';
import type { Product } from '$lib/types';

export interface CartItem {
    product: Product;
    quantity: number;
}

function createPosStore() {
    const { subscribe, update, set } = writable<CartItem[]>([]);

    return {
        subscribe,
        addToCart: (product: Product) => update(items => {
            const existing = items.find(i => i.product.id === product.id);
            if (existing) {
                return items.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...items, { product, quantity: 1 }];
        }),
        removeFromCart: (productId: string) => update(items => items.filter(i => i.product.id !== productId)),
        updateQuantity: (productId: string, quantity: number) => update(items => {
            if (quantity <= 0) return items.filter(i => i.product.id !== productId);
            return items.map(i => i.product.id === productId ? { ...i, quantity } : i);
        }),
        clear: () => set([])
    };
}

export const cart = createPosStore();

export const cartTotals = derived(cart, ($cart) => {
    const subtotal = $cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = 0; // standard tax logic can be added here
    const total = subtotal + tax;
    
    return {
        subtotal,
        tax,
        total,
        itemCount: $cart.reduce((sum, item) => sum + item.quantity, 0)
    };
});
