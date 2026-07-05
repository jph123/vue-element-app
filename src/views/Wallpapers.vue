<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useWallpapersStore } from '@/stores/wallpapers'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Upload, Delete, Picture, Download, Loading } from '@element-plus/icons-vue'

const store = useWallpapersStore()

const activeCategory = ref('全部')
const uploadRef = ref()
const previewVisible = ref(false)
const previewUrl = ref('')
const newCategory = ref('')
const showCategoryInput = ref(false)
const currentWallpaperId = ref(null)

// 图片加载状态（按 id 记录）
const loadedMap = reactive({})

onMounted(() => {
  store.loadAll()
})

// 分类列表
const categoryList = computed(() => store.categories())

// 当前分类下的壁纸
const filteredWallpapers = computed(() => {
  if (activeCategory.value === '全部') return store.wallpapers
  return store.wallpapers.filter((w) => w.category === activeCategory.value)
})

// 格式化文件大小
function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

// 格式化时间
function formatTime(ts) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// 处理文件上传
async function handleFileChange(file) {
  // file 是 Element Plus UploadFile 对象
  if (!file.raw) return
  if (!file.raw.type.startsWith('image/')) {
    ElMessage.warning('请上传图片文件')
    return
  }
  try {
    await store.addWallpaper(file.raw, activeCategory.value === '全部' ? '默认' : activeCategory.value)
    ElMessage.success('壁纸上传成功')
  } catch {
    ElMessage.error('上传失败')
  }
}

// 拖拽上传
const dragOver = ref(false)
function handleDrop(e) {
  dragOver.value = false
  const files = Array.from(e.dataTransfer.files).filter((f) =>
    f.type.startsWith('image/')
  )
  if (files.length === 0) {
    ElMessage.warning('请拖入图片文件')
    return
  }
  store.addWallpapers(files, activeCategory.value === '全部' ? '默认' : activeCategory.value).then(() => {
    ElMessage.success(`成功上传 ${files.length} 张壁纸`)
  })
}

// 预览
function openPreview(url) {
  previewUrl.value = url
  previewVisible.value = true
}

// 删除
async function handleDelete(w) {
  try {
    await ElMessageBox.confirm(`确定删除「${w.name}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
    await store.deleteWallpaper(w.id)
    ElMessage.success('已删除')
  } catch {
    // 取消
  }
}

// 下载
function handleDownload(w) {
  const a = document.createElement('a')
  a.href = w.url
  a.download = w.name
  a.click()
}

// 添加分类
async function addCategory() {
  const cat = newCategory.value.trim()
  if (!cat) return
  if (currentWallpaperId.value) {
    await store.updateCategory(currentWallpaperId.value, cat)
    ElMessage.success('分类已更新')
  }
  activeCategory.value = cat
  newCategory.value = ''
  showCategoryInput.value = false
  currentWallpaperId.value = null
}

// 设置某张壁纸的分类
async function setCategory(w, cat) {
  await store.updateCategory(w.id, cat)
}

// 图片加载完成
function onImgLoad(id) {
  loadedMap[id] = true
}
</script>

<template>
  <div class="wallpapers-page">
    <h1 class="page-title">壁纸收藏</h1>
    <p class="page-subtitle">上传你喜欢的壁纸，本地存储，随用随取</p>

    <!-- 上传区 -->
    <div
      class="upload-zone"
      :class="{ dragover: dragOver }"
      @dragover.prevent="dragOver = true"
      @dragleave="dragOver = false"
      @drop.prevent="handleDrop"
    >
      <el-upload
        ref="uploadRef"
        :auto-upload="false"
        :show-file-list="false"
        :on-change="handleFileChange"
        multiple
        accept="image/*"
        class="upload-trigger"
      >
        <div class="upload-inner">
          <el-icon :size="40" class="upload-icon"><Upload /></el-icon>
          <p class="upload-text">点击或拖拽图片到此处上传</p>
          <p class="upload-hint">支持 JPG / PNG / WebP / GIF，可多选</p>
        </div>
      </el-upload>
    </div>

    <!-- 分类标签 -->
    <div class="category-bar" v-if="categoryList.length > 1">
      <span
        v-for="cat in categoryList"
        :key="cat"
        class="cat-tag"
        :class="{ active: activeCategory === cat }"
        @click="activeCategory = cat"
      >
        {{ cat }}
        <span class="cat-count" v-if="cat !== '全部'">
          {{ store.wallpapers.filter(w => w.category === cat).length }}
        </span>
      </span>
    </div>

    <!-- 统计 -->
    <div class="stats" v-if="store.wallpapers.length > 0">
      <span>共 {{ store.wallpapers.length }} 张壁纸</span>
      <span v-if="activeCategory !== '全部'">
        · 当前分类 {{ filteredWallpapers.length }} 张
      </span>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-if="store.wallpapers.length === 0 && !store.loading">
      <el-icon :size="64"><Picture /></el-icon>
      <p>还没有壁纸，上传第一张吧</p>
    </div>

    <!-- 瀑布流画廊 -->
    <div class="gallery" v-if="filteredWallpapers.length > 0">
      <div
        v-for="(w, i) in filteredWallpapers"
        :key="w.id"
        class="gallery-item"
        :style="{ animationDelay: (i % 12) * 0.05 + 's' }"
      >
        <div class="img-wrap" @click="openPreview(w.url)">
          <!-- 骨架屏 -->
          <div class="skeleton" v-if="!loadedMap[w.id]">
            <el-icon class="skeleton-icon"><Loading /></el-icon>
          </div>
          <img
            :src="w.url"
            :alt="w.name"
            loading="lazy"
            :class="{ loaded: loadedMap[w.id] }"
            @load="onImgLoad(w.id)"
          />
          <!-- 左上角分类角标 -->
          <span class="corner-cat">{{ w.category }}</span>
          <!-- 右上角操作按钮 -->
          <div class="corner-actions">
            <button class="icon-btn" @click.stop="openPreview(w.url)" title="预览">
              <el-icon><Picture /></el-icon>
            </button>
            <button class="icon-btn" @click.stop="handleDownload(w)" title="下载">
              <el-icon><Download /></el-icon>
            </button>
            <button class="icon-btn danger" @click.stop="handleDelete(w)" title="删除">
              <el-icon><Delete /></el-icon>
            </button>
          </div>
          <!-- 底部信息层 -->
          <div class="img-meta">
            <span class="meta-name">{{ w.name }}</span>
            <span class="meta-size">{{ formatSize(w.size) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 大图预览 -->
    <el-dialog
      v-model="previewVisible"
      width="90%"
      top="5vh"
      :show-close="true"
      class="preview-dialog"
      append-to-body
    >
      <img :src="previewUrl" class="preview-img" />
    </el-dialog>
  </div>
</template>

<style scoped>
.wallpapers-page {
  min-height: 60vh;
}

.page-title {
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 8px;
}

.page-subtitle {
  color: var(--text-tertiary);
  margin-bottom: 28px;
  font-size: 15px;
}

/* 上传区 */
.upload-zone {
  border: 2px dashed var(--border);
  border-radius: var(--radius-lg);
  padding: 8px;
  margin-bottom: 28px;
  transition: all 0.25s;
  background: var(--bg-card);
}

.upload-zone.dragover {
  border-color: var(--brand);
  background: var(--bg-hover);
}

.upload-trigger {
  width: 100%;
}

.upload-trigger :deep(.el-upload) {
  width: 100%;
}

.upload-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 36px 20px;
  cursor: pointer;
}

.upload-icon {
  color: var(--text-tertiary);
  margin-bottom: 12px;
  transition: color 0.2s;
}

.upload-inner:hover .upload-icon {
  color: var(--brand);
}

.upload-text {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.upload-hint {
  font-size: 13px;
  color: var(--text-tertiary);
}

/* 分类标签 */
.category-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.cat-tag {
  padding: 6px 16px;
  border-radius: 20px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.cat-tag:hover {
  border-color: var(--brand);
  color: var(--brand);
}

.cat-tag.active {
  background: var(--brand);
  color: #fff;
  border-color: var(--brand);
}

.cat-count {
  font-size: 11px;
  opacity: 0.8;
}

/* 统计 */
.stats {
  font-size: 13px;
  color: var(--text-tertiary);
  margin-bottom: 20px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-tertiary);
}

.empty-state .el-icon {
  margin-bottom: 16px;
  opacity: 0.4;
}

.empty-state p {
  font-size: 15px;
}

/* 瀑布流画廊 */
.gallery {
  columns: 4;
  column-gap: 18px;
}

@media (max-width: 1200px) {
  .gallery { columns: 3; }
}
@media (max-width: 800px) {
  .gallery { columns: 2; }
}
@media (max-width: 500px) {
  .gallery { columns: 1; }
}

.gallery-item {
  break-inside: avoid;
  margin-bottom: 18px;
  border-radius: 16px;
  overflow: hidden;
  background: var(--bg-card);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  opacity: 0;
  animation: fadeUp 0.5s ease forwards;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.img-wrap {
  position: relative;
  cursor: pointer;
  overflow: hidden;
}

/* 骨架屏 */
.skeleton {
  position: absolute;
  inset: 0;
  min-height: 200px;
  background: linear-gradient(
    110deg,
    var(--bg-hover) 8%,
    var(--bg-code) 18%,
    var(--bg-hover) 33%
  );
  background-size: 200% 100%;
  animation: shimmer 1.4s linear infinite;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

@keyframes shimmer {
  to {
    background-position-x: -200%;
  }
}

.skeleton-icon {
  font-size: 28px;
  color: var(--text-tertiary);
  opacity: 0.5;
  animation: spin 1.2s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.img-wrap img {
  width: 100%;
  display: block;
  opacity: 0;
  transition: opacity 0.5s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.img-wrap img.loaded {
  opacity: 1;
}

.gallery-item:hover .img-wrap img.loaded {
  transform: scale(1.06);
}

/* 左上角分类角标 */
.corner-cat {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
  padding: 4px 10px;
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(8px);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  opacity: 0;
  transform: translateY(-6px);
  transition: all 0.3s ease;
  pointer-events: none;
}

.gallery-item:hover .corner-cat {
  opacity: 1;
  transform: translateY(0);
}

/* 右上角操作按钮 */
.corner-actions {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  display: flex;
  gap: 6px;
  opacity: 0;
  transform: translateY(-6px);
  transition: all 0.3s ease 0.05s;
}

.gallery-item:hover .corner-actions {
  opacity: 1;
  transform: translateY(0);
}

.icon-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(8px);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all 0.2s;
}

.icon-btn:hover {
  background: var(--brand);
  transform: scale(1.12);
}

.icon-btn.danger:hover {
  background: #ef4444;
}

/* 底部信息层 */
.img-meta {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  padding: 24px 12px 10px;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.7) 0%,
    transparent 100%
  );
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  opacity: 0;
  transform: translateY(8px);
  transition: all 0.3s ease;
}

.gallery-item:hover .img-meta {
  opacity: 1;
  transform: translateY(0);
}

.meta-name {
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

.meta-size {
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
  font-family: 'JetBrains Mono', monospace;
  flex-shrink: 0;
}

/* 预览弹窗 */
.preview-dialog :deep(.el-dialog__body) {
  padding: 0;
  background: transparent;
}

.preview-img {
  width: 100%;
  display: block;
  border-radius: 8px;
}
</style>
