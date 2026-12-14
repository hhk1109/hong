-- ============================================================
-- 主页「村民」模块扩展：补充游戏里已出现、但尚未加入主页的村民
-- 新增：皮埃尔（杂货店）/ 威利（沙滩）/ 罗宾（木匠）/ 克林特（铁匠）
-- 幂等：按 name + cat 判断，重复执行不会插入重复条目
-- ============================================================

INSERT INTO `item` (`icon`, `name`, `cat`, `description`, `sort_order`, `enabled`)
SELECT t.`icon`, t.`name`, t.`cat`, t.`description`, t.`sort_order`, 1
FROM (
    SELECT '🧑‍💼' AS `icon`, '皮埃尔' AS `name`, 'villager' AS `cat`,
           '皮埃尔的杂货店店主，当季种子与农产收购都找他。' AS `description`, 17 AS `sort_order`
    UNION ALL SELECT '🧔‍♂️', '威利', 'villager', '沙滩上的老渔夫，懂鱼也懂海。', 18
    UNION ALL SELECT '👩‍🔧', '罗宾', 'villager', '木匠与工具匠，负责房屋扩建和工具升级。', 19
    UNION ALL SELECT '⚒️', '克林特', 'villager', '铁匠铺的主人，替你熔炼矿石、打造工具。', 20
) AS t
WHERE NOT EXISTS (
    SELECT 1 FROM `item` i WHERE i.`name` = t.`name` AND i.`cat` = 'villager'
);
