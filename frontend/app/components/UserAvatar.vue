<script setup lang="ts">
import type { Member } from '~/types/board'

// A member's picture, or the first letter of their name if they have none.
defineProps<{ member: Member }>()
</script>

<template>
  <img v-if="member.avatarUrl" referrerpolicy="no-referrer" :src="member.avatarUrl" :alt="member.name" :title="member.name" class="size-7 rounded-full">
  <span v-else :title="member.name" class="flex size-7 items-center justify-center rounded-full bg-muted text-xs">{{ member.name[0] }}</span>
</template>
