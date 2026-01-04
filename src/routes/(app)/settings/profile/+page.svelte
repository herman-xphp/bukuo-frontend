<script lang="ts">
	import { authState } from '$lib/stores/auth.svelte';
	import { authService } from '$lib/services/auth';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { Separator } from '$lib/components/ui/separator';
	import { toast } from 'svelte-sonner';
	import { Loader2, User as UserIcon, Lock, Save, Eye, EyeOff, Camera, Upload } from 'lucide-svelte';

	const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

	let loading = $state(false);
	let passwordLoading = $state(false);
	let uploadLoading = $state(false);
	let showOldPassword = $state(false);
	let showNewPassword = $state(false);

	// Profile form
	let profileData = $state({
		name: authState.user?.name || ''
	});

	// Password form
	let passwordData = $state({
		oldPassword: '',
		newPassword: '',
		confirmPassword: ''
	});

	function getInitials(name: string) {
		return name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}

	function getRoleBadgeVariant(role: string): "default" | "secondary" | "destructive" | "outline" {
		switch (role) {
			case 'OWNER': return 'destructive';
			case 'ADMIN': return 'default';
			case 'CASHIER': return 'outline';
			default: return 'secondary';
		}
	}

	function getProfilePictureUrl(url: string | undefined) {
		if (!url) return null;
		if (url.startsWith('http')) return url;
		return `${API_URL}${url}`;
	}

	async function handleFileUpload(e: Event) {
		const target = e.target as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;

		// Validate file type
		if (!file.type.startsWith('image/')) {
			toast.error('Please select an image file');
			return;
		}

		// Validate file size (max 2MB)
		if (file.size > 2 * 1024 * 1024) {
			toast.error('Image size must be less than 2MB');
			return;
		}

		uploadLoading = true;
		try {
			// Upload file
			const formData = new FormData();
			formData.append('file', file);

			const token = localStorage.getItem('token');
			const uploadRes = await fetch(`${API_URL}/api/upload`, {
				method: 'POST',
				headers: {
					'Authorization': `Bearer ${token}`
				},
				body: formData
			});

			const uploadData = await uploadRes.json();
			
			if (!uploadRes.ok) {
				throw new Error(uploadData.error || 'Failed to upload image');
			}

			const imageUrl = uploadData.url;
			
			if (!imageUrl) {
				throw new Error('No image URL returned');
			}

			// Update profile with new picture
			await authService.updateProfile({ profile_picture: imageUrl });
			if (authState.user) authState.user = { ...authState.user, profile_picture: imageUrl };
			toast.success('Profile picture updated!');
		} catch (err: any) {
			console.error('Upload error:', err);
			toast.error(err.message || 'Failed to upload image');
		} finally {
			uploadLoading = false;
		}
	}

	async function handleUpdateProfile(e: Event) {
		e.preventDefault();
		if (!profileData.name.trim()) {
			toast.error('Name is required');
			return;
		}
		
		loading = true;
		try {
			const res = await authService.updateProfile({ name: profileData.name });
			if (authState.user) authState.user = { ...authState.user, name: profileData.name };
			toast.success('Profile updated successfully');
		} catch (err: any) {
			toast.error(err.message || 'Failed to update profile');
		} finally {
			loading = false;
		}
	}

	async function handleChangePassword(e: Event) {
		e.preventDefault();
		if (!passwordData.oldPassword) {
			toast.error('Current password is required');
			return;
		}
		if (!passwordData.newPassword || passwordData.newPassword.length < 8) {
			toast.error('New password must be at least 8 characters');
			return;
		}
		if (passwordData.newPassword !== passwordData.confirmPassword) {
			toast.error('Passwords do not match');
			return;
		}

		passwordLoading = true;
		try {
			await authService.changePassword({ 
				old_password: passwordData.oldPassword, 
				new_password: passwordData.newPassword 
			});
			toast.success('Password changed successfully');
			passwordData = { oldPassword: '', newPassword: '', confirmPassword: '' };
		} catch (err: any) {
			toast.error(err.message || 'Failed to change password');
		} finally {
			passwordLoading = false;
		}
	}
</script>

<div class="space-y-6 max-w-2xl">
	<div>
		<h2 class="text-3xl font-bold tracking-tight">Profile</h2>
		<p class="text-muted-foreground">Manage your account settings</p>
	</div>

	<!-- Profile Info Card -->
	<Card>
		<CardHeader>
			<div class="flex items-center gap-6">
				<!-- Profile Picture -->
				<div class="relative group">
					{#if authState.user?.profile_picture}
						<img 
							src={getProfilePictureUrl(authState.user.profile_picture)} 
							alt={authState.user.name}
							class="h-20 w-20 rounded-full object-cover border-4 border-background shadow-lg"
						/>
					{:else}
						<div class="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold shadow-lg">
							{getInitials(authState.user?.name || 'U')}
						</div>
					{/if}
					
					<!-- Upload overlay -->
					<label class="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
						{#if uploadLoading}
							<Loader2 class="h-6 w-6 text-white animate-spin" />
						{:else}
							<Camera class="h-6 w-6 text-white" />
						{/if}
						<input 
							type="file" 
							accept="image/*" 
							class="hidden" 
							onchange={handleFileUpload}
							disabled={uploadLoading}
						/>
					</label>
				</div>
				
				<div>
					<CardTitle class="text-xl">{authState.user?.name}</CardTitle>
					<p class="text-sm text-muted-foreground">{authState.user?.email}</p>
					<Badge variant={getRoleBadgeVariant(authState.user?.role || '')} class="mt-2">
						{authState.user?.role}
					</Badge>
				</div>
			</div>
		</CardHeader>
	</Card>

	<!-- Edit Profile -->
	<Card>
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<UserIcon size={20} />
				Edit Profile
			</CardTitle>
			<CardDescription>Update your personal information</CardDescription>
		</CardHeader>
		<CardContent>
			<form onsubmit={handleUpdateProfile} class="space-y-4">
				<div class="grid gap-2">
					<Label htmlFor="name">Full Name</Label>
					<Input id="name" bind:value={profileData.name} placeholder="Your name" />
				</div>
				<div class="grid gap-2">
					<Label htmlFor="email">Email</Label>
					<Input id="email" value={authState.user?.email || ''} disabled class="bg-muted" />
					<p class="text-xs text-muted-foreground">Email cannot be changed</p>
				</div>
				<Button type="submit" disabled={loading} class="w-full sm:w-auto">
					{#if loading}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
					{:else}
						<Save class="mr-2 h-4 w-4" />
					{/if}
					Save Changes
				</Button>
			</form>
		</CardContent>
	</Card>

	<Separator />

	<!-- Change Password -->
	<Card>
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<Lock size={20} />
				Change Password
			</CardTitle>
			<CardDescription>Update your password to keep your account secure</CardDescription>
		</CardHeader>
		<CardContent>
			<form onsubmit={handleChangePassword} class="space-y-4">
				<div class="grid gap-2">
					<Label htmlFor="oldPassword">Current Password</Label>
					<div class="relative">
						<Input 
							id="oldPassword" 
							type={showOldPassword ? 'text' : 'password'}
							bind:value={passwordData.oldPassword} 
							placeholder="Enter current password" 
						/>
						<button
							type="button"
							class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
							onclick={() => showOldPassword = !showOldPassword}
						>
							{#if showOldPassword}
								<EyeOff size={16} />
							{:else}
								<Eye size={16} />
							{/if}
						</button>
					</div>
				</div>
				<div class="grid gap-2">
					<Label htmlFor="newPassword">New Password</Label>
					<div class="relative">
						<Input 
							id="newPassword" 
							type={showNewPassword ? 'text' : 'password'}
							bind:value={passwordData.newPassword} 
							placeholder="Min. 8 characters" 
						/>
						<button
							type="button"
							class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
							onclick={() => showNewPassword = !showNewPassword}
						>
							{#if showNewPassword}
								<EyeOff size={16} />
							{:else}
								<Eye size={16} />
							{/if}
						</button>
					</div>
				</div>
				<div class="grid gap-2">
					<Label htmlFor="confirmPassword">Confirm New Password</Label>
					<Input 
						id="confirmPassword" 
						type="password"
						bind:value={passwordData.confirmPassword} 
						placeholder="Confirm new password" 
					/>
				</div>
				<Button type="submit" disabled={passwordLoading} variant="outline" class="w-full sm:w-auto">
					{#if passwordLoading}
						<Loader2 class="mr-2 h-4 w-4 animate-spin" />
					{/if}
					Update Password
				</Button>
			</form>
		</CardContent>
	</Card>
</div>
