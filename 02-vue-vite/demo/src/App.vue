<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import CategoryBars from './components/CategoryBars.vue'
import ExpenseForm from './components/ExpenseForm.vue'
import ExpenseList from './components/ExpenseList.vue'
import { useLedgerStore } from './stores/ledger'
import { formatMoney } from './lib/format'
import type { Entry } from './types'

const store = useLedgerStore()
const { entries, total, todayTotal, categoryRows, topCategory } = storeToRefs(store)

const todayLabel = new Intl.DateTimeFormat('zh-CN', {
  month: 'long',
  day: 'numeric',
  weekday: 'long',
}).format(new Date())

const count = computed(() => entries.value.length)

function handleSubmit(input: Omit<Entry, 'id' | 'createdAt'>) {
  store.addEntry(input)
}

function handleRemove(id: string) {
  store.removeEntry(id)
}
</script>

<template>
  <main class="page">
    <header class="masthead">
      <div class="brand">
        <span class="mark">轻</span>
        <div>
          <p class="eyebrow">VUE 3 · PINIA · TYPESCRIPT</p>
          <h1>轻记账</h1>
        </div>
      </div>
      <p class="tagline">把每一笔花销，变成看得见的结构。</p>
    </header>

    <section class="summary" aria-label="账目概览">
      <article class="total-card">
        <span>累计支出</span>
        <strong>{{ formatMoney(total) }}</strong>
        <small>{{ todayLabel }} · 今天 {{ formatMoney(todayTotal) }}</small>
      </article>

      <article class="mini-card">
        <span>账目数量</span>
        <strong>{{ count }}</strong>
        <small>笔</small>
      </article>

      <article class="mini-card">
        <span>最大开销</span>
        <strong v-if="topCategory">{{ topCategory.category }}</strong>
        <strong v-else>—</strong>
        <small v-if="topCategory">{{ formatMoney(topCategory.amount) }}</small>
        <small v-else>还没有数据</small>
      </article>
    </section>

    <div class="columns">
      <ExpenseForm @submit="handleSubmit" />
      <CategoryBars :rows="categoryRows" />
    </div>

    <ExpenseList :entries="entries" @remove="handleRemove" />

    <footer class="foot">
      <span>Vue 响应式 + Pinia 状态管理</span>
      <span>数据保存在浏览器 localStorage</span>
    </footer>
  </main>
</template>
