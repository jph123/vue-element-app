<script setup>
import { useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notes'

const router = useRouter()
const notesStore = useNotesStore()
</script>

<template>
  <div class="notes-list">
    <h1 class="page-title">技术列表</h1>
    <p class="page-subtitle">浏览全部学习笔记，点击卡片查看详情</p>

    <div v-for="cat in notesStore.categories" :key="cat.name" class="category">
      <h2 class="cat-title">{{ cat.name }}</h2>
      <div class="cat-grid">
        <div
          v-for="note in cat.items"
          :key="note.id"
          class="note-card"
          @click="router.push(`/notes/${note.id}`)"
        >
          <div class="note-icon">{{ note.icon }}</div>
          <div class="note-body">
            <h3>{{ note.title }}</h3>
            <p>{{ note.description }}</p>
            <span class="note-count">{{ note.qa.length }} 个知识点</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-title {
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 8px;
}

.page-subtitle {
  color: var(--text-tertiary);
  margin-bottom: 32px;
  font-size: 15px;
}

.category {
  margin-bottom: 36px;
}

.cat-title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
  padding-left: 12px;
  border-left: 3px solid var(--brand);
}

.cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.note-card {
  display: flex;
  gap: 14px;
  padding: 18px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.25s ease;
}

.note-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
  border-color: var(--brand);
}

.note-icon {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--bg-hover);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 800;
  color: var(--brand);
}

.note-body h3 {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 4px;
}

.note-body p {
  font-size: 13px;
  color: var(--text-tertiary);
  line-height: 1.5;
  margin-bottom: 8px;
}

.note-count {
  font-size: 12px;
  color: var(--brand);
}
</style>
