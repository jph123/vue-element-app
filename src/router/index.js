import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/notes',
    name: 'notes-list',
    component: () => import('@/views/NotesList.vue'),
    meta: { title: '技术列表' }
  },
  {
    path: '/notes/:id',
    name: 'note-detail',
    component: () => import('@/views/NoteDetail.vue'),
    meta: { title: '笔记详情' }
  },
  {
    path: '/wallpapers',
    name: 'wallpapers',
    component: () => import('@/views/Wallpapers.vue'),
    meta: { title: '壁纸收藏' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.afterEach((to) => {
  const baseTitle = 'PengHui | 前端学习笔记'
  document.title = to.meta.title ? `${to.meta.title} | PengHui` : baseTitle
})

export default router
