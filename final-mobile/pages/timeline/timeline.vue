<template>
  <view class="page-wrap">
    <view class="timeline-head">
      <view class="section-title">传承时间轴</view>
      <view class="section-sub">HERITAGE TIMELINE</view>
      <view class="head-desc">循着时间的脉络，看见技艺的传承</view>
    </view>

    <view v-if="groups.length === 0" class="empty-tip">暂无年代数据，请先执行 migrate_era.sql</view>

    <view class="timeline">
      <view class="tl-group" v-for="(group, gi) in groups" :key="group.era">
        <!-- 年代节点 -->
        <view class="tl-node-col">
          <view class="tl-dot"></view>
          <view class="tl-line" v-if="gi < groups.length - 1"></view>
        </view>
        <!-- 年代内容 -->
        <view class="tl-content">
          <view class="era-badge">
            <text class="era-name serif">{{ group.era }}</text>
            <text class="era-count">{{ group.items.length }} 项</text>
          </view>
          <view class="era-items">
            <view class="era-item" v-for="item in group.items" :key="item.id" @tap="goDetail(item.id)">
              <image class="item-img" :src="coverOf(item)" mode="aspectFill" lazy-load></image>
              <view class="item-info">
                <view class="item-title">{{ item.title }}</view>
                <view class="item-meta">
                  <text class="tag-gold">{{ item.level }}</text>
                  <text class="item-loc">{{ item.location }}</text>
                </view>
              </view>
              <view class="item-arrow">›</view>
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

const allList = ref([])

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

// 按 era 字段分组，顺序按历史年代排
const eraOrder = ['汉代', '唐代', '宋代', '元代', '明代', '清代', '近代', '当代']

const groups = computed(() => {
  const map = {}
  allList.value.forEach(item => {
    const era = item.era || '未标注年代'
    if (!map[era]) map[era] = []
    map[era].push(item)
  })
  return Object.keys(map)
    .sort((a, b) => {
      const ia = eraOrder.indexOf(a), ib = eraOrder.indexOf(b)
      if (ia === -1 && ib === -1) return a.localeCompare(b)
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    })
    .map(era => ({ era, items: map[era] }))
})

const goDetail = (id) => {
  uni.navigateTo({ url: '/pages/detail/detail?id=' + id })
}

const load = async () => {
  try {
    const data = await request({ url: '/heritage', data: { page: 1, pageSize: 100 } })
    allList.value = (data && data.list) || []
  } catch (e) {
    console.warn('[timeline] load 失败', e)
  }
}

onShow(load)
</script>

<style scoped>
.timeline-head { padding: 12rpx 0 32rpx; }
.head-desc {
  font-size: 24rpx;
  color: #948B80;
  margin-top: 12rpx;
}

.timeline { padding-left: 8rpx; }
.tl-group {
  display: flex;
  align-items: stretch;
}
.tl-node-col {
  width: 48rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.tl-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #B23A2E;
  border: 4rpx solid #F8F5EF;
  box-shadow: 0 0 0 2rpx #B23A2E;
  margin-top: 16rpx;
  flex-shrink: 0;
}
.tl-line {
  flex: 1;
  width: 2rpx;
  background: #E8E1D5;
  margin: 8rpx 0;
}
.tl-content {
  flex: 1;
  padding-bottom: 32rpx;
  min-width: 0;
}
.era-badge {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
  margin-bottom: 16rpx;
}
.era-name {
  font-size: 40rpx;
  font-weight: 700;
  color: #211D19;
  letter-spacing: 3rpx;
}
.era-count {
  font-size: 22rpx;
  color: #C6A664;
}
.era-items {
  background: #fff;
  border: 1rpx solid #E8E1D5;
  border-radius: 10rpx;
  overflow: hidden;
}
.era-item {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 20rpx;
  border-bottom: 1rpx solid #F0EBE2;
}
.era-item:last-child { border-bottom: none; }
.item-img {
  width: 100rpx;
  height: 100rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
  background: #F1EBE0;
}
.item-info { flex: 1; min-width: 0; }
.item-title {
  font-family: 'Songti SC', serif;
  font-size: 28rpx;
  font-weight: 700;
  color: #211D19;
}
.item-meta {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 10rpx;
}
.item-loc {
  font-size: 20rpx;
  color: #948B80;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.item-arrow {
  font-size: 40rpx;
  color: #C6A664;
  flex-shrink: 0;
}
</style>
