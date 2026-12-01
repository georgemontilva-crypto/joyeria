-- Product data dictated by the client (December 2026): correct names, lengths,
-- weights and prices for twelve pieces, and an Anklets category for the two
-- pieces that are anklets rather than bracelets. Applied by slug; a no-op on an
-- empty database, where the seed already carries the same data.

INSERT INTO `categories` (`slug`, `name_en`, `name_es`, `description_en`, `description_es`, `image`, `sort_order`)
SELECT 'anklets', 'Anklets', 'Tobilleras', 'Mariner-link anklets with a charm.', 'Tobilleras de eslabón marinero con dije.', '/catalog/v3/tricolor-charm-bracelet-1.jpg', 5
FROM DUAL
WHERE EXISTS (SELECT 1 FROM `products`)
  AND NOT EXISTS (SELECT 1 FROM `categories` c WHERE c.`slug` = 'anklets');
--> statement-breakpoint
UPDATE `collections` SET `description_en` = 'The oval anchor link, carried across a chain, bracelets, anklets and studs.' WHERE `slug` = 'mariner-link' AND `description_en` = 'The oval anchor link, carried across a chain, bracelets and studs.';
--> statement-breakpoint
UPDATE `collections` SET `description_es` = 'El eslabón ovalado tipo ancla, en cadena, pulseras, tobilleras y topos.' WHERE `slug` = 'mariner-link' AND `description_es` = 'El eslabón ovalado tipo ancla, en cadena, pulseras y topos.';
--> statement-breakpoint
UPDATE `products` SET
  `description_en` = 'Rounded oval mariner links, each crossed by a center bar. At 18 inches the chain rests just below the collarbone.',
  `description_es` = 'Eslabones marineros ovalados y abombados, cada uno cruzado por una barra central. Con 18 pulgadas, la cadena descansa justo debajo de la clavícula.',
  `details_en` = 'Metal: Yellow gold\nLink: Puffed mariner\nLength: 18 in\nWeight: 5 g',
  `details_es` = 'Metal: Oro amarillo\nEslabón: Marinero abombado\nLargo: 18 pulgadas\nPeso: 5 g',
  `price_cents` = 90000
WHERE `slug` = 'mariner-chain';
--> statement-breakpoint
UPDATE `products` SET
  `name_en` = 'Two-tone mariner bracelet',
  `name_es` = 'Pulsera marinera en dos oros',
  `description_en` = 'Slim mariner links that alternate yellow and white gold, with an extension chain to adjust the fit.',
  `description_es` = 'Eslabones marineros delgados que alternan oro amarillo y oro blanco, con cadena de extensión para ajustar el largo.',
  `details_en` = 'Metal: Yellow and white gold\nLink: Fine mariner\nLength: 7 in\nWeight: 2.35 g\nClosure: Clasp with extension chain',
  `details_es` = 'Metal: Oro amarillo y oro blanco\nEslabón: Marinero fino\nLargo: 7 pulgadas\nPeso: 2.35 g\nCierre: Broche con cadena de extensión',
  `price_cents` = 45000
WHERE `slug` = 'tricolor-mariner-bracelet';
--> statement-breakpoint
UPDATE `products` SET
  `details_en` = 'Metal: Yellow gold\nLink: Flat link\nLength: 7 in\nWeight: 1.7 g',
  `details_es` = 'Metal: Oro amarillo\nEslabón: Plano\nLargo: 7 pulgadas\nPeso: 1.7 g',
  `price_cents` = 32000
WHERE `slug` = 'flat-link-bracelet';
--> statement-breakpoint
UPDATE `products` SET
  `details_en` = 'Metal: Yellow gold\nLink: Bismark weave\nDetail: Diamond-cut center plate\nLength: 6 in\nWeight: 2.63 g',
  `details_es` = 'Metal: Oro amarillo\nEslabón: Tejido bismark\nDetalle: Placa central diamantada\nLargo: 6 pulgadas\nPeso: 2.63 g',
  `price_cents` = 50000
WHERE `slug` = 'bismark-bracelet';
--> statement-breakpoint
UPDATE `products` SET
  `name_en` = 'Mariner anklet with dolphin charm',
  `name_es` = 'Tobillera marinera con delfín',
  `description_en` = 'A mariner-link anklet with a small dolphin charm near the clasp and an extension chain to adjust the fit.',
  `description_es` = 'Tobillera de eslabón marinero con un pequeño dije de delfín junto al broche y cadena de extensión para ajustar el largo.',
  `details_en` = 'Metal: Yellow gold\nLink: Mariner\nDetail: Dolphin charm\nLength: 10 in\nWeight: 5 g\nClosure: Clasp with extension chain',
  `details_es` = 'Metal: Oro amarillo\nEslabón: Marinero\nDetalle: Dije de delfín\nLargo: 10 pulgadas\nPeso: 5 g\nCierre: Broche con cadena de extensión',
  `price_cents` = 95000
WHERE `slug` = 'dolphin-charm-bracelet';
--> statement-breakpoint
UPDATE `products` SET
  `name_en` = 'Tricolor mariner anklet with charm',
  `name_es` = 'Tobillera marinera en tres oros con dije',
  `description_en` = 'A mariner-link anklet in three golds, yellow, white and rose, with a small sculpted charm hanging from the chain.',
  `description_es` = 'Tobillera de eslabón marinero en tres oros, amarillo, blanco y rosado, con un pequeño dije esculpido que cuelga de la cadena.',
  `details_en` = 'Metal: Yellow, white and rose gold\nLink: Mariner\nDetail: Sculpted charm\nLength: 9.5 in\nWeight: 5 g',
  `details_es` = 'Metal: Oro amarillo, blanco y rosado\nEslabón: Marinero\nDetalle: Dije esculpido\nLargo: 9.5 pulgadas\nPeso: 5 g',
  `price_cents` = 95000
WHERE `slug` = 'tricolor-charm-bracelet';
--> statement-breakpoint
UPDATE `products` SET
  `details_en` = 'Metal: Yellow gold\nLink: Bismark weave\nLength: 24 in\nWeight: 8 g',
  `details_es` = 'Metal: Oro amarillo\nEslabón: Tejido bismark\nLargo: 24 pulgadas\nPeso: 8 g',
  `price_cents` = 156000
WHERE `slug` = 'bismark-chain';
--> statement-breakpoint
UPDATE `products` SET
  `description_en` = 'A pair of 3 mm round emeralds in gold claw settings.',
  `description_es` = 'Un par de esmeraldas redondas de 3 mm en engaste de garras de oro.',
  `details_en` = 'Metal: Yellow gold\nStone: Emerald, round, 3 mm\nSetting: Claw',
  `details_es` = 'Metal: Oro amarillo\nPiedra: Esmeralda, redonda, 3 mm\nEngaste: Garras',
  `price_cents` = 25000
WHERE `slug` = 'emerald-studs';
--> statement-breakpoint
UPDATE `products` SET
  `description_en` = 'A round natural emerald held in four claws, beneath a bail set with natural diamonds. It hangs from an 18-inch Egyptian-weave chain.',
  `description_es` = 'Una esmeralda natural redonda sujeta por cuatro garras, bajo un pasacadena con diamantes naturales. Cuelga de una cadena de tejido egipcio de 18 pulgadas.',
  `details_en` = 'Metal: Yellow gold\nStone: Natural emerald\nBail: Natural diamonds\nChain: Egyptian weave, 18 in\nWeight: 2.84 g',
  `details_es` = 'Metal: Oro amarillo\nPiedra: Esmeralda natural\nPasacadena: Diamantes naturales\nCadena: Tejido egipcio, 18 pulgadas\nPeso: 2.84 g'
WHERE `slug` = 'emerald-solitaire-pendant';
--> statement-breakpoint
UPDATE `products` SET
  `name_en` = 'Hammered curb chain',
  `name_es` = 'Cadena martillada',
  `description_en` = 'Wide curb links hammered flat and polished, so the chain lies level against the skin and catches the light along its 24 inches.',
  `description_es` = 'Eslabones barbados anchos, martillados hasta quedar planos y pulidos, para que la cadena descanse a ras de la piel y refleje la luz en sus 24 pulgadas.',
  `details_en` = 'Metal: Yellow gold\nLink: Hammered curb\nLength: 24 in\nWeight: 11.34 g',
  `details_es` = 'Metal: Oro amarillo\nEslabón: Barbado martillado\nLargo: 24 pulgadas\nPeso: 11.34 g',
  `price_cents` = 220000
WHERE `slug` = 'flat-curb-chain';
--> statement-breakpoint
UPDATE `products` SET
  `name_en` = 'Cuban weave chain',
  `name_es` = 'Cadena de tejido cubano',
  `description_en` = 'Close-set Cuban links with a rounded profile and a steady weight. A 24-inch chain that works alone or with a pendant.',
  `description_es` = 'Eslabones cubanos cerrados, de perfil redondeado y buen peso. Una cadena de 24 pulgadas para llevar sola o con dije.',
  `details_en` = 'Metal: Yellow gold\nLink: Cuban\nLength: 24 in\nWeight: 8 g',
  `details_es` = 'Metal: Oro amarillo\nEslabón: Cubano\nLargo: 24 pulgadas\nPeso: 8 g',
  `price_cents` = 156000
WHERE `slug` = 'curb-chain';
--> statement-breakpoint
UPDATE `products` SET
  `name_en` = 'Adjustable bead bracelet with emerald',
  `name_es` = 'Pulsera ajustable de balines con esmeralda',
  `description_en` = '4 mm gold beads strung in a row around a central square-cut emerald, finished with an adjustable cord closure.',
  `description_es` = 'Balines de oro de 4 mm en hilera alrededor de una esmeralda central de talla cuadrada, con cierre de cordón ajustable.',
  `details_en` = 'Metal: Yellow gold\nBeads: 4 mm\nStone: Emerald, square cut\nWeight: 3.78 g\nClosure: Adjustable cord',
  `details_es` = 'Metal: Oro amarillo\nBalines: 4 mm\nPiedra: Esmeralda, talla cuadrada\nPeso: 3.78 g\nCierre: Cordón ajustable',
  `price_cents` = 95000
WHERE `slug` = 'emerald-bead-bracelet';
--> statement-breakpoint
UPDATE `products` SET `category_id` = (SELECT `id` FROM `categories` WHERE `slug` = 'anklets')
WHERE `slug` IN ('dolphin-charm-bracelet', 'tricolor-charm-bracelet')
  AND EXISTS (SELECT 1 FROM `categories` WHERE `slug` = 'anklets');
