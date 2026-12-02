<script setup lang="ts">
import { LogIn as LogInIcon, LogOut as LogOutIcon } from '@lucide/vue'

// Shows who is logged in, or the button to log in.
const { user, loginUrl, logout } = useAuth()
</script>

<template>
  <div v-if="user" class="flex items-center gap-2">
    <img v-if="user.avatarUrl" :src="user.avatarUrl" alt="" referrerpolicy="no-referrer" class="size-7 rounded-full">
    <span class="text-sm font-medium">{{ user.name }}</span>
    <Button variant="ghost" size="sm" @click="logout">
      <LogOutIcon />
      Abmelden
    </Button>
  </div>
  <Button v-else as="a" :href="loginUrl" variant="outline">
    <LogInIcon />
    Mit Google anmelden
  </Button>
</template>
