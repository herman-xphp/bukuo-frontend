<script lang="ts">
    import { contactsService } from '$lib/services/modules';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { Label } from '$lib/components/ui/label';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table';
    import { Badge } from '$lib/components/ui/badge';
    import { Loader2, Plus, Pencil, Trash2, Search, Filter } from 'lucide-svelte';
    import { slide } from 'svelte/transition';
    import { toast } from 'svelte-sonner';
    import ConfirmationModal from '$lib/components/ui/ConfirmationModal.svelte';
    import type { Contact } from '$lib/types';

    let contacts: Contact[] = $state([]);
    let loading = $state(true);
    let error = $state('');
    let showModal = $state(false);
    let saving = $state(false);
    let searchQuery = $state('');
    let filterType = $state('ALL'); // ALL, CUSTOMER, SUPPLIER

    let formData: Partial<Contact> = $state({
        name: '',
        type: 'CUSTOMER',
        email: '',
        phone: '',
        address: ''
    });

    let isEditing = $state(false);
    
    // Delete state
    let showDeleteModal = $state(false);
    let deleteTargetId = $state('');
    let deleting = $state(false);

    onMount(loadContacts);

    async function loadContacts() {
        loading = true;
        try {
            const res = await contactsService.list();
            // Handle Paginated Response
            if (res && res.data) {
                if (Array.isArray(res.data)) {
                    contacts = res.data;
                } else if (Array.isArray((res.data as any).items)) {
                    contacts = (res.data as any).items;
                } else {
                    contacts = [];
                }
            } else {
                contacts = [];
            }
        } catch (err: any) {
            error = err.message || 'Failed to load contacts';
            contacts = [];
        } finally {
            loading = false;
        }
    }

    async function handleSubmit() {
        saving = true;
        try {
            if (isEditing) {
                await contactsService.update(formData.id!, formData);
                toast.success('Contact updated successfully');
            } else {
                await contactsService.create(formData);
                toast.success('Contact created successfully');
            }
            showModal = false;
            resetForm();
            await loadContacts();
        } catch (err: any) {
             toast.error(err.message || 'Operation failed');
        } finally {
            saving = false;
        }
    }

    function requestDelete(id: string) {
        deleteTargetId = id;
        showDeleteModal = true;
    }

    async function confirmDelete() {
        if (!deleteTargetId) return;
        deleting = true;
        try {
            await contactsService.delete(deleteTargetId);
            toast.success('Contact deleted successfully');
            await loadContacts();
            showDeleteModal = false;
        } catch (err: any) {
             toast.error(err.message || 'Delete failed');
        } finally {
            deleting = false;
        }
    }

    function openEdit(contact: any) {
        formData = { ...contact };
        isEditing = true;
        showModal = true;
    }

    function resetForm() {
        formData = { id: '', name: '', type: 'CUSTOMER', email: '', phone: '', address: '' };
        isEditing = false;
    }


    const filteredContacts = $derived(contacts.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              c.email?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = filterType === 'ALL' || c.type === filterType;
        return matchesSearch && matchesType;
    }));
</script>

<div class="space-y-6">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h2 class="text-3xl font-bold tracking-tight">Contacts</h2>
            <p class="text-muted-foreground">Manage customers and suppliers</p>
        </div>
        <Button onclick={() => { resetForm(); showModal = true; }} class="w-full sm:w-auto gap-2">
            <Plus size={16} /> Add Contact
        </Button>
    </div>

    <div class="flex flex-col sm:flex-row gap-4">
        <div class="relative flex-1">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search contacts..." class="pl-8" bind:value={searchQuery} />
        </div>
        <select class="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" bind:value={filterType}>
            <option value="ALL">All Types</option>
            <option value="CUSTOMER">Customers</option>
            <option value="SUPPLIER">Suppliers</option>
        </select>
    </div>

    <Card>
        <CardContent class="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead class="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {#if loading}
                        <TableRow>
                            <TableCell colspan="5" class="h-24 text-center">
                                <Loader2 class="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                            </TableCell>
                        </TableRow>
                    {:else if filteredContacts.length === 0}
                         <TableRow>
                            <TableCell colspan="5" class="h-48">
                                <div class="flex flex-col items-center justify-center py-8 text-center">
                                    <div class="mb-4 rounded-full bg-muted p-4">
                                        <Filter class="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <h3 class="font-semibold text-foreground mb-1">No contacts yet</h3>
                                    <p class="text-sm text-muted-foreground mb-4">Add your first customer or supplier.</p>
                                    <Button size="sm" onclick={() => { resetForm(); showModal = true; }}>
                                        <Plus size={14} class="mr-1" /> Add Contact
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    {:else}
                        {#each filteredContacts as contact (contact.id)}
                            <TableRow>
                                <TableCell class="font-medium">{contact.name}</TableCell>
                                <TableCell>
                                    <Badge variant={contact.type === 'CUSTOMER' ? 'default' : 'secondary'}>
                                        {contact.type}
                                    </Badge>
                                </TableCell>
                                <TableCell>{contact.email || '-'}</TableCell>
                                <TableCell>{contact.phone || '-'}</TableCell>
                                <TableCell class="text-right">
                                    <div class="flex justify-end gap-2">
                                        <Button variant="ghost" size="icon" onclick={() => openEdit(contact)}>
                                            <Pencil size={16} />
                                        </Button>
                                        <Button variant="ghost" size="icon" class="text-destructive hover:bg-destructive/10" onclick={() => requestDelete(contact.id)}>
                                            <Trash2 size={16} />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        {/each}
                    {/if}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
</div>

{#if showModal}
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" transition:slide>
        <Card class="w-full max-w-md shadow-lg">
            <CardHeader>
                <CardTitle>{isEditing ? 'Edit Contact' : 'New Contact'}</CardTitle>
                <CardDescription>Enter contact details below.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }} class="space-y-4">
                    <div class="grid gap-2">
                        <Label>Name</Label>
                        <Input bind:value={formData.name} required placeholder="Company or Person Name" />
                    </div>
                    <div class="grid gap-2">
                        <Label>Type</Label>
                        <select class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" bind:value={formData.type}>
                            <option value="CUSTOMER">Customer</option>
                            <option value="SUPPLIER">Supplier</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="grid gap-2">
                             <Label>Email</Label>
                             <Input type="email" bind:value={formData.email} placeholder="Email address" />
                        </div>
                         <div class="grid gap-2">
                             <Label>Phone</Label>
                             <Input bind:value={formData.phone} placeholder="Phone number" />
                        </div>
                    </div>
                     <div class="grid gap-2">
                         <Label>Address</Label>
                         <Input bind:value={formData.address} placeholder="Street address" />
                    </div>
                    
                    <div class="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onclick={() => showModal = false}>Cancel</Button>
                        <Button type="submit" disabled={saving}>
                            {#if saving}
                                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                            {/if}
                            {isEditing ? 'Update' : 'Create'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    </div>
{/if}

<ConfirmationModal 
    bind:open={showDeleteModal}
    title="Delete Contact"
    description="Are you sure you want to delete this contact? This action cannot be undone."
    confirmText="Delete"
    variant="destructive"
    loading={deleting}
    onConfirm={confirmDelete}
/>
