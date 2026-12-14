<template>
  <view class="page-wrap">
    <view class="gallery-head">
      <view class="section-title">非遗图集</view>
      <view class="section-sub">HERITAGE GALLERY</view>
      <view class="head-desc">一图一世界，记录非遗之美</view>
    </view>

    <!-- 分类切换 -->
    <scroll-view class="cat-scroll" scroll-x>
      <view class="cat-list">
        <view class="cat-item" :class="{ active: filter === 'all' }" @tap="filter = 'all'">全部</view>
        <view class="cat-item" :class="{ active: filter === '国家级' }" @tap="filter = '国家级'">国家级</view>
        <view class="cat-item" :class="{ active: filter === '省级' }" @tap="filter = '省级'">省级</view>
        <view class="cat-item" :class="{ active: filter === '市级' }" @tap="filter = '市级'">市级</view>
      </view>
    </scroll-view>

    <view v-if="shown.length === 0" class="empty-tip">暂无图集数据</view>

    <!-- 瀑布流（双列） -->
    <view class="waterfall">
      <view class="wf-col">
        <view class="wf-item" v-for="(item, i) in leftList" :key="'l'+i" @tap="preview(item)">
          <image class="wf-img" :src="item.img" mode="widthFix" lazy-load></image>
          <view class="ai-badge">AI 生成</view>
          <view class="wf-meta">
            <view class="wf-name">{{ item.title }}</view>
            <view class="wf-tags">
              <text class="tag-cinnabar">{{ item.level }}</text>
              <text class="wf-loc">{{ item.location }}</text>
            </view>
          </view>
        </view>
      </view>
      <view class="wf-col">
        <view class="wf-item" v-for="(item, i) in rightList" :key="'r'+i" @tap="preview(item)">
          <image class="wf-img" :src="item.img" mode="widthFix" lazy-load></image>
          <view class="ai-badge">AI 生成</view>
          <view class="wf-meta">
            <view class="wf-name">{{ item.title }}</view>
            <view class="wf-tags">
              <text class="tag-cinnabar">{{ item.level }}</text>
              <text class="wf-loc">{{ item.location }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import request from '../../utils/request'

const rawList = ref([])
const filter = ref('all')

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

const shown = computed(() => {
  const rows = rawList.value.map(item => ({ ...item, img: coverOf(item) }))
  if (filter.value === 'all') return rows
  return rows.filter(item => item.level === filter.value)
})

const leftList = computed(() => shown.value.filter((_, i) => i % 2 === 0))
const rightList = computed(() => shown.value.filter((_, i) => i % 2 === 1))

const preview = (item) => {
  uni.previewImage({
    current: item.img,
    urls: shown.value.map(i => i.img)
  })
}

const load = async () => {
  try {
    const data = await request({ url: '/heritage', data: { page: 1, pageSize: 100 } })
    rawList.value = (data && data.list) || []
  } catch (e) {
    console.warn('[gallery] load 失败', e)
  }
}

onShow(load)
</script>

<style scoped>
.gallery-head {
  padding: 12rpx 0 28rpx;
}
.head-desc {
  font-size: 24rpx;
  color: #948B80;
  margin-top: 12rpx;
  letter-spacing: 1rpx;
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

.waterfall {
  display: flex;
  gap: 16rpx;
  align-items: flex-start;
}
.wf-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.wf-item {
  background: #fff;
  border: 1rpx solid #E8E1D5;
  border-radius: 10rpx;
  overflow: hidden;
  position: relative;
}
.ai-badge {
  position: absolute;
  top: 10rpx;
  left: 10rpx;
  background: rgba(28,25,23,.72);
  color: #F6F1E7;
  font-size: 18rpx;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  letter-spacing: 1rpx;
}
.wf-img {
  width: 100%;
  display: block;
  background: #F1EBE0;
}
.wf-meta { padding: 18rpx; }
.wf-name {
  font-family: 'Songti SC', serif;
  font-size: 28rpx;
  font-weight: 700;
  color: #211D19;
  letter-spacing: 1rpx;
}
.wf-tags {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}
.wf-loc {
  font-size: 20rpx;
  color: #948B80;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
