<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';

	type $$Props = DialogPrimitive.RootProps;

	export let open: $$Props['open'] = false;
</script>

<DialogPrimitive.Root bind:open {...$$restProps}>
	<slot />
</DialogPrimitive.Root>
