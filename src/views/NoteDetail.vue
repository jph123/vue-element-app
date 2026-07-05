<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNotesStore } from '@/stores/notes'

const route = useRoute()
const router = useRouter()
const notesStore = useNotesStore()

const note = computed(() => notesStore.getNoteById(route.params.id))
const activeNames = ref(0)

// 默认展开第一项
watch(
  note,
  (val) => {
    if (val && val.qa.length > 0) {
      activeNames.value = 0
    }
  },
  { immediate: true }
)

// 获取同分类的其他笔记（导航用）
const siblingNotes = computed(() => {
  if (!note.value) return []
  const cat = notesStore.categories.find(
    (c) => c.name === note.value.category
  )
  return cat ? cat.items.filter((n) => n.id !== note.value.id) : []
})

function goToNote(id) {
  router.push(`/notes/${id}`)
}
</script>

<template>
  <div class="note-detail" v-if="note">
    <!-- Hero -->
    <section class="note-hero">
      <span class="hero-badge">{{ note.badge }}</span>
      <h1 class="hero-title">{{ note.title }}</h1>
      <p class="hero-desc">{{ note.description }}</p>
    </section>

    <!-- QA 列表 -->
    <h2 class="section-title">高频面试题</h2>

    <el-collapse v-model="activeNames" accordion class="qa-collapse">
      <el-collapse-item
        v-for="(qa, index) in note.qa"
        :key="index"
        :name="index"
      >
        <template #title>
          <div class="qa-header">
            <span class="qa-num">{{ qa.num }}</span>
            <span class="qa-question">{{ qa.question }}</span>
          </div>
        </template>
        <div class="note-content" v-html="qa.answer"></div>
      </el-collapse-item>
    </el-collapse>

    <!-- 同分类导航 -->
    <div class="sibling-nav" v-if="siblingNotes.length">
      <h3 class="sibling-title">继续学习</h3>
      <div class="sibling-list">
        <div
          v-for="sib in siblingNotes"
          :key="sib.id"
          class="sibling-card"
          @click="goToNote(sib.id)"
        >
          <span class="sibling-icon">{{ sib.icon }}</span>
          <span class="sibling-name">{{ sib.title }}</span>
          <span class="sibling-arrow">→</span>
        </div>
      </div>
    </div>

    <!-- 返回链接 -->
    <div class="back-link">
      <router-link to="/notes">← 返回技术列表</router-link>
    </div>
  </div>

  <!-- 404 -->
  <div class="not-found" v-else>
    <h1>404</h1>
    <p>笔记不存在</p>
    <el-button type="primary" @click="router.push('/notes')">
      返回技术列表
    </el-button>
  </div>
</template>

<style scoped>
.note-hero {
  text-align: center;
  padding: 24px 0 40px;
}

.hero-badge {
  display: inline-block;
  padding: 5px 14px;
  border-radius: 16px;
  background: var(--bg-hover);
  color: var(--brand);
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 16px;
}

.hero-title {
  font-size: 38px;
  font-weight: 800;
  margin-bottom: 12px;
  letter-spacing: -0.5px;
}

.hero-desc {
  font-size: 16px;
  color: var(--text-secondary);
  max-width: 560px;
  margin: 0 auto;
  line-height: 1.7;
}

.section-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid var(--border);
}

.qa-collapse {
  border: none;
}

.qa-collapse :deep(.el-collapse-item) {
  margin-bottom: 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--bg-card);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.qa-collapse :deep(.el-collapse-item:hover) {
  border-color: var(--brand);
}

.qa-collapse :deep(.el-collapse-item__header) {
  padding: 0 20px;
  height: 56px;
  line-height: 56px;
  border-bottom: none;
  background: transparent;
  font-size: 15px;
}

.qa-collapse :deep(.el-collapse-item__wrap) {
  border-bottom: none;
  background: transparent;
}

.qa-collapse :deep(.el-collapse-item__content) {
  padding: 0 20px 20px;
}

.qa-header {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.qa-num {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--bg-hover);
  color: var(--brand);
  font-size: 13px;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
}

.qa-question {
  font-weight: 600;
  color: var(--text-primary);
}

.sibling-nav {
  margin-top: 48px;
}

.sibling-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 16px;
  color: var(--text-secondary);
}

.sibling-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.sibling-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.sibling-card:hover {
  border-color: var(--brand);
  background: var(--bg-hover);
}

.sibling-icon {
  font-size: 18px;
  font-weight: 800;
  color: var(--brand);
}

.sibling-name {
  flex: 1;
  font-size: 14px;
  font-weight: 600;
}

.sibling-arrow {
  color: var(--text-tertiary);
  transition: transform 0.2s;
}

.sibling-card:hover .sibling-arrow {
  transform: translateX(4px);
  color: var(--brand);
}

.back-link {
  margin-top: 32px;
  text-align: center;
}

.back-link a {
  color: var(--text-tertiary);
  font-size: 14px;
  transition: color 0.2s;
}

.back-link a:hover {
  color: var(--brand);
}

.not-found {
  text-align: center;
  padding: 80px 20px;
}

.not-found h1 {
  font-size: 64px;
  color: var(--text-tertiary);
  margin-bottom: 12px;
}

.not-found p {
  color: var(--text-secondary);
  margin-bottom: 24px;
}
</style>
