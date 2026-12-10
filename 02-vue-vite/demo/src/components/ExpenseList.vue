<script setup lang="ts">
import type { Entry } from '../types'
import { formatMoney, shortDate } from '../lib/format'

defineProps<{
  entries: Entry[]
}>()

const emit = defineEmits<{
  remove: [id: string]
}>()
</script>

<template>
  <section class="ledger">
    <div class="section-head">
      <h2>最近账目</h2>
      <span>{{ entries.length }} 笔</span>
    </div>

    <TransitionGroup v-if="entries.length" name="list" tag="ul" class="entries">
      <li v-for="entry in entries" :key="entry.id" class="entry">
        <span class="entry-cat" :data-category="entry.category">
          {{ entry.category }}
        </span>
        <div class="entry-main">
          <strong>{{ entry.title }}</strong>
          <small>{{ shortDate(entry.date) }}</small>
        </div>
        <span class="entry-amount">{{ formatMoney(entry.amount) }}</span>
        <button
          class="remove"
          type="button"
          :aria-label="`删除 ${entry.title}`"
          @click="emit('remove', entry.id)"
        >
          ×
        </button>
      </li>
    </TransitionGroup>

    <p v-else class="empty">还没有账目，记下第一笔。</p>
  </section>
</template>
