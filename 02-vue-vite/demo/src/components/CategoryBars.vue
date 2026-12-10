<script setup lang="ts">
import type { CategoryRow } from '../types'
import { formatMoney } from '../lib/format'

defineProps<{
  rows: CategoryRow[]
}>()
</script>

<template>
  <section class="card breakdown">
    <h2>花销结构</h2>

    <div v-if="rows.length" class="bars">
      <div v-for="row in rows" :key="row.category" class="bar-row">
        <div class="bar-label">
          <span>{{ row.category }}</span>
          <strong>{{ formatMoney(row.amount) }}</strong>
        </div>
        <div class="track">
          <span
            class="fill"
            :style="{ width: `${row.percent}%`, background: row.color }"
          />
        </div>
        <small>{{ row.percent.toFixed(0) }}%</small>
      </div>
    </div>

    <p v-else class="empty">记几笔之后，这里会出现分类占比。</p>
  </section>
</template>
