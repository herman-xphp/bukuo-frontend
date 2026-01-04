import { writable } from 'svelte/store';
import { browser } from '$app/environment';

const STORE_KEY = 'app_lock_state';

interface LockState {
    isLocked: boolean;
    lastActivity: number;
}

const initialState: LockState = {
    isLocked: false,
    lastActivity: Date.now()
};

function createLockStore() {
    const stored = browser ? localStorage.getItem(STORE_KEY) : null;
    const data = stored ? JSON.parse(stored) : initialState;

    const { subscribe, set, update } = writable<LockState>(data);

    return {
        subscribe,
        setLocked: (locked: boolean) => {
            update(s => {
                const newState = { ...s, isLocked: locked };
                if (browser) localStorage.setItem(STORE_KEY, JSON.stringify(newState));
                return newState;
            });
        },
        updateActivity: () => {
            update(s => {
                // Don't update activity if already locked (to prevent accidental wake/unlock logic if we had any)
                if (s.isLocked) return s;
                
                const newState = { ...s, lastActivity: Date.now() };
                if (browser) localStorage.setItem(STORE_KEY, JSON.stringify(newState));
                return newState;
            });
        },
        reset: () => {
             const newState = { isLocked: false, lastActivity: Date.now() };
             if (browser) localStorage.setItem(STORE_KEY, JSON.stringify(newState));
             set(newState);
        }
    };
}

export const lockStore = createLockStore();
