<script lang="ts">
    import { Button } from '$lib/components/ui/button';
    import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '$lib/components/ui/dialog';
    import { Loader2 } from 'lucide-svelte';

    let { 
        open = $bindable(false), 
        title = 'Are you sure?', 
        description = 'This action cannot be undone.', 
        confirmText = 'Confirm',
        cancelText = 'Cancel',
        variant = 'default', // default | destructive
        loading = false,
        onConfirm 
    } = $props();
</script>

<Dialog bind:open>
    <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
                {description}
            </DialogDescription>
        </DialogHeader>
        <DialogFooter>
            <Button variant="outline" onclick={() => open = false} disabled={loading}>{cancelText}</Button>
            <Button variant={variant as "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"} onclick={onConfirm} disabled={loading}>
                {#if loading}
                    <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                {/if}
                {confirmText}
            </Button>
        </DialogFooter>
    </DialogContent>
</Dialog>
