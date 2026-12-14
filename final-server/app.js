const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const pool = require('./db');

const adminRouter = require('./routes/admin');
const categoryRouter = require('./routes/category');
const heritageRouter = require('./routes/heritage');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors()); // 解决跨域
app.use(express.json()); // 解析JSON

// 全局限流：同IP每分钟60次（作业要求）
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { code: 429, message: '请求过于频繁，请稍后再试' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// 静态资源目录（放图片音频素材）
app.use('/uploads', express.static('uploads'));

// 路由
app.use('/api/admin', adminRouter);
app.use('/api/category', categoryRouter);
app.use('/api/heritage', heritageRouter);

// 自动初始化管理员账号
async function initAdmin() {
  try {
    const [rows] = await pool.query('SELECT * FROM admin WHERE username = ?', ['admin']);
    if (rows.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash('123456', salt);
      await pool.query('INSERT INTO admin (username, password) VALUES (?, ?)', ['admin', hash]);
      console.log('默认管理员已创建：admin / 123456');
    }
  } catch (err) {
    console.error('初始化失败:', err.message);
  }
}

// 启动服务
app.listen(PORT, async () => {
  console.log(`后端服务运行在 http://localhost:${PORT}`);
  await initAdmin();
  console.log('默认账号：admin / 123456');
});
