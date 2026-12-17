-- Customer service phone and business address supplied by the client (December 2026).
-- Shown in the footer, on Contact and at checkout. Only fills them where they are still
-- empty, so anything already typed in the admin panel is kept.

INSERT INTO `settings` (`key`, `value`) VALUES ('contactPhone', '+1 (813) 260-5666')
ON DUPLICATE KEY UPDATE `value` = IF(TRIM(`value`) = '', VALUES(`value`), `value`);
--> statement-breakpoint
INSERT INTO `settings` (`key`, `value`) VALUES ('address', '7035 Sky Dr\nWesley Chapel, FL 33545')
ON DUPLICATE KEY UPDATE `value` = IF(TRIM(`value`) = '', VALUES(`value`), `value`);
