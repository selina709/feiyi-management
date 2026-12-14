<template>
  <view class="page-wrap">
    <!-- 头部叙事区 -->
    <view class="hero">
      <view class="hero-seal">遗</view>
      <view class="hero-text">
        <view class="hero-title">让千年技艺被看见</view>
        <view class="hero-en">INTANGIBLE CULTURAL HERITAGE</view>
        <view class="hero-desc">一器一物，皆是时间的回响</view>
      </view>
    </view>

    <!-- 搜索 -->
    <view class="search-row">
      <input class="search-input" v-model="keyword" placeholder="搜索非遗项目" @confirm="doSearch" />
      <view class="search-btn" @tap="doSearch">搜索</view>
    </view>

    <!-- 分类筛选 -->
    <scroll-view class="cat-scroll" scroll-x>
      <view class="cat-list">
        <view
          class="cat-item"
          :class="{ active: currentCat === '' }"
          @tap="selectCat('')">全部</view>
        <view
          class="cat-item"
          v-for="cat in categories"
          :key="cat.id"
          :class="{ active: currentCat === cat.id }"
          @tap="selectCat(cat.id)">{{ cat.name }}</view>
      </view>
    </scroll-view>

    <!-- 项目列表 -->
    <view class="list-title">
      <text class="section-title">非遗项目</text>
      <text class="list-count">共 {{ total }} 项</text>
    </view>

    <view v-if="list.length === 0" class="empty-tip">暂无数据，请检查后端服务</view>

    <view class="project-list">
      <view class="project-card" v-for="item in list" :key="item.id" @tap="goDetail(item.id)">
        <image class="project-cover" :src="coverOf(item)" mode="aspectFill"></image>
        <view class="ai-badge">AI 生成</view>
        <view class="project-body">
          <view class="project-head">
            <text class="project-name serif">{{ item.title }}</text>
            <text class="tag-cinnabar">{{ item.level }}</text>
          </view>
          <view class="project-meta">
            <text>{{ item.location || '属地未填写' }}</text>
            <text v-if="item.era" class="era-text">· {{ item.era }}</text>
          </view>
          <view class="project-desc">{{ item.description || '暂无简介' }}</view>
          <view class="project-foot">
            <text class="muted">浏览 {{ item.view_count || 0 }}</text>
            <text class="more">查看详情 →</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import request from '../../utils/request'

const list = ref([])
const total = ref(0)
const categories = ref([])
const keyword = ref('')
const currentCat = ref('')
// 全量数据缓存：只请求一次，之后分类/搜索都从本地筛选，避免每次点分类都等网络超时
const allList = ref([])
const loaded = ref(false)

// 四类非遗用生成好的本地素材兜底，其余用后端 cover 字段
const localImages = {
  '剪纸': '/static/images/剪纸.png',
  '皮影': '/static/images/皮影戏.png',
  '油纸伞': '/static/images/油纸伞.png',
  '苏绣': '/static/images/苏绣.png'
}

const coverOf = (item) => {
  if (item.cover) return item.cover
  const key = Object.keys(localImages).find(k => (item.title || '').includes(k))
  return key ? localImages[key] : '/static/images/剪纸.png'
}

// 纯本地筛选：从缓存的 allList 里按分类+关键词过滤，零网络延迟
const applyFilter = () => {
  let rows = allList.value
  if (currentCat.value) {
    const cid = String(currentCat.value)
    rows = rows.filter(r => String(r.category_id) === cid)
  }
  if (keyword.value) {
    const kw = keyword.value.trim()
    rows = rows.filter(r => (r.title || '').includes(kw) || (r.location || '').includes(kw))
  }
  list.value = rows
  total.value = rows.length
}

// 只在首次进入时拉取全量数据（不带分类参数），结果缓存到 allList
const loadList = async () => {
  try {
    const data = await request({ url: '/heritage', data: { page: 1, pageSize: 100 } })
    allList.value = (data && data.list) || []
    loaded.value = true
    applyFilter()
  } catch (e) {
    console.warn('[index] loadList 失败', e)
  }
}

const loadCategories = async () => {
  try {
    const data = await request({ url: '/category' })
    categories.value = Array.isArray(data) ? data : []
  } catch (e) {
    console.warn('[index] loadCategories 失败', e)
  }
}

const selectCat = (id) => {
  currentCat.value = id
  applyFilter() // 本地筛选，点分类零延迟
}

const doSearch = () => applyFilter() // 本地筛选，不发请求

const goDetail = (id) => {
  uni.navigateTo({ url: '/pages/detail/detail?id=' + id })
}

onShow(() => {
  loadCategories()
  if (!loaded.value) loadList() // 已缓存则不重复请求，切页返回秒开
})
</script>

<style scoped>
.hero {
  background: #211D19;
  border-radius: 12rpx;
  padding: 36rpx 32rpx;
  display: flex;
  gap: 24rpx;
  align-items: center;
  position: relative;
  overflow: hidden;
}
.hero::after {
  content: '遗';
  position: absolute;
  right: -20rpx;
  top: -60rpx;
  font-family: 'Songti SC', serif;
  font-size: 320rpx;
  color: rgba(198,166,100,.06);
}
.hero-seal {
  width: 80rpx;
  height: 80rpx;
  flex-shrink: 0;
  background: #B23A2E;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: 'Songti SC', serif;
  font-size: 40rpx;
  font-weight: 700;
}
.hero-text { position: relative; z-index: 2; }
.hero-title {
  font-family: 'Songti SC', serif;
  font-size: 38rpx;
  font-weight: 700;
  color: #FAF6EE;
  letter-spacing: 3rpx;
}
.hero-en {
  font-family: Georgia, serif;
  font-size: 18rpx;
  color: #C6A664;
  letter-spacing: 2rpx;
  margin-top: 8rpx;
}
.hero-desc {
  font-size: 22rpx;
  color: #9C9284;
  margin-top: 12rpx;
  letter-spacing: 1rpx;
}

.search-row {
  display: flex;
  gap: 16rpx;
  margin: 28rpx 0 20rpx;
}
.search-input {
  flex: 1;
  height: 76rpx;
  background: #fff;
  border: 1rpx solid #E8E1D5;
  border-radius: 8rpx;
  padding: 0 24rpx;
  font-size: 26rpx;
}
.search-btn {
  width: 120rpx;
  height: 76rpx;
  background: #B23A2E;
  color: #fff;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  letter-spacing: 2rpx;
}

.cat-scroll { white-space: nowrap; margin-bottom: 28rpx; }
.cat-list { display: inline-flex; gap: 16rpx; }
.cat-item {
  padding: 12rpx 30rpx;
  background: #fff;
  border: 1rpx solid #E8E1D5;
  border-radius: 40rpx;
  font-size: 24rpx;
  color: #4A4239;
}
.cat-item.active {
  background: #B23A2E;
  color: #fff;
  border-color: #B23A2E;
}

.list-title {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 20rpx;
}
.list-count { font-size: 22rpx; color: #948B80; }

.project-list { display: flex; flex-direction: column; gap: 24rpx; }
.project-card {
  background: #fff;
  border: 1rpx solid #E8E1D5;
  border-radius: 10rpx;
  overflow: hidden;
  position: relative;
}
.ai-badge {
  position: absolute;
  top: 12rpx;
  left: 12rpx;
  background: rgba(28,25,23,.72);
  color: #F6F1E7;
  font-size: 18rpx;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  letter-spacing: 1rpx;
  z-index: 2;
}
.project-cover {
  width: 100%;
  height: 320rpx;
  display: block;
}
.project-body { padding: 24rpx; }
.project-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.project-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #211D19;
  letter-spacing: 2rpx;
}
.project-meta {
  font-size: 22rpx;
  color: #948B80;
  margin-top: 12rpx;
}
.era-text { color: #96762F; }
.project-desc {
  font-size: 24rpx;
  color: #4A4239;
  line-height: 1.6;
  margin-top: 14rpx;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.project-foot {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #F0EBE2;
  font-size: 22rpx;
}
.more { color: #B23A2E; }
</style>
