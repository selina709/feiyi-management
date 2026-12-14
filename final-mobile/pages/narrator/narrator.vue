<template>
  <view class="page-wrap">
    <view class="narrator-head">
      <view class="section-title">数字人讲解</view>
      <view class="section-sub">DIGITAL NARRATOR</view>
      <view class="head-desc">听传承人讲述背后的故事</view>
    </view>

    <!-- 讲解舞台：初始为数字人立绘，开始讲解后切换为对应文物图 -->
    <view class="stage">
      <view class="stage-glow"></view>
      <image
        v-if="!showArtifact"
        class="narrator-img"
        :class="{ speaking: playing }"
        src="/static/images/讲解员.webp"
        mode="heightFix"></image>
      <image
        v-else
        class="artifact-img"
        :class="{ speaking: playing }"
        :src="artifactImage"
        mode="aspectFit"></image>
      <view class="ai-badge">{{ showArtifact ? '文物图 AI 生成' : '立绘 AI 生成' }}</view>
      <view class="stage-base">
        <view class="stage-name">{{ showArtifact ? topics[current].name : '小遗 · 数字讲解员' }}</view>
        <view class="stage-status">{{ playing ? '正在讲解…' : (paused ? '已暂停' : '点击下方开始讲解') }}</view>
      </view>
    </view>

    <!-- 讲解内容选择 -->
    <view class="section-title select-title">选择讲解内容</view>
    <view class="topic-list">
      <view
        class="topic-item"
        v-for="(t, i) in topics"
        :key="i"
        :class="{ active: current === i }"
        @tap="selectTopic(i)">
        <view class="topic-icon">{{ i + 1 }}</view>
        <view class="topic-body">
          <view class="topic-name">{{ t.name }}</view>
          <view class="topic-era">{{ t.era }} · {{ t.duration }}</view>
        </view>
        <view class="topic-play" :class="{ active: current === i && playing }">
          {{ current === i && playing ? '❚❚' : '▶' }}
        </view>
      </view>
    </view>

    <!-- 字幕区 -->
    <view class="subtitle-card">
      <view class="subtitle-label">讲解字幕 · {{ topics[current].name }}</view>
      <view class="subtitle-text serif">{{ typedText }}<text class="cursor" v-if="playing">|</text></view>
    </view>

    <!-- 控制条 -->
    <view class="controls">
      <view class="ctrl-btn" @tap="togglePlay">{{ playing ? '暂停讲解' : (paused ? '继续讲解' : '开始讲解') }}</view>
      <view class="ctrl-btn ghost" @tap="stop">停止 · 返回讲解员</view>
    </view>

    <view class="ai-note">讲解文案由 AIGC 工具生成 · 配音见 static/audio · 详见 prompts.md</view>
  </view>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

// 讲解文案来自 prompts.md 中已记录的 AI 配音文案
// image = 讲解时舞台切换的文物图；audio = static/audio 下同名配音文件
const topics = [
  {
    name: '剪纸艺术',
    era: '唐代',
    duration: '约 20 秒',
    image: '剪纸.webp',
    text: '剪纸艺术是中国最古老的民间艺术之一，距今已有三千多年历史。它通过剪刀在纸上剪出花纹图案，常用于节日装饰和民俗活动，寄托了人们对美好生活的向往。'
  },
  {
    name: '皮影戏',
    era: '汉代',
    duration: '约 22 秒',
    image: '皮影戏.webp',
    text: '皮影戏又称影子戏，是中国民间传统戏剧形式。艺人在白色幕布后面操纵皮影人物，配合唱腔和音乐讲述故事，2011年入选人类非物质文化遗产代表作名录。'
  },
  {
    name: '油纸伞',
    era: '宋代',
    duration: '约 18 秒',
    image: '油纸伞.webp',
    text: '油纸伞制作技艺流传千年，一把伞要经过制骨、糊纸、上油等数十道工序。它不仅是雨具，更承载着团圆与吉祥的美好寓意。'
  },
  {
    name: '苏绣',
    era: '清代',
    duration: '约 18 秒',
    image: '苏绣.webp',
    text: '苏绣以针法细腻、色彩雅致著称，被誉为中国四大名绣之首。一根丝线劈成数十缕，绣出的花鸟猫蝶栩栩如生，尽显江南工艺之精妙。'
  }
]

const current = ref(0)
const playing = ref(false)
const paused = ref(false)
const typedText = ref('')
const showArtifact = ref(false) // false=数字人立绘，true=当前讲解的文物图

const artifactImage = computed(() => '/static/images/' + topics[current.value].image)

let timer = null
let innerAudio = null // 真实配音播放器
let fallbackToDevice = false // 真实配音不可用时回退设备语音

// 停止真实配音
const destroyAudio = () => {
  if (innerAudio) {
    try { innerAudio.stop(); innerAudio.destroy() } catch (e) {}
    innerAudio = null
  }
}

// 清除所有播放状态（切话题/停止时调用）
const reset = () => {
  clearInterval(timer)
  timer = null
  destroyAudio()
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  // #ifdef APP-PLUS
  if (typeof plus !== 'undefined' && plus.speech) {
    plus.speech.stopSpeak && plus.speech.stopSpeak()
  }
  // #endif
  playing.value = false
  paused.value = false
  typedText.value = ''
  showArtifact.value = false // 回到数字人立绘
}

// 设备语音合成兜底（无真实配音文件时）
const speakByDevice = (text) => {
  // #ifdef APP-PLUS
  if (typeof plus !== 'undefined' && plus.speech) {
    plus.speech.speak(text, {
      lang: 'zh-CN',
      rate: 0.9,
      onComplete: () => { playing.value = false; paused.value = false }
    }, (err) => {
      console.error('plus.speech 失败', err)
      uni.showToast({ icon: 'none', title: '语音合成失败，字幕仍可用' })
    })
    return
  }
  // #endif
  // #ifdef H5
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-CN'
    u.rate = 0.9
    u.pitch = 1.05
    u.onend = () => { playing.value = false; paused.value = false }
    window.speechSynthesis.speak(u)
    return
  }
  // #endif
  uni.showToast({ icon: 'none', title: '当前环境不支持语音，仅显示字幕' })
}

// 语音：优先播放 static/audio 下的真实配音，缺失则回退设备合成
const speak = () => {
  const t = topics[current.value]
  fallbackToDevice = false
  destroyAudio()
  try {
    innerAudio = uni.createInnerAudioContext()
    innerAudio.src = '/static/audio/' + t.name + '.mp3'
    innerAudio.onCanplay(() => { fallbackToDevice = false })
    innerAudio.onEnded(() => { playing.value = false; paused.value = false })
    innerAudio.onError(() => {
      // 文件不存在或解码失败 → 回退设备语音
      if (!fallbackToDevice) {
        fallbackToDevice = true
        speakByDevice(t.text)
      }
    })
    innerAudio.play()
  } catch (e) {
    speakByDevice(t.text)
  }
}

const startTyping = () => {
  const text = topics[current.value].text
  let idx = 0
  clearInterval(timer)
  timer = setInterval(() => {
    if (idx >= text.length) {
      clearInterval(timer)
      timer = null
      playing.value = false
      paused.value = false
      return
    }
    typedText.value += text[idx]
    idx++
  }, 90)
}

// 统一开始播放：切文物图 + 打字机 + 语音
const beginPlay = () => {
  typedText.value = ''
  showArtifact.value = true
  startTyping()
  speak()
  playing.value = true
  paused.value = false
}

// 点列表项：切到该项并直接开始讲解
const selectTopic = (i) => {
  reset()
  current.value = i
  beginPlay()
}

const togglePlay = () => {
  if (playing.value) {
    clearInterval(timer)
    if (innerAudio) innerAudio.pause()
    // #ifdef APP-PLUS
    if (typeof plus !== 'undefined' && plus.speech) plus.speech.pauseSpeak && plus.speech.pauseSpeak()
    // #endif
    // #ifdef H5
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.pause()
    // #endif
    playing.value = false
    paused.value = true
  } else {
    if (paused.value && typedText.value) {
      if (innerAudio) innerAudio.play()
      // #ifdef APP-PLUS
      if (typeof plus !== 'undefined' && plus.speech) plus.speech.resumeSpeak && plus.speech.resumeSpeak()
      // #endif
      // #ifdef H5
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.resume()
      // #endif
    } else {
      beginPlay()
    }
    playing.value = true
    paused.value = false
  }
}

const stop = () => reset()

onUnmounted(reset)
</script>

<style scoped>
.page-wrap { min-height: 100vh; background: #F6F1E7; padding: 0 0 40rpx; }
.narrator-head { padding: 40rpx 32rpx 28rpx; }
.section-title { font-family: "Songti SC", "SimSun", serif; font-size: 40rpx; font-weight: 700; color: #1C1917; letter-spacing: 2rpx; }
.section-sub { font-family: Georgia, serif; font-size: 20rpx; letter-spacing: 5rpx; color: #B23A2E; margin-top: 8rpx; }
.head-desc { font-size: 24rpx; color: #948B80; margin-top: 16rpx; }
.stage { position: relative; margin: 0 32rpx; height: 660rpx; background: linear-gradient(160deg, #2B2724, #1C1917); border-radius: 24rpx; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.stage-glow { position: absolute; width: 500rpx; height: 500rpx; border-radius: 50%; background: rgba(201,169,97,.08); top: -100rpx; left: 50%; transform: translateX(-50%); }
/* 立绘：按高度等比缩放，整张图（含头部）完整落在舞台内 */
.narrator-img { height: 94%; width: auto; position: relative; z-index: 1; }
/* 文物图：完整放入舞台，横向居中留白 */
.artifact-img { width: 92%; height: 84%; position: relative; z-index: 1; }
.narrator-img.speaking, .artifact-img.speaking { animation: breathe 2.2s ease-in-out infinite; }
@keyframes breathe { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-10rpx) scale(1.01); } }
.ai-badge { position: absolute; top: 20rpx; right: 20rpx; z-index: 3; background: rgba(28,25,23,.72); color: #F6F1E7; font-size: 18rpx; padding: 6rpx 14rpx; border-radius: 6rpx; letter-spacing: 1rpx; }
.stage-base { position: absolute; bottom: 24rpx; left: 0; right: 0; text-align: center; z-index: 2; }
.stage-name { font-family: "Songti SC", "SimSun", serif; font-size: 28rpx; color: #F6F1E7; letter-spacing: 3rpx; }
.stage-status { font-size: 20rpx; color: #C9A961; margin-top: 8rpx; }
.select-title { margin: 40rpx 32rpx 20rpx; font-size: 32rpx; padding-left: 16rpx; border-left: 6rpx solid #B23A2E; }
.topic-list { padding: 0 32rpx; }
.topic-item { display: flex; align-items: center; gap: 20rpx; padding: 22rpx 24rpx; background: #FFF; border-radius: 16rpx; margin-bottom: 16rpx; border: 2rpx solid transparent; transition: .2s; }
.topic-item.active { border-color: #B23A2E; background: #FFFAF6; }
.topic-icon { width: 52rpx; height: 52rpx; border-radius: 50%; background: #1C1917; color: #FFF; font-family: Georgia, serif; font-size: 22rpx; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.topic-item.active .topic-icon { background: #B23A2E; }
.topic-body { flex: 1; }
.topic-name { font-family: "Songti SC", "SimSun", serif; font-size: 28rpx; font-weight: 700; color: #1C1917; }
.topic-era { font-size: 20rpx; color: #948B80; margin-top: 6rpx; }
.topic-play { font-size: 24rpx; color: #B23A2E; }
.topic-play.active { animation: pulse 1s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: .4; } }
.subtitle-card { margin: 28rpx 32rpx 0; padding: 28rpx; background: #FFF; border-radius: 16rpx; border-left: 6rpx solid #C9A961; min-height: 200rpx; }
.subtitle-label { font-size: 20rpx; color: #948B80; letter-spacing: 3rpx; margin-bottom: 16rpx; }
.subtitle-text { font-family: "Songti SC", "SimSun", serif; font-size: 28rpx; line-height: 2; color: #1C1917; }
.cursor { color: #B23A2E; animation: blink .7s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.controls { display: flex; gap: 16rpx; margin: 24rpx 32rpx 0; }
.ctrl-btn { flex: 1; padding: 24rpx; background: #B23A2E; color: #FFF; border-radius: 12rpx; font-family: "Songti SC", "SimSun", serif; font-size: 28rpx; letter-spacing: 3rpx; text-align: center; }
.ctrl-btn.ghost { background: transparent; border: 2rpx solid #DDD2BD; color: #8C8174; font-size: 24rpx; }
.ai-note { font-size: 20rpx; color: #948B80; text-align: center; margin-top: 28rpx; line-height: 1.7; }
</style>
