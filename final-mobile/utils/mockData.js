// 离线兜底数据：网络异常时保证页面可见，结构与后端接口一致
// 内容与数据库 seeds 中的 4 条非遗数据保持一致
export const heritageList = [
  {
    id: 4, category_id: 3, title: '苏绣',
    cover: '/static/images/苏绣.png',
    description: '以针法细腻、色彩雅致著称，中国四大名绣之首。',
    content: '苏绣以针法细腻、色彩雅致著称，被誉为中国四大名绣之首。一根丝线劈成数十缕，绣出的花鸟猫蝶栩栩如生，尽显江南工艺之精妙。',
    audio_url: null, level: '国家级', location: '江苏', view_count: 1105, era: '清代'
  },
  {
    id: 3, category_id: 4, title: '油纸伞制作技艺',
    cover: '/static/images/油纸伞.png',
    description: '制骨、糊纸、上油，一把伞要经过数十道工序。',
    content: '油纸伞制作技艺流传千年，一把伞要经过制骨、糊纸、上油等数十道工序。它不仅是雨具，更承载着团圆与吉祥的美好寓意。',
    audio_url: null, level: '省级', location: '浙江', view_count: 743, era: '宋代'
  },
  {
    id: 2, category_id: 2, title: '皮影戏',
    cover: '/static/images/皮影戏.png',
    description: '艺人操纵皮影人物在幕布后表演，配合唱腔讲述故事。',
    content: '皮影戏又称影子戏，是中国民间传统戏剧形式。艺人在白色幕布后面操纵皮影人物，配合唱腔和音乐讲述故事，2011年入选人类非物质文化遗产代表作名录。',
    audio_url: null, level: '国家级', location: '陕西', view_count: 956, era: '汉代'
  },
  {
    id: 1, category_id: 1, title: '剪纸艺术',
    cover: '/static/images/剪纸.png',
    description: '中国传统剪纸技艺，以剪刀在纸上剪出吉祥纹样。',
    content: '剪纸艺术是中国最古老的民间艺术之一，距今已有三千多年历史。它通过剪刀在纸上剪出花纹图案，常用于节日装饰和民俗活动，寄托了人们对美好生活的向往。',
    audio_url: null, level: '国家级', location: '陕西', view_count: 1280, era: '唐代'
  }
]

export const eras = [
  { era: '汉代', count: 1 },
  { era: '唐代', count: 1 },
  { era: '宋代', count: 1 },
  { era: '清代', count: 1 }
]

export const categories = [
  { id: 1, name: '非遗技艺', sort: 0 },
  { id: 2, name: '传统戏剧', sort: 1 },
  { id: 3, name: '民间美术', sort: 2 },
  { id: 4, name: '传统手工艺', sort: 3 }
]

// 按接口路径返回对应的兜底数据（支持分类/年代筛选，与后端行为一致）
export function getMock(url, data = {}) {
  const path = url.split('?')[0]
  if (path === '/heritage/eras') return eras
  if (path === '/category' || path === '/categories') return categories
  if (path === '/heritage' || path === '/heritage/') {
    let rows = heritageList
    if (data.category_id) {
      const cid = String(data.category_id)
      rows = rows.filter(x => String(x.category_id) === cid)
    }
    if (data.era) rows = rows.filter(x => x.era === data.era)
    return { list: rows, total: rows.length, page: 1, pageSize: 100 }
  }
  if (path.startsWith('/heritage/')) {
    const id = Number(path.split('/').pop())
    return heritageList.find(x => x.id === id) || heritageList[0]
  }
  return null
}
