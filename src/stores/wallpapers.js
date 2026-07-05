import { defineStore } from 'pinia'
import { ref } from 'vue'

const DB_NAME = 'wallpapers-db'
const STORE_NAME = 'wallpapers'
const DB_VERSION = 1

// 打开/初始化 IndexedDB
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = (e) => {
      const db = e.target.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
  })
}

// 生成唯一 id
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export const useWallpapersStore = defineStore('wallpapers', () => {
  const wallpapers = ref([])
  const loading = ref(false)

  // 从 IndexedDB 加载所有壁纸
  async function loadAll() {
    loading.value = true
    try {
      const db = await openDB()
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const all = await new Promise((resolve, reject) => {
        const req = store.getAll()
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
      // 按创建时间倒序
      wallpapers.value = all.sort((a, b) => b.createdAt - a.createdAt)
    } finally {
      loading.value = false
    }
  }

  // 添加壁纸（File 对象）
  async function addWallpaper(file, category = '默认') {
    const id = genId()
    const url = URL.createObjectURL(file)
    const wallpaper = {
      id,
      name: file.name,
      size: file.size,
      type: file.type,
      blob: file,
      url,
      category,
      createdAt: Date.now()
    }
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    await new Promise((resolve, reject) => {
      const req = store.add(wallpaper)
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
    wallpapers.value.unshift({ ...wallpaper })
    return wallpaper
  }

  // 批量添加
  async function addWallpapers(files, category = '默认') {
    for (const file of files) {
      await addWallpaper(file, category)
    }
  }

  // 删除壁纸
  async function deleteWallpaper(id) {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    await new Promise((resolve, reject) => {
      const req = store.delete(id)
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
    const idx = wallpapers.value.findIndex((w) => w.id === id)
    if (idx !== -1) {
      const w = wallpapers.value[idx]
      if (w.url) URL.revokeObjectURL(w.url)
      wallpapers.value.splice(idx, 1)
    }
  }

  // 更新分类
  async function updateCategory(id, category) {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const item = await new Promise((resolve, reject) => {
      const req = store.get(id)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    if (item) {
      item.category = category
      await new Promise((resolve, reject) => {
        const req = store.put(item)
        req.onsuccess = () => resolve()
        req.onerror = () => reject(req.error)
      })
      const idx = wallpapers.value.findIndex((w) => w.id === id)
      if (idx !== -1) wallpapers.value[idx].category = category
    }
  }

  // 获取所有分类
  function categories() {
    const set = new Set(wallpapers.value.map((w) => w.category))
    return ['全部', ...Array.from(set)]
  }

  return {
    wallpapers,
    loading,
    loadAll,
    addWallpaper,
    addWallpapers,
    deleteWallpaper,
    updateCategory,
    categories
  }
})
