<script lang="ts">
    import { Button } from '$lib/components/ui/button';
    import { Delete, Eraser } from 'lucide-svelte';
    import { onMount, onDestroy } from 'svelte';

    let { 
        value = $bindable(''), 
        max = 999999999 
    } = $props();

    const presets = [10000, 20000, 50000, 100000];

    function append(char: string) {
        if (char === '000' && value === '') return;
        if (value.length > 12) return; // Prevent too long
        value += char;
    }

    function backspace() {
        value = value.slice(0, -1);
    }

    function clear() {
        value = '';
    }

    function setAmount(amount: number) {
        value = amount.toString();
    }

    // Keyboard support
    function handleKeydown(e: KeyboardEvent) {
        // Only handle if no other input is focused
        const activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
            // Allow default behavior for actual inputs, but we want to capture for numpad
            // Check if this is the cash-input (readonly)
            if ((activeEl as HTMLInputElement).id !== 'cash-input') return;
        }
        
        if (e.key >= '0' && e.key <= '9') {
            e.preventDefault();
            append(e.key);
        } else if (e.key === 'Backspace') {
            e.preventDefault();
            backspace();
        } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
            if (e.key === 'Escape' || (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey)) {
                e.preventDefault();
                clear();
            }
        }
    }

    onMount(() => {
        window.addEventListener('keydown', handleKeydown);
    });

    onDestroy(() => {
        window.removeEventListener('keydown', handleKeydown);
    });
</script>

<div class="grid grid-cols-4 gap-2">
    <!-- Presets (Row 1) -->
    <div class="col-span-4 flex gap-2 mb-2">
        {#each presets as amount}
            <Button variant="outline" size="sm" class="flex-1 text-xs font-mono" onclick={() => setAmount(amount)}>
                {(amount / 1000)}k
            </Button>
        {/each}
    </div>

    <!-- Numpad 7 8 9 C (Row 2) -->
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('7')}>7</Button>
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('8')}>8</Button>
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('9')}>9</Button>
    <Button variant="destructive" class="h-14 border-destructive/20 bg-red-100 text-destructive hover:bg-red-200" onclick={clear}>C</Button>

    <!-- Numpad 4 5 6 DEL (Row 3) -->
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('4')}>4</Button>
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('5')}>5</Button>
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('6')}>6</Button>
    <Button variant="outline" class="h-full text-xl font-bold row-span-2" onclick={backspace}>⌫</Button>

    <!-- Numpad 1 2 3 (Row 4) -->
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('1')}>1</Button>
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('2')}>2</Button>
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('3')}>3</Button>
    
    <!-- Numpad 0 00 000 (Row 5 - DEL takes up right column) -->
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('0')}>0</Button>
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('00')}>00</Button>
    <Button variant="outline" class="h-14 text-xl font-bold" onclick={() => append('000')}>000</Button>
</div>
