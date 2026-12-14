const mysql = require('mysql2/promise');

// 数据库密码优先从环境变量读取；未配置时使用本地开发默认值，保证演示环境可直接运行。
// 推送公开仓库或部署到服务器时，请设置环境变量 DB_PASSWORD，不要在代码里写真实密码。
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'heritage_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
