-- ============================================================
-- 非遗项目年代字段迁移脚本（时间轴功能用）
-- 执行方式：mysql -u root -p heritage_db < migrate_era.sql
-- 说明：本脚本可重复执行，不会报错、不会破坏已有数据
-- ============================================================

-- 1. 增加年代字段（若字段已存在，MySQL 会提示重复，可忽略）
ALTER TABLE heritage
  ADD COLUMN IF NOT EXISTS era VARCHAR(50) DEFAULT '' COMMENT '项目年代/传承时期，用于时间轴';

-- 2. 为已有数据补充年代示例（仅填空值，不覆盖已有数据）
UPDATE heritage SET era = '唐代' WHERE title LIKE '%剪纸%' AND (era IS NULL OR era = '');
UPDATE heritage SET era = '汉代' WHERE title LIKE '%皮影%' AND (era IS NULL OR era = '');
UPDATE heritage SET era = '宋代' WHERE title LIKE '%油纸伞%' AND (era IS NULL OR era = '');
UPDATE heritage SET era = '清代' WHERE title LIKE '%苏绣%' AND (era IS NULL OR era = '');
UPDATE heritage SET era = '当代' WHERE (era IS NULL OR era = '') AND title NOT LIKE '%剪纸%' AND title NOT LIKE '%皮影%' AND title NOT LIKE '%油纸伞%' AND title NOT LIKE '%苏绣%';

-- 3. 建索引，方便时间轴按年代筛选
CREATE INDEX IF NOT EXISTS idx_heritage_era ON heritage(era);

-- 4. 查看结果
SELECT id, title, era, level, location FROM heritage ORDER BY era, id;
