<script setup lang="ts">
import { computed, ref } from 'vue'
import { CATEGORIES, type Category, type Entry } from '../types'
import { localDateKey } from '../lib/format'

const emit = defineEmits<{
  submit: [entry: Omit<Entry, 'id' | 'createdAt'>]
}>()

const title = ref('')
const amount = ref<number | ''>('')
const category = ref<Category>('餐饮')
const date = ref(localDateKey())

const canSubmit = computed(
  () =>
    title.value.trim().length > 0 &&
    typeof amount.value === 'number' &&
    amount.value > 0,
)

function submit() {
  if (!canSubmit.value) return

  emit('submit', {
    title: title.value.trim(),
    amount: Number(amount.value),
    category: category.value,
    date: date.value,
  })

  title.value = ''
  amount.value = ''
  category.value = '餐饮'
  date.value = localDateKey()
}
</script>

<template>
  <form class="card form" @submit.prevent="submit">
    <h2>记一笔</h2>

    <label>
      <span>花在哪</span>
      <input
        v-model="title"
        maxlength="32"
        placeholder="例如：楼下咖啡"
        autocomplete="off"
      />
    </label>

    <div class="row">
      <label>
        <span>金额</span>
        <input
          v-model.number="amount"
          type="number"
          min="0.01"
          step="0.01"
          inputmode="decimal"
          placeholder="0.00"
        />
      </label>
      <label>
        <span>日期</span>
        <input v-model="date" type="date" />
      </label>
    </div>

    <fieldset class="categories">
      <legend>分类</legend>
      <button
        v-for="item in CATEGORIES"
        :key="item"
        type="button"
        :class="{ active: category === item }"
        @click="category = item"
      >
        {{ item }}
      </button>
    </fieldset>

    <button class="submit" type="submit" :disabled="!canSubmit">记下这笔</button>
  </form>
</template>
