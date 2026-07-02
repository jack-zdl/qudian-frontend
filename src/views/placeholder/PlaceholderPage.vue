<template>
  <div class="placeholder-page">
    <el-empty :description="description">
      <template #image>
        <div class="placeholder-icon">🚧</div>
      </template>
      <el-button type="primary" @click="$router.push('/dashboard')">返回主数据</el-button>
    </el-empty>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const description = computed(() => {
  const module = route.query.module || '该模块'
  const page = route.query.page || ''
  return `${module}${page ? ` > ${page}` : ''} 尚未开放，敬请期待`
})
</script>

<style scoped>
.placeholder-page {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e8e0d8;
}

.placeholder-icon {
  font-size: 64px;
  line-height: 1;
}
</style>
