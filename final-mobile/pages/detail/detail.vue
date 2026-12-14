<template>
  <view class="page-wrap">
    <view v-if="!detail" class="empty-tip">加载中…</view>
    <block v-if="detail">
      <image class="detail-cover" :src="cover" mode="aspectFill"></image>
      <view class="detail-card">
        <view class="detail-head">
          <text class="detail-title serif">{{ detail.title }}</text>
          <text class="tag-cinnabar">{{ detail.level }}</text>
        </view>
        <view class="detail-meta">
          <text v-if="detail.era" class="tag-gold">{{ detail.era }}</text>
          <text class="meta-text">{{ detail.location || '属地未填写' }}</text>
          <text class="meta-text">浏览 {{ detail.view_count || 0 }}</text>
        </view>
        <view class="detail-section">
          <view class="detail-section-title">项目简介</view>
          <view class="detail-text">{{ detail.description || '暂无简介' }}</view>
        </view>
        <view class="detail-section">
          <view class="detail-section-title">详细内容</view>
          <view class="detail-text">{{ detail.content || '暂无详细内容' }}</view>
        </view>
        <view class="detail-actions">
          <view class="action-btn" @tap="goGallery">查看图集</view>
          <view class="action-btn ghost" @tap="goNarrator">数字人讲解</view>
        </view>
      </view>
    </block>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import request from '../../utils/request'
import { heritageList } from '../../utils/mockData'

const detail = ref(null)
const id = ref('')

const localImages = {
  '剪纸': '/static/images/剪纸.png',
  '皮影': '/static/images/皮影戏.png',
  '油纸伞': '/static/images/油纸伞.png',
  '苏绣': '/static/images/苏绣.png'
}

const cover = computed(() => {
  if (!detail.value) return ''
  if (detail.value.cover) return detail.value.cover
  const key = Object.keys(localImages).find(k => (detail.value.title || '').includes(k))
  return key ? localImages[key] : '/static/images/剪纸.png'
})

const goGallery = () => uni.switchTab({ url: '/pages/gallery/gallery' })
const goNarrator = () => uni.switchTab({ url: '/pages/narrator/narrator' })

onLoad((options) => {
  id.value = options.id
  const nid = Number(id.value) || 0

  // 1) 立即用本地数据填充，做到秒开，绝不卡在"加载中"
  const local = heritageList.find(x => x.id === nid)
  if (local) detail.value = { ...local }

  // 2) 再异步请求真实数据覆盖（含浏览量+1）；失败则保留本地数据
  request({ url: '/heritage/' + id.value })
    .then(data => {
      if (data && typeof data === 'object' && data.id) detail.value = data
    })
    .catch(e => {
      console.warn('[detail] 真实数据请求失败，使用本地数据', e)
      if (!detail.value) detail.value = local || heritageList[0]
    })
})
</script>

<style scoped>
.detail-cover {
  width: 100%;
  height: 420rpx;
  border-radius: 12rpx;
  display: block;
  background: #F1EBE0;
}
.detail-card {
  background: #fff;
  border: 1rpx solid #E8E1D5;
  border-radius: 12rpx;
  padding: 28rpx;
  margin-top: 20rpx;
}
.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.detail-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #211D19;
  letter-spacing: 2rpx;
}
.detail-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 16rpx;
  flex-wrap: wrap;
}
.meta-text {
  font-size: 22rpx;
  color: #948B80;
}
.detail-section { margin-top: 32rpx; }
.detail-section-title {
  font-family: 'Songti SC', serif;
  font-size: 26rpx;
  font-weight: 700;
  color: #B23A2E;
  border-left: 3rpx solid #B23A2E;
  padding-left: 14rpx;
  margin-bottom: 14rpx;
}
.detail-text {
  font-size: 26rpx;
  line-height: 1.9;
  color: #4A4239;
}
.detail-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 40rpx;
}
.action-btn {
  flex: 1;
  height: 80rpx;
  background: #B23A2E;
  color: #fff;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
}
.action-btn.ghost {
  background: #fff;
  color: #B23A2E;
  border: 1rpx solid #B23A2E;
}
</style>
