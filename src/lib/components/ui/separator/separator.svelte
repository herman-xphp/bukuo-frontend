<script lang="ts">
  import { cn } from "$lib/utils";

  let { class: className = undefined, orientation = "horizontal" as "horizontal" | "vertical", ...rest } = $props();

</script>

<div
  role="separator"
  aria-orientation={orientation}
  class={cn(
    "shrink-0 bg-border",
    orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
    className
  )}
  {...rest}
></div>

