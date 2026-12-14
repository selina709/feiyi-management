const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// 获取分类列表 - 公开
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM category ORDER BY sort ASC, id ASC');
    res.json({ code: 200, message: '获取成功', data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 新增分类 - 需鉴权
router.post('/', auth, async (req, res) => {
  try {
    const { name, sort } = req.body;
    await pool.query(
      'INSERT INTO category(name, sort, create_time) VALUES(?, ?, NOW())',
      [name, sort || 0]
    );
    res.json({ code: 200, message: '新增成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 编辑分类 - 需鉴权
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, sort } = req.body;
    await pool.query(
      'UPDATE category SET name = ?, sort = ? WHERE id = ?',
      [name, sort || 0, req.params.id]
    );
    res.json({ code: 200, message: '修改成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 删除分类 - 需鉴权
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM category WHERE id = ?', [req.params.id]);
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

module.exports = router;
