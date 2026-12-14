const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// 获取非遗列表（分页+分类筛选+年代筛选）- 公开
router.get('/', async (req, res) => {
  try {
    let { page = 1, pageSize = 10, category_id, era, keyword = '' } = req.query;
    page = parseInt(page);
    pageSize = parseInt(pageSize);
    keyword = String(keyword || '').trim();
    
    // 分页上限：最多100条
    if (pageSize > 100) pageSize = 100;
    if (page < 1) page = 1;
    
    const offset = (page - 1) * pageSize;
    
    let sql = 'SELECT * FROM heritage WHERE 1=1';
    let params = [];
    
    if (category_id) {
      sql += ' AND category_id = ?';
      params.push(category_id);
    }
    // 年代筛选（时间轴用），参数化查询防止注入
    if (era) {
      sql += ' AND era = ?';
      params.push(era);
    }
    // 项目名称关键词搜索，参数化查询防止注入
    if (keyword) {
      sql += ' AND title LIKE ?';
      params.push(`%${keyword}%`);
    }
    
    // 查询总数
    const [countResult] = await pool.query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params);
    const total = countResult[0].total;
    
    sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(pageSize, offset);
    
    const [rows] = await pool.query(sql, params);
    
    res.json({ 
      code: 200, 
      message: '获取成功', 
      data: { list: rows, total, page, pageSize } 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 获取所有年代（时间轴用）- 公开
router.get('/eras', async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT era, COUNT(*) as count FROM heritage WHERE era IS NOT NULL AND era != '' GROUP BY era ORDER BY FIELD(era,'汉代','唐代','宋代','元代','明代','清代','近代','当代')"
    );
    res.json({ code: 200, message: '获取成功', data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 获取非遗详情 - 公开
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM heritage WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.json({ code: 404, message: '内容不存在' });
    }
    // 浏览量+1
    await pool.query('UPDATE heritage SET view_count = view_count + 1 WHERE id = ?', [req.params.id]);
    res.json({ code: 200, message: '获取成功', data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 新增非遗 - 需鉴权
router.post('/', auth, async (req, res) => {
  try {
    const { category_id, title, cover, description, content, audio_url, level, location, era } = req.body;
    const [result] = await pool.query(
      `INSERT INTO heritage (category_id, title, cover, description, content, audio_url, level, location, era) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [category_id, title, cover, description, content, audio_url, level, location, era || '']
    );
    res.json({ code: 200, message: '新增成功', data: { id: result.insertId } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 编辑非遗 - 需鉴权
// 兼容说明：PC 管理端表单暂未包含 era 字段，未传时用 COALESCE 保留原值，避免清空年代
router.put('/:id', auth, async (req, res) => {
  try {
    const { category_id, title, cover, description, content, audio_url, level, location, era } = req.body;
    const eraValue = era === undefined ? null : era;
    await pool.query(
      `UPDATE heritage SET category_id = ?, title = ?, cover = ?, description = ?, content = ?, audio_url = ?, level = ?, location = ?
       WHERE id = ?`,
      [category_id, title, cover, description, content, audio_url, level, location, req.params.id]
    );
    // 年代单独更新：只有前端传了才写入，未传则保留原值
    if (eraValue !== null) {
      await pool.query('UPDATE heritage SET era = ? WHERE id = ?', [eraValue, req.params.id]);
    }
    res.json({ code: 200, message: '修改成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 删除非遗 - 需鉴权
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM heritage WHERE id = ?', [req.params.id]);
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

module.exports = router;
