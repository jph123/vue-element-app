<script setup>
import { ElMessage } from 'element-plus'

function showMessage(type) {
  ElMessage({
    message: '这是一个 ' + type + ' 类型的消息提示',
    type,
    duration: 2000
  })
}
</script>

<template>
  <div class="about">
    <el-card class="about-card" shadow="never">
      <template #header>
        <div class="card-header">
          <el-icon><InfoFilled /></el-icon>
          <span>关于本项目</span>
        </div>
      </template>

      <el-descriptions :column="1" border>
        <el-descriptions-item label="项目名称">Vue Element App</el-descriptions-item>
        <el-descriptions-item label="技术栈">Vue 3 + Pinia + Element Plus + Vite</el-descriptions-item>
        <el-descriptions-item label="路由">Vue Router 4</el-descriptions-item>
        <el-descriptions-item label="状态管理">Pinia（组合式 API）</el-descriptions-item>
        <el-descriptions-item label="构建工具">Vite 5</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">消息提示演示</el-divider>

      <div class="msg-actions">
        <el-button @click="showMessage('success')">成功消息</el-button>
        <el-button type="warning" @click="showMessage('warning')">警告消息</el-button>
        <el-button type="danger" @click="showMessage('error')">错误消息</el-button>
        <el-button type="info" @click="showMessage('info')">信息消息</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.about-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.msg-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
