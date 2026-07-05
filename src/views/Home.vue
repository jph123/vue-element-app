<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const techCards = [
  {
    id: 'html',
    icon: 'H',
    name: 'HTML',
    desc: '超文本标记语言，网页结构的基石。',
    color: '#e44d26',
    category: '前端三剑客'
  },
  {
    id: 'css',
    icon: 'C',
    name: 'CSS',
    desc: '层叠样式表，让网页变得美观动人。',
    color: '#264de4',
    category: '前端三剑客'
  },
  {
    id: 'javascript',
    icon: 'JS',
    name: 'JavaScript',
    desc: '网页交互的灵魂，前端必备编程语言。',
    color: '#f7df1e',
    category: '前端三剑客'
  },
  {
    id: 'vue2',
    icon: 'V2',
    name: 'Vue 2',
    desc: '渐进式 JavaScript 框架，经典版本。',
    color: '#42b883',
    category: 'Web 框架'
  },
  {
    id: 'vue3',
    icon: 'V3',
    name: 'Vue 3',
    desc: 'Composition API、性能提升，全新篇章。',
    color: '#42b883',
    category: 'Web 框架'
  },
  {
    id: 'react',
    icon: 'R',
    name: 'React',
    desc: '用于构建用户界面的 JavaScript 库。',
    color: '#61dafb',
    category: 'Web 框架'
  },
  {
    id: 'electrical-basics',
    icon: '⚡',
    name: '电气基础',
    desc: '直流电/交流电、接触器、继电器等。',
    color: '#f5a623',
    category: '电气'
  },
  {
    id: 'plc',
    icon: '🔌',
    name: 'PLC 基础',
    desc: '可编程逻辑控制器基础知识。',
    color: '#6c5ce7',
    category: '电气'
  }
]

function goToNote(id) {
  router.push(`/notes/${id}`)
}

// 按分类分组
const groupedCards = computed(() => {
  const order = ['前端三剑客', 'Web 框架', '电气']
  const map = new Map()
  techCards.forEach((card) => {
    if (!map.has(card.category)) map.set(card.category, [])
    map.get(card.category).push(card)
  })
  return order
    .filter((name) => map.has(name))
    .map((name) => ({ name, items: map.get(name) }))
})
</script>

<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <span class="hero-badge">🚀 前端学习笔记</span>
      <h1 class="hero-title">
        PengHui <span class="gradient-text">学习笔记</span>
      </h1>
      <p class="hero-desc">
        涵盖前端三剑客、主流框架及电气基础的知识库，面试高频考点一网打尽。
      </p>
      <div class="hero-actions">
        <el-button type="primary" size="large" round @click="router.push('/notes')">
          浏览全部笔记
        </el-button>
        <el-button size="large" round @click="router.push('/notes/html')">
          从 HTML 开始
        </el-button>
      </div>
    </section>

    <!-- 技术卡片 -->
    <section id="tech" class="tech-section">
      <h2 class="section-title">技术列表</h2>
      <div v-for="group in groupedCards" :key="group.name" class="tech-group">
        <h3 class="group-title">{{ group.name }}</h3>
        <div class="tech-grid">
          <div
            v-for="card in group.items"
            :key="card.id"
            class="tech-card"
            @click="goToNote(card.id)"
          >
            <div class="tech-icon" :style="{ background: card.color }">
              {{ card.icon }}
            </div>
            <div class="tech-info">
              <h4 class="tech-name">{{ card.name }}</h4>
              <p class="tech-desc">{{ card.desc }}</p>
            </div>
            <span class="tech-arrow">→</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  text-align: center;
  padding: 60px 20px 48px;
}

.hero-badge {
  display: inline-block;
  padding: 6px 16px;
  border-radius: 20px;
  background: var(--bg-hover);
  color: var(--brand);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 20px;
}

.hero-title {
  font-size: 44px;
  font-weight: 800;
  margin-bottom: 16px;
  letter-spacing: -1px;
}

.gradient-text {
  background: linear-gradient(135deg, #42b883, #35495e);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-desc {
  font-size: 17px;
  color: var(--text-secondary);
  max-width: 560px;
  margin: 0 auto 32px;
  line-height: 1.7;
}

.hero-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.tech-section {
  padding: 20px 0 40px;
}

.section-title {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--border);
}

.tech-group {
  margin-bottom: 36px;
}

.tech-group:last-child {
  margin-bottom: 0;
}

.group-title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
  padding-left: 12px;
  border-left: 3px solid var(--brand);
  color: var(--text-primary);
}

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.tech-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.tech-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--brand);
}

.tech-icon {
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 800;
  color: #fff;
}

.tech-info {
  flex: 1;
  min-width: 0;
}

.tech-name {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 4px;
}

.tech-desc {
  font-size: 13px;
  color: var(--text-tertiary);
  line-height: 1.5;
}

.tech-arrow {
  color: var(--text-tertiary);
  font-size: 18px;
  transition: transform 0.2s;
}

.tech-card:hover .tech-arrow {
  transform: translateX(4px);
  color: var(--brand);
}
</style>
