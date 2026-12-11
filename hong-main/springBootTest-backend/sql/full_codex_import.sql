-- 星露谷出货箱全物品图鉴导入（由 scripts/import_codex_items.py 生成）
-- 幂等：按 name 去重，已存在条目不覆盖（保留后台已维护的数值）
USE `stardew`;

INSERT INTO `item` (`icon`, `name`, `cat`, `description`, `price`, `stock`, `sort_order`, `enabled`)
SELECT t.`icon`, t.`name`, t.`cat`, t.`description`, t.`price`, -1, t.`price`, 1
FROM (
  SELECT '🌿' AS `icon`, '野山葵' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 25g。' AS `description`, 25 AS `price`
  UNION ALL
  SELECT '🌼' AS `icon`, '黄水仙' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🌱' AS `icon`, '韭葱' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🌼' AS `icon`, '蒲公英' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🌱' AS `icon`, '防风草' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 35g。' AS `description`, 35 AS `price`
  UNION ALL
  SELECT '🥕' AS `icon`, '山洞萝卜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 25g。' AS `description`, 25 AS `price`
  UNION ALL
  SELECT '🥥' AS `icon`, '椰子' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🌵' AS `icon`, '仙人掌果子' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 35g。' AS `description`, 35 AS `price`
  UNION ALL
  SELECT '🍌' AS `icon`, '香蕉' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🫗' AS `icon`, '树液' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 2g。' AS `description`, 2 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '大鸡蛋（白色）' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 95g。' AS `description`, 95 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '蛋（白色）' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '蛋（棕色）' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '大鸡蛋（棕色）' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 95g。' AS `description`, 95 AS `price`
  UNION ALL
  SELECT '🥛' AS `icon`, '牛奶' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🥛' AS `icon`, '大壶牛奶' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🫛' AS `icon`, '青豆' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🥦' AS `icon`, '花椰菜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 175g。' AS `description`, 175 AS `price`
  UNION ALL
  SELECT '🥔' AS `icon`, '土豆' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🧄' AS `icon`, '蒜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🥬' AS `icon`, '甘蓝菜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🌿' AS `icon`, '大黄' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 220g。' AS `description`, 220 AS `price`
  UNION ALL
  SELECT '🍈' AS `icon`, '甜瓜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🍅' AS `icon`, '西红柿' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '羊肚菌' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🫐' AS `icon`, '蓝莓' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🌿' AS `icon`, '蕨菜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🌶️' AS `icon`, '辣椒' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🌾' AS `icon`, '小麦' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 25g。' AS `description`, 25 AS `price`
  UNION ALL
  SELECT '🥕' AS `icon`, '萝卜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 35g。' AS `description`, 35 AS `price`
  UNION ALL
  SELECT '🥬' AS `icon`, '红叶卷心菜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 260g。' AS `description`, 260 AS `price`
  UNION ALL
  SELECT '⭐' AS `icon`, '杨桃' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '🌽' AS `icon`, '玉米' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🌾' AS `icon`, '未碾米' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🍆' AS `icon`, '茄子' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🥬' AS `icon`, '洋蓟' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 160g。' AS `description`, 160 AS `price`
  UNION ALL
  SELECT '🎃' AS `icon`, '南瓜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 320g。' AS `description`, 320 AS `price`
  UNION ALL
  SELECT '🥬' AS `icon`, '小白菜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🍠' AS `icon`, '山药' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 160g。' AS `description`, 160 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '鸡油菌' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 165g。' AS `description`, 165 AS `price`
  UNION ALL
  SELECT '🔴' AS `icon`, '蔓越莓' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 75g。' AS `description`, 75 AS `price`
  UNION ALL
  SELECT '🌲' AS `icon`, '冬青树' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🟣' AS `icon`, '甜菜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '鸵鸟蛋' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 800g。' AS `description`, 800 AS `price`
  UNION ALL
  SELECT '🫐' AS `icon`, '美洲大树莓' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 25g。' AS `description`, 25 AS `price`
  UNION ALL
  SELECT '🌾' AS `icon`, '苋菜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🍺' AS `icon`, '淡啤酒' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🍺' AS `icon`, '啤酒花' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 25g。' AS `description`, 25 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '虚空蛋' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🥫' AS `icon`, '蛋黄酱' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥫' AS `icon`, '鸭蛋黄酱' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 125g。' AS `description`, 125 AS `price`
  UNION ALL
  SELECT '🥫' AS `icon`, '虚空蛋黄酱' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 375g。' AS `description`, 375 AS `price`
  UNION ALL
  SELECT '🟤' AS `icon`, '粘土' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 15g。' AS `description`, 15 AS `price`
  UNION ALL
  SELECT '🟠' AS `icon`, '铜锭' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⚪' AS `icon`, '铁锭' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🟡' AS `icon`, '金锭' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 600g。' AS `description`, 600 AS `price`
  UNION ALL
  SELECT '⚙️' AS `icon`, '铱锭' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 1200g。' AS `description`, 1200 AS `price`
  UNION ALL
  SELECT '💎' AS `icon`, '精炼石英' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍯' AS `icon`, '蜂蜜（任何类型）' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥫' AS `icon`, '腌菜（任何类型）' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍯' AS `icon`, '果酱（任何类型）' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍺' AS `icon`, '啤酒' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍷' AS `icon`, '果酒（任何类型）' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🧃' AS `icon`, '果汁（任何类型）' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🌺' AS `icon`, '虞美人花' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🔶' AS `icon`, '铜矿石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 25g。' AS `description`, 25 AS `price`
  UNION ALL
  SELECT '🔷' AS `icon`, '铁矿石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 55g。' AS `description`, 55 AS `price`
  UNION ALL
  SELECT '⚫' AS `icon`, '煤炭' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 15g。' AS `description`, 15 AS `price`
  UNION ALL
  SELECT '🥇' AS `icon`, '黄金矿石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '⚙️' AS `icon`, '铱矿石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🪵' AS `icon`, '木材' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 2g。' AS `description`, 2 AS `price`
  UNION ALL
  SELECT '🪨' AS `icon`, '石头' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 2g。' AS `description`, 2 AS `price`
  UNION ALL
  SELECT '🐚' AS `icon`, '鹦鹉螺' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🪸' AS `icon`, '珊瑚' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🐚' AS `icon`, '彩虹贝壳' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🫐' AS `icon`, '香味浆果' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🦔' AS `icon`, '海胆' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🍇' AS `icon`, '葡萄' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🧅' AS `icon`, '大葱' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🍓' AS `icon`, '草莓' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🫛' AS `icon`, '甜豌豆' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '普通蘑菇' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🍒' AS `icon`, '野梅' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 25g。' AS `description`, 25 AS `price`
  UNION ALL
  SELECT '🌰' AS `icon`, '榛子' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🫐' AS `icon`, '黑莓' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🥕' AS `icon`, '冬根' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🔮' AS `icon`, '水晶果' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🌰' AS `icon`, '雪山药' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💎' AS `icon`, '宝石甜莓' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 3000g。' AS `description`, 3000 AS `price`
  UNION ALL
  SELECT '🌸' AS `icon`, '番红花' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '红蘑菇' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🌻' AS `icon`, '向日葵' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '紫蘑菇' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🧀' AS `icon`, '奶酪' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🧀' AS `icon`, '山羊奶酪' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '🧵' AS `icon`, '布料' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '松露' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 800g。' AS `description`, 800 AS `price`
  UNION ALL
  SELECT '🫗' AS `icon`, '松露油' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 1400g。' AS `description`, 1400 AS `price`
  UNION ALL
  SELECT '☕' AS `icon`, '咖啡豆' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 15g。' AS `description`, 15 AS `price`
  UNION ALL
  SELECT '🥛' AS `icon`, '羊奶' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🥛' AS `icon`, '大瓶羊奶' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🧶' AS `icon`, '动物毛' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 340g。' AS `description`, 340 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '鸭蛋' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🪶' AS `icon`, '鸭毛' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 175g。' AS `description`, 175 AS `price`
  UNION ALL
  SELECT '🥫' AS `icon`, '鱼籽酱' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '🐰' AS `icon`, '兔子的脚' AS `name`, 'animal' AS `cat`, '出货图鉴收录 · animal · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🥫' AS `icon`, '腌鱼籽' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🍷' AS `icon`, '上古水果' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 550g。' AS `description`, 550 AS `price`
  UNION ALL
  SELECT '🍯' AS `icon`, '蜂蜜酒' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🌷' AS `icon`, '郁金香' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🌼' AS `icon`, '夏季亮片' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 90g。' AS `description`, 90 AS `price`
  UNION ALL
  SELECT '🌹' AS `icon`, '玫瑰仙子' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 290g。' AS `description`, 290 AS `price`
  UNION ALL
  SELECT '🌸' AS `icon`, '蓝爵' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍎' AS `icon`, '苹果' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍵' AS `icon`, '绿茶' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🍑' AS `icon`, '杏子' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 75g。' AS `description`, 75 AS `price`
  UNION ALL
  SELECT '🍊' AS `icon`, '橙子' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍑' AS `icon`, '桃子' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🍎' AS `icon`, '石榴' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 140g。' AS `description`, 140 AS `price`
  UNION ALL
  SELECT '🍒' AS `icon`, '樱桃' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🐛' AS `icon`, '虫肉' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 10g。' AS `description`, 10 AS `price`
  UNION ALL
  SELECT '🪵' AS `icon`, '硬木' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🍯' AS `icon`, '枫糖浆' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🫗' AS `icon`, '橡树树脂' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🫗' AS `icon`, '松焦油' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🟢' AS `icon`, '史莱姆泥' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🦇' AS `icon`, '蝙蝠翅膀' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 175g。' AS `description`, 175 AS `price`
  UNION ALL
  SELECT '☀️' AS `icon`, '太阳精华' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🌑' AS `icon`, '虚空精华' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🧵' AS `icon`, '纤维' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 1g。' AS `description`, 1 AS `price`
  UNION ALL
  SELECT '🔋' AS `icon`, '电池组' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥫' AS `icon`, '恐龙蛋黄酱' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 550g。' AS `description`, 550 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '鱼籽（任何类型）' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🦑' AS `icon`, '鱿鱼墨汁' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🍵' AS `icon`, '茶叶' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🫚' AS `icon`, '姜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🥔' AS `icon`, '芋头' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍍' AS `icon`, '菠萝' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '🥭' AS `icon`, '芒果' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 1000g。' AS `description`, 1000 AS `price`
  UNION ALL
  SELECT '🔴' AS `icon`, '火山晶石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '熔岩菇' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '骨头碎片' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '☢️' AS `icon`, '放射性矿石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '☢️' AS `icon`, '放射性矿锭' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '熏鱼（任何类型）' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🌿' AS `icon`, '苔藓' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 5g。' AS `description`, 5 AS `price`
  UNION ALL
  SELECT '🫗' AS `icon`, '神秘糖浆' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍇' AS `icon`, '葡萄干' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍎' AS `icon`, '果干（任何类型）' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '蘑菇干货（任何类型）' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🥕' AS `icon`, '胡萝卜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🥒' AS `icon`, '金皮西葫芦' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '🥦' AS `icon`, '西蓝花' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍈' AS `icon`, '霜瓜' AS `name`, 'crop' AS `cat`, '出货图鉴收录 · crop · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🐡' AS `icon`, '河豚' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '鳀鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '金枪鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐠' AS `icon`, '沙丁鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '鲷鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 45g。' AS `description`, 45 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '大嘴鲈鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '小嘴鲈鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '虹鳟鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 75g。' AS `description`, 75 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '鲑鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🐸' AS `icon`, '蛙鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '大眼鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '河鲈' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 45g。' AS `description`, 45 AS `price`
  UNION ALL
  SELECT '🎏' AS `icon`, '鲤鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '鲶鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '狗鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '太阳鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '红鲻鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '鲱鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🐍' AS `icon`, '鳗鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🐙' AS `icon`, '章鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '红鲷鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🦑' AS `icon`, '鱿鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🌿' AS `icon`, '海草' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 15g。' AS `description`, 15 AS `price`
  UNION ALL
  SELECT '🌿' AS `icon`, '绿藻' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🥒' AS `icon`, '海参' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🥒' AS `icon`, '大海参' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 500g。' AS `description`, 500 AS `price`
  UNION ALL
  SELECT '👻' AS `icon`, '鬼鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🌿' AS `icon`, '白藻' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '石鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '绯红鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 1500g。' AS `description`, 1500 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '鲅鲼鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🧊' AS `icon`, '冰柱鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 500g。' AS `description`, 500 AS `price`
  UNION ALL
  SELECT '🌋' AS `icon`, '岩浆鳗鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 700g。' AS `description`, 700 AS `price`
  UNION ALL
  SELECT '🦈' AS `icon`, '传说之鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 5000g。' AS `description`, 5000 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '沙鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '蝎鲤鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '比目鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '午夜鲤鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 500g。' AS `description`, 500 AS `price`
  UNION ALL
  SELECT '🐚' AS `icon`, '蛤' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 20g。' AS `description`, 20 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '变种鲤鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '鲟鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🐯' AS `icon`, '虎纹鳟鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '大头鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '罗非鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 70g。' AS `description`, 70 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '鲢鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '麻哈脂鲤' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '青花鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '西鲱' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '蛇齿单线鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '大比目鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🦞' AS `icon`, '龙虾' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '🦞' AS `icon`, '小龙虾' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🦀' AS `icon`, '螃蟹' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐚' AS `icon`, '鸟蛤' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🐚' AS `icon`, '蚌' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🦐' AS `icon`, '虾' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🐌' AS `icon`, '蜗牛' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🐚' AS `icon`, '玉黍螺' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 60g。' AS `description`, 60 AS `price`
  UNION ALL
  SELECT '🦪' AS `icon`, '牡蛎' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 40g。' AS `description`, 40 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '木跃鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🧊' AS `icon`, '冰川鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '虚空鲑鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🟢' AS `icon`, '史莱姆鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🦑' AS `icon`, '午夜鱿鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '👻' AS `icon`, '幽灵鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '水滴鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '黄貂鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '狮子鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '蓝铁饼鱼' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🔵' AS `icon`, '河凝胶' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '🔵' AS `icon`, '洞穴凝胶' AS `name`, 'fish' AS `cat`, '出货图鉴收录 · fish · 官方售价 30g。' AS `description`, 30 AS `price`
  UNION ALL
  SELECT '💚' AS `icon`, '绿宝石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 180g。' AS `description`, 180 AS `price`
  UNION ALL
  SELECT '💙' AS `icon`, '海蓝宝石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '❤️' AS `icon`, '红宝石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 350g。' AS `description`, 350 AS `price`
  UNION ALL
  SELECT '🟪' AS `icon`, '紫水晶' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '💛' AS `icon`, '黄水晶' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '💚' AS `icon`, '翡翠' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '💎' AS `icon`, '钻石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 750g。' AS `description`, 750 AS `price`
  UNION ALL
  SELECT '🌈' AS `icon`, '五彩碎片' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 2000g。' AS `description`, 2000 AS `price`
  UNION ALL
  SELECT '⚪' AS `icon`, '石英' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 25g。' AS `description`, 25 AS `price`
  UNION ALL
  SELECT '🔴' AS `icon`, '火水晶' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 110g。' AS `description`, 110 AS `price`
  UNION ALL
  SELECT '💧' AS `icon`, '泪晶' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🟫' AS `icon`, '地晶' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟩' AS `icon`, '透闪石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬛' AS `icon`, '黑方石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬜' AS `icon`, '重晶石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟩' AS `icon`, '青泥石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬜' AS `icon`, '方解石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬜' AS `icon`, '白云石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬜' AS `icon`, '硅钙石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟩' AS `icon`, '氟磷灰石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟨' AS `icon`, '杰明石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🧡' AS `icon`, '日光榴石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💚' AS `icon`, '绿水晶矿' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🩶' AS `icon`, '铁铅矿' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💙' AS `icon`, '蓝晶石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🌙' AS `icon`, '酸性月岩' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💚' AS `icon`, '孔雀石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟦' AS `icon`, '柱星叶石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💛' AS `icon`, '柠檬石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬜' AS `icon`, '新硅钙石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💛' AS `icon`, '雌黄' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟢' AS `icon`, '石化史莱姆' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⚡' AS `icon`, '雷公蛋' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟡' AS `icon`, '黄铁矿' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🌊' AS `icon`, '海洋石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🔮' AS `icon`, '幽灵水晶' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟤' AS `icon`, '虎眼石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💚' AS `icon`, '碧玉' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🔮' AS `icon`, '猫眼石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '❤️' AS `icon`, '赤红猫眼石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💙' AS `icon`, '天青石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬜' AS `icon`, '大理石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟨' AS `icon`, '沙岩' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🩶' AS `icon`, '花岗岩' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬛' AS `icon`, '玄武岩' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬜' AS `icon`, '石灰石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟫' AS `icon`, '皂石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟥' AS `icon`, '赤铁矿' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🟫' AS `icon`, '泥石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬛' AS `icon`, '黑曜石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⬛' AS `icon`, '板岩' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💠' AS `icon`, '精灵石' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🏺' AS `icon`, '陶瓷碎片' AS `name`, 'ore' AS `cat`, '出货图鉴收录 · ore · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍳' AS `icon`, '煎鸡蛋' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 35g。' AS `description`, 35 AS `price`
  UNION ALL
  SELECT '🍳' AS `icon`, '煎蛋卷' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🥗' AS `icon`, '沙拉' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 110g。' AS `description`, 110 AS `price`
  UNION ALL
  SELECT '🥦' AS `icon`, '乳酪花椰菜' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '烤鱼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 75g。' AS `description`, 75 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '防风草汤' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥘' AS `icon`, '蔬菜杂烩' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🍳' AS `icon`, '完美早餐' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🦑' AS `icon`, '炸鱿鱼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍞' AS `icon`, '奇怪的小面包' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🥗' AS `icon`, '幸运午餐' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🍄' AS `icon`, '炒蘑菇' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍕' AS `icon`, '披萨' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '豆类火锅' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🍠' AS `icon`, '琉璃山药' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '惊喜鲤鱼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🥔' AS `icon`, '薯饼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🥞' AS `icon`, '薄煎饼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 80g。' AS `description`, 80 AS `price`
  UNION ALL
  SELECT '🍽️' AS `icon`, '鲑鱼晚餐' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🌯' AS `icon`, '鱼肉卷' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '香酥鲈鱼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🌶️' AS `icon`, '爆炒青椒' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍞' AS `icon`, '面包' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 90g。' AS `description`, 90 AS `price`
  UNION ALL
  SELECT '🥥' AS `icon`, '椰汁汤' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '鳗鱼汤' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🍰' AS `icon`, '巧克力蛋糕' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍰' AS `icon`, '粉红蛋糕' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🥧' AS `icon`, '大黄派' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 240g。' AS `description`, 240 AS `price`
  UNION ALL
  SELECT '🍪' AS `icon`, '饼干' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🍝' AS `icon`, '意大利面' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '炒鳗鱼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🌶️' AS `icon`, '香辣鳗鱼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍣' AS `icon`, '生鱼片' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍣' AS `icon`, '生鱼寿司' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🌮' AS `icon`, '墨西哥薄饼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍽️' AS `icon`, '红之盛宴' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🍆' AS `icon`, '帕尔玛奶酪茄子' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🍮' AS `icon`, '大米布丁' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍦' AS `icon`, '冰淇淋' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 120g。' AS `description`, 120 AS `price`
  UNION ALL
  SELECT '🥧' AS `icon`, '蓝莓千层酥' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🍂' AS `icon`, '秋日恩赐' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🎃' AS `icon`, '南瓜汤' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍔' AS `icon`, '巨无霸餐' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🍯' AS `icon`, '红莓酱' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🍞' AS `icon`, '塞料面包' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🥗' AS `icon`, '农夫午餐' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🍔' AS `icon`, '救生汉堡' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🐟' AS `icon`, '海之菜肴' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '矿工特供' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🥔' AS `icon`, '块茎拼盘' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '☕' AS `icon`, '三倍浓缩咖啡' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🍮' AS `icon`, '海藻布丁' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '海藻汤' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '清汤' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍮' AS `icon`, '葡萄干布丁' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🥬' AS `icon`, '水煮洋蓟' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🍛' AS `icon`, '蔬菜什锦盖饭' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🌰' AS `icon`, '烤榛子' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥧' AS `icon`, '南瓜派' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 300g。' AS `description`, 300 AS `price`
  UNION ALL
  SELECT '🥗' AS `icon`, '萝卜沙拉' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥗' AS `icon`, '水果沙拉' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🥧' AS `icon`, '黑莓脆皮饼' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍬' AS `icon`, '蔓越莓糖果' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 150g。' AS `description`, 150 AS `price`
  UNION ALL
  SELECT '🍞' AS `icon`, '意式烤面包' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥗' AS `icon`, '卷心菜沙拉' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🍛' AS `icon`, '意式蕨菜炖饭' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🧁' AS `icon`, '虞美人籽松糕' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '海鲜杂烩汤' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '🍲' AS `icon`, '烩鱼汤' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🐌' AS `icon`, '法式田螺' AS `name`, 'food' AS `cat`, '出货图鉴收录 · food · 官方售价 250g。' AS `description`, 250 AS `price`
  UNION ALL
  SELECT '📜' AS `icon`, '矮人卷轴Ⅰ' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '📜' AS `icon`, '矮人卷轴Ⅱ' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '📜' AS `icon`, '矮人卷轴Ⅲ' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 400g。' AS `description`, 400 AS `price`
  UNION ALL
  SELECT '📜' AS `icon`, '矮人卷轴Ⅳ' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 600g。' AS `description`, 600 AS `price`
  UNION ALL
  SELECT '🏺' AS `icon`, '有缺口的土罐' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🏹' AS `icon`, '箭头' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🪆' AS `icon`, '古代玩偶' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💍' AS `icon`, '精灵珠宝' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '咀嚼洁齿棒' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🪭' AS `icon`, '装饰用扇子' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🥚' AS `icon`, '恐龙蛋' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 500g。' AS `description`, 500 AS `price`
  UNION ALL
  SELECT '💿' AS `icon`, '稀有圆盘' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 1000g。' AS `description`, 1000 AS `price`
  UNION ALL
  SELECT '🗡️' AS `icon`, '古剑' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 500g。' AS `description`, 500 AS `price`
  UNION ALL
  SELECT '🥄' AS `icon`, '生锈的汤匙' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⚙️' AS `icon`, '生锈的靴刺' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '⚙️' AS `icon`, '生锈的齿轮' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐔' AS `icon`, '鸡雕像' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🌰' AS `icon`, '古代种子' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 1000g。' AS `description`, 1000 AS `price`
  UNION ALL
  SELECT '🪓' AS `icon`, '史前工具' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '⭐' AS `icon`, '干海星' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '⚓' AS `icon`, '锚' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🔷' AS `icon`, '玻璃碎片' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '骨笛' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🪓' AS `icon`, '史前手斧' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🪖' AS `icon`, '矮人头盔' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '⚙️' AS `icon`, '矮人小工具' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🥁' AS `icon`, '古代鼓' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 200g。' AS `description`, 200 AS `price`
  UNION ALL
  SELECT '🎭' AS `icon`, '黄金面具' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 1000g。' AS `description`, 1000 AS `price`
  UNION ALL
  SELECT '🏆' AS `icon`, '黄金遗物' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 1000g。' AS `description`, 1000 AS `price`
  UNION ALL
  SELECT '🪆' AS `icon`, '诡异玩偶' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 500g。' AS `description`, 500 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '史前肩胛骨' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '史前胫骨' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '💀' AS `icon`, '史前头骨' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '手部骨骼' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '史前肋骨' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '史前脊椎骨' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🦴' AS `icon`, '尾部骨骼' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 100g。' AS `description`, 100 AS `price`
  UNION ALL
  SELECT '🐚' AS `icon`, '鹦鹉螺化石' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🦎' AS `icon`, '两栖动物化石' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🌴' AS `icon`, '棕榈化石' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
  UNION ALL
  SELECT '🦗' AS `icon`, '三叶虫' AS `name`, 'special' AS `cat`, '出货图鉴收录 · special · 官方售价 50g。' AS `description`, 50 AS `price`
) AS t
WHERE NOT EXISTS (SELECT 1 FROM `item` i WHERE i.`name` = t.`name`);
