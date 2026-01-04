<script lang="ts">
    import { cn } from "$lib/utils";

    interface Tab {
        id: string;
        label: string;
        icon?: any;
    }

    interface Props {
        tabs: Tab[];
        activeTab: string;
        onChange: (id: string) => void;
        class?: string;
    }

    let { tabs, activeTab, onChange, class: className }: Props = $props();
</script>

<div class={cn("flex space-x-1 rounded-xl bg-muted p-1", className)}>
    {#each tabs as tab}
        <button
            onclick={() => onChange(tab.id)}
            class={cn(
                "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
                activeTab === tab.id 
                    ? "bg-background text-foreground shadow-sm" 
                    : "text-muted-foreground hover:bg-background/50 hover:text-foreground"
            )}
        >
            {#if tab.icon}
                <tab.icon size={16} />
            {/if}
            {tab.label}
        </button>
    {/each}
</div>
