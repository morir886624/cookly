-- ============================================================================
-- COOKLY - Jeu de données de test
-- ============================================================================
-- Ce fichier contient des données de test pour le développement
-- À exécuter APRÈS database_schema.sql
-- ============================================================================
-- ============================================================================
-- UTILISATEURS DE TEST
-- ============================================================================
-- Mot de passe pour tous : "1234"
INSERT INTO
  Users (
    name,
    surname,
    pseudonyme,
    email,
    password_hash,
    role_id,
    is_active,
    email_verified
  )
VALUES
  -- Admin user                                                                                       
  (
    'Admin',
    'System',
    'AdminCookly',
    'admin@cookly.fr',
    '$2b$10$KTYHtxzrXYhXvTqNF1dg8OWDjZ7hIoHkdzqw5N8vKBRm3sik3SYJ2',
    3,
    TRUE,
    TRUE
  ),
  -- Moderator user                                                                                   
  (
    'Modo',
    'Moderator',
    'ModoCookly',
    'modo@cookly.fr',
    '$2b$10$KTYHtxzrXYhXvTqNF1dg8OWDjZ7hIoHkdzqw5N8vKBRm3sik3SYJ2',
    2,
    TRUE,
    TRUE
  ),
  -- Regular users                                                                                    
  (
    'Marie',
    'Dupont',
    'ChefMarie',
    'marie@example.com',
    '$2b$10$KTYHtxzrXYhXvTqNF1dg8OWDjZ7hIoHkdzqw5N8vKBRm3sik3SYJ2',
    1,
    TRUE,
    TRUE
  ),
  (
    'Thomas',
    'Bernard',
    'TomCook',
    'thomas@example.com',
    '$2b$10$KTYHtxzrXYhXvTqNF1dg8OWDjZ7hIoHkdzqw5N8vKBRm3sik3SYJ2',
    1,
    TRUE,
    TRUE
  ),
  (
    'Sophie',
    'Martin',
    'SophieFood',
    'sophie@example.com',
    '$2b$10$KTYHtxzrXYhXvTqNF1dg8OWDjZ7hIoHkdzqw5N8vKBRm3sik3SYJ2',
    1,
    TRUE,
    TRUE
  ),
  (
    'Lucas',
    'Petit',
    'LucasChef',
    'lucas@example.com',
    '$2b$10$KTYHtxzrXYhXvTqNF1dg8OWDjZ7hIoHkdzqw5N8vKBRm3sik3SYJ2',
    1,
    TRUE,
    TRUE
  );

-- ============================================================================
-- PRÉFÉRENCES UTILISATEURS
-- ============================================================================
-- INSERT INTO
--   User_preferences (user_id, default_servings)
-- VALUES
--   (2, 4),
--   (3, 2),
--   (4, 6),
--   (5, 4);

-- ============================================================================
-- INGRÉDIENTS DE BASE
-- ============================================================================
INSERT INTO
  Ingredients (name, category_id)
VALUES
  -- Fruits & légumes (category_id = 1)
  ('Oignon', 1),
  ('Ail', 1),
  ('Carotte', 1),
  ('Pomme de terre', 1),
  ('Courgette', 1),
  ('Poivron', 1),
  ('Aubergine', 1),
  ('Épinards', 1),
  ('Citron', 1),
  ('Persil', 1),
  -- Viandes & poissons (category_id = 2)
  ('Poulet', 2),
  ('Bœuf haché', 2),
  ('Bœuf à bourguignon', 2),
  ('Thon', 2),
  -- Produits laitiers & œufs (category_id = 3)
  ('Lait', 3),
  ('Crème fraîche', 3),
  ('Beurre', 3),
  ('Œufs', 3),
  ('Fromage râpé', 3),
  ('Parmesan', 3),
  ('Mozzarella', 3),
  -- Épicerie (category_id = 4)
  ('Farine', 4),
  ('Sucre', 4),
  ('Sel', 4),
  ('Poivre', 4),
  ('Huile d''olive', 4),
  ('Pâtes', 4),
  ('Lasagnes', 4),
  ('Riz basmati', 4),
  ('Semoule', 4),
  ('Bouillon de légumes', 4),
  ('Bouillon de bœuf', 4),
  ('Bouillon de volaille', 4),
  ('Concentré de tomate', 4),
  ('Tomates concassées', 4),
  ('Lait de coco', 4),
  ('Lentilles corail', 4),
  ('Lentilles vertes', 4),
  ('Haricots rouges', 4),
  ('Haricots noirs', 4),
  ('Pois chiches', 4),
  ('Curry en poudre', 4),
  ('Curcuma', 4),
  ('Cumin', 4),
  ('Coriandre', 4),
  ('Garam masala', 4),
  ('Paprika fumée', 4),
  ('Ras-el-hanout', 4),
  ('Origan', 4),
  ('Thym', 4),
  ('Laurier', 4),
  ('Cannelle', 4),
  ('Poudre de chili', 4),
  ('Chocolat noir', 4),
  ('Vin rouge', 4),
  ('Miel', 4);

-- ============================================================================
-- UNITÉS AUTORISÉES PAR INGRÉDIENT
-- ============================================================================
-- Liquides : ml, cl, L (unit_id: 1=ml, 2=cl, 3=L)
INSERT INTO
  Ingredient_units (ingredient_id, unit_id)
VALUES
  -- Lait
  (15, 1),
  (15, 2),
  (15, 3),
  -- Crème fraîche
  (16, 1),
  (16, 2),
  (16, 3),
  -- Huile d'olive
  (26, 1),
  (26, 2),
  (26, 3),
  -- Lait de coco
  (36, 1),
  (36, 2),
  (36, 3),
  -- Vin rouge
  (55, 1),
  (55, 2),
  (55, 3),
  -- Bouillons
  (31, 1),
  (31, 2),
  (31, 3),
  (32, 1),
  (32, 2),
  (32, 3),
  (33, 1),
  (33, 2),
  (33, 3);

-- Solides : g, kg (unit_id: 4=g, 5=kg)
INSERT INTO
  Ingredient_units (ingredient_id, unit_id)
VALUES
  (1, 4),
  (1, 5), -- Oignon
  (2, 4),
  (2, 5), -- Ail
  (3, 4),
  (3, 5), -- Carotte
  (4, 4),
  (4, 5), -- Pomme de terre
  (5, 4),
  (5, 5), -- Courgette
  (6, 4),
  (6, 5), -- Poivron
  (7, 4),
  (7, 5), -- Aubergine
  (8, 4),
  (8, 5), -- Épinards
  (11, 4),
  (11, 5), -- Poulet
  (12, 4),
  (12, 5), -- Bœuf haché
  (13, 4),
  (13, 5), -- Bœuf à bourguignon
  (14, 4),
  (14, 5), -- Thon
  (17, 4),
  (17, 5), -- Beurre
  (19, 4), -- Fromage râpé
  (20, 4), -- Parmesan
  (21, 4), -- Mozzarella
  (22, 4),
  (22, 5), -- Farine
  (23, 4),
  (23, 5), -- Sucre
  (28, 4),
  (28, 5), -- Lasagnes
  (29, 4),
  (29, 5), -- Riz basmati
  (30, 4),
  (30, 5), -- Semoule
  (34, 4),
  (34, 5), -- Concentré de tomate
  (35, 4),
  (35, 5), -- Tomates concassées
  (37, 4),
  (37, 5), -- Lentilles corail
  (38, 4),
  (38, 5), -- Lentilles vertes
  (39, 4),
  (39, 5), -- Haricots rouges
  (40, 4),
  (40, 5), -- Haricots noirs
  (41, 4),
  (41, 5), -- Pois chiches
  (54, 4);

-- Chocolat noir
-- Comptables : pièce, tranche, gousse (unit_id: 6=pièce, 7=tranche, 8=gousse)
INSERT INTO
  Ingredient_units (ingredient_id, unit_id)
VALUES
  (1, 6), -- Oignon (pièce)
  (2, 8), -- Ail (gousse)
  (3, 6), -- Carotte (pièce)
  (4, 6), -- Pomme de terre (pièce)
  (5, 6), -- Courgette (pièce)
  (6, 6), -- Poivron (pièce)
  (7, 6), -- Aubergine (pièce)
  (9, 6), -- Citron (pièce)
  (18, 6), -- Œufs (pièce)
  (22, 6);

-- Mozzarella (pièce)
-- Cuillères : cuillère à soupe, cuillère à café (unit_id: 9=cuillère à soupe, 10=cuillère à café)
INSERT INTO
  Ingredient_units (ingredient_id, unit_id)
VALUES
  (24, 9),
  (24, 10), -- Sel
  (25, 9),
  (25, 10), -- Poivre
  (26, 9),
  (26, 10), -- Huile d'olive
  (42, 9),
  (42, 10), -- Curry en poudre
  (43, 10), -- Curcuma
  (44, 9),
  (44, 10), -- Cumin
  (45, 9),
  (45, 10), -- Coriandre
  (46, 10), -- Garam masala
  (47, 9),
  (47, 10), -- Paprika fumée
  (48, 9),
  (48, 10), -- Ras-el-hanout
  (49, 10), -- Origan
  (50, 10), -- Thym
  (51, 10), -- Laurier
  (52, 10), -- Cannelle
  (53, 9),
  (53, 10), -- Poudre de chili
  (56, 9);

-- Miel (cuillère à soupe)
-- ============================================================================
-- RECETTES DE TEST - BASÉES SUR LES SESSIONS BATCH COOKING
-- ============================================================================
-- RECETTE 1 : Dhal de lentilles corail coco-curry (OFFICIAL - Admin)
INSERT INTO
  Recipes (
    title,
    preparation_time,
    cooking_time,
    default_servings,
    declared_difficulty,
    description,
    user_id,
    status_id,
    is_official,
    photo_url
  )
VALUES
  (
    'Dhal de lentilles corail coco-curry',
    15,
    40,
    4,
    2,
    'Un curry réconfortant aux lentilles corail et lait de coco. Saveurs indiennes intensifiées par les épices, douceur du coco. Parfait pour un batch cooking.',
    1,
    3,
    TRUE,
    'https://i0.wp.com/jamdownfoodie.com/wp-content/uploads/2021/05/42-4.jpg?resize=720%2C960'
  );

INSERT INTO
  Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id)
VALUES
  (1, 37, 400, 4), -- Lentilles corail 400g
  (1, 1, 150, 4), -- Oignon 150g
  (1, 2, 3, 8), -- Ail 3 gousses
  (1, 36, 200, 1), -- Lait de coco 200ml
  (1, 31, 250, 1), -- Bouillon de légumes 250ml
  (1, 35, 200, 4), -- Tomates concassées 200g
  (1, 42, 1, 9), -- Curry en poudre 1 cuillère à soupe
  (1, 43, 0.5, 10), -- Curcuma 0.5 cuillère à café
  (1, 44, 0.5, 10), -- Cumin 0.5 cuillère à café
  (1, 46, 0.5, 10);

-- Garam masala 0.5 cuillère à café
INSERT INTO
  Steps (recipe_id, step_order, description)
VALUES
  (1, 1, 'Rincer les lentilles à l''eau froide.'),
  (
    1,
    2,
    'Faire revenir oignon et ail dans l''huile jusqu''à coloration dorée.'
  ),
  (
    1,
    3,
    'Ajouter toutes les épices, mélanger 1-2 minutes pour libérer les arômes.'
  ),
  (
    1,
    4,
    'Verser lentilles, lait de coco, tomates et bouillon. Porter à ébullition.'
  ),
  (
    1,
    5,
    'Réduire le feu et laisser mijoter 35-40 minutes jusqu''à tendreté des lentilles.'
  ),
  (
    1,
    6,
    'Rectifier l''assaisonnement et servir avec du riz basmati.'
  );

INSERT INTO
  Recipe_tags (recipe_id, tag_id)
VALUES
  (1, 1), -- Végétarien
  (1, 7), -- Protéiné
  (1, 10), -- Congelable
  (1, 11), -- Épicé
  (1, 12);

-- Cuisine indienne
-- RECETTE 2 : Curry de poulet coco (OFFICIAL - Admin)
INSERT INTO
  Recipes (
    title,
    preparation_time,
    cooking_time,
    default_servings,
    declared_difficulty,
    description,
    user_id,
    status_id,
    is_official,
    photo_url
  )
VALUES
  (
    'Curry de poulet coco',
    15,
    45,
    4,
    2,
    'Poulet tendre dans un curry crémeux au lait de coco. Recette simple et délicieuse, idéale pour les repas en famille.',
    1,
    3,
    TRUE,
    'https://c.pxhere.com/images/d5/c1/812730c6f4e05e04062450894f88-1581115.jpg!d'
  );

INSERT INTO
  Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id)
VALUES
  (2, 11, 500, 4), -- Poulet 500g
  (2, 1, 150, 4), -- Oignon 150g
  (2, 2, 3, 8), -- Ail 3 gousses
  (2, 36, 200, 1), -- Lait de coco 200ml
  (2, 33, 250, 1), -- Bouillon de volaille 250ml
  (2, 35, 150, 4), -- Tomates concassées 150g
  (2, 42, 1, 9), -- Curry en poudre 1 cuillère à soupe
  (2, 43, 0.5, 10), -- Curcuma 0.5 cuillère à café
  (2, 44, 0.5, 10), -- Cumin 0.5 cuillère à café
  (2, 46, 0.5, 10);

-- Garam masala 0.5 cuillère à café
INSERT INTO
  Steps (recipe_id, step_order, description)
VALUES
  (
    2,
    1,
    'Faire dorer le poulet dans une cocotte. Réserver.'
  ),
  (
    2,
    2,
    'Faire revenir oignon et ail. Ajouter toutes les épices.'
  ),
  (2, 3, 'Verser lait de coco et tomates, mélanger.'),
  (
    2,
    4,
    'Remettre le poulet, laisser mijoter 40-45 minutes à feu doux.'
  ),
  (
    2,
    5,
    'Rectifier l''assaisonnement et servir avec du riz basmati.'
  );

INSERT INTO
  Recipe_tags (recipe_id, tag_id)
VALUES
  (2, 7), -- Protéiné
  (2, 10), -- Congelable
  (2, 11), -- Épicé
  (2, 12);

-- Cuisine indienne
-- RECETTE 3 : Lasagnes bolognaise (Community - User 2)
INSERT INTO
  Recipes (
    title,
    preparation_time,
    cooking_time,
    default_servings,
    declared_difficulty,
    description,
    user_id,
    status_id,
    is_official,
    photo_url
  )
VALUES
  (
    'Lasagnes bolognaise',
    30,
    50,
    6,
    3,
    'Les vraies lasagnes à l''italienne avec une sauce bolognaise généreuse et une béchamel maison. Parfait pour recevoir ou congeler.',
    2,
    3,
    FALSE,
    'https://images.pexels.com/photos/6046493/pexels-photo-6046493.jpeg'
  );

INSERT INTO
  Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id)
VALUES
  (3, 12, 600, 4), -- Bœuf haché 600g
  (3, 1, 200, 4), -- Oignon 200g
  (3, 2, 2, 8), -- Ail 2 gousses
  (3, 3, 100, 4), -- Carotte 100g
  (3, 35, 300, 4), -- Tomates concassées 300g
  (3, 34, 30, 4), -- Concentré de tomate 30g
  (3, 31, 150, 1), -- Bouillon de légumes 150ml
  (3, 28, 200, 4), -- Lasagnes (pâtes)
  (3, 17, 50, 4), -- Beurre 50g
  (3, 22, 50, 4), -- Farine 50g
  (3, 15, 500, 1), -- Lait 500ml
  (3, 20, 100, 4), -- Parmesan 100g
  (3, 21, 150, 4);

-- Mozzarella 150g
INSERT INTO
  Steps (recipe_id, step_order, description)
VALUES
  (
    3,
    1,
    'Faire dorer le bœuf haché avec oignon, ail et carotte.'
  ),
  (
    3,
    2,
    'Ajouter tomates, concentré et bouillon. Laisser mijoter 30 minutes.'
  ),
  (
    3,
    3,
    'Préparer la béchamel : faire fondre beurre, ajouter farine, verser lait en fouettant. Épaissir puis assaisonner.'
  ),
  (
    3,
    4,
    'Monter les lasagnes en couches : sauce bolognaise, pâtes, béchamel, fromages.'
  ),
  (
    3,
    5,
    'Enfourner 45-50 minutes à 180°C jusqu''à gratinage doré.'
  );

INSERT INTO
  Recipe_tags (recipe_id, tag_id)
VALUES
  (3, 9), -- Réconfortant
  (3, 10), -- Congelable
  (3, 15);

-- Cuisine italienne
-- RECETTE 4 : Moussaka végétarienne (Community - User 3)
INSERT INTO
  Recipes (
    title,
    preparation_time,
    cooking_time,
    default_servings,
    declared_difficulty,
    description,
    user_id,
    status_id,
    is_official,
    photo_url
  )
VALUES
  (
    'Moussaka végétarienne',
    35,
    50,
    6,
    3,
    'Une version végétarienne du classique grec avec aubergines, lentilles vertes et béchamel. Goûteux et nourrissant.',
    3,
    3,
    FALSE,
    'https://img.ccnull.de/1100000/preview/1100661_2ae46a213e0a472712b96c191b47b17d.jpg'
  );

INSERT INTO
  Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id)
VALUES
  (4, 7, 800, 4), -- Aubergine 800g
  (4, 38, 300, 4), -- Lentilles vertes cuites 300g
  (4, 1, 150, 4), -- Oignon 150g
  (4, 2, 2, 8), -- Ail 2 gousses
  (4, 35, 250, 4), -- Tomates concassées 250g
  (4, 34, 15, 4), -- Concentré de tomate 15g
  (4, 49, 1, 10), -- Origan 1 cuillère à café
  (4, 52, 0.5, 10), -- Cannelle 0.5 cuillère à café
  (4, 17, 50, 4), -- Beurre 50g
  (4, 22, 50, 4), -- Farine 50g
  (4, 15, 500, 1), -- Lait 500ml
  (4, 20, 100, 4);

-- Parmesan 100g
INSERT INTO
  Steps (recipe_id, step_order, description)
VALUES
  (
    4,
    1,
    'Couper aubergines en rondelles, saler, laisser reposer 20 min.'
  ),
  (
    4,
    2,
    'Rincer, sécher et badigeonner d''huile. Cuire au four 20 min à 200°C.'
  ),
  (
    4,
    3,
    'Faire revenir oignon et ail, ajouter lentilles, tomates, concentré et épices. Mijoter 20 min.'
  ),
  (
    4,
    4,
    'Préparer la béchamel (beurre, farine, lait, muscade, sel, poivre).'
  ),
  (
    4,
    5,
    'Monter en couches : aubergines, lentilles, béchamel, parmesan.'
  ),
  (
    4,
    6,
    'Enfourner 45-50 minutes à 180°C jusqu''à gratinage doré.'
  );

INSERT INTO
  Recipe_tags (recipe_id, tag_id)
VALUES
  (4, 1), -- Végétarien
  (4, 9), -- Réconfortant
  (4, 10), -- Congelable
  (4, 13);

-- Cuisine méditerranéenne
-- RECETTE 5 : Chili sin carne (Community - User 5 - EN ATTENTE DE VALIDATION)
INSERT INTO
  Recipes (
    title,
    preparation_time,
    cooking_time,
    default_servings,
    declared_difficulty,
    description,
    user_id,
    status_id,
    is_official,
    photo_url
  )
VALUES
  (
    'Chili sin carne',
    20,
    50,
    4,
    2,
    'Un chili végan et délicieux avec haricots rouges et noirs, riche en épices et texture généreuse. Peut se faire en masse et se congèle parfaitement.',
    5,
    2,
    FALSE,
'https://assets.tmecosys.com/image/upload/t_web_rdp_recipe_584x480_1_5x/img/recipe/ras/Assets/7c4bfc48-6734-49e3-9beb-c5864f971b2d/Derivates/6d67d145-ab3e-42d0-9f4a-32152d6ef7ed.jpg'  );

INSERT INTO
  Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id)
VALUES
  (5, 39, 300, 4), -- Haricots rouges 300g
  (5, 40, 200, 4), -- Haricots noirs 200g
  (5, 1, 250, 4), -- Oignon 250g
  (5, 6, 2, 6), -- Poivron 2 pièces
  (5, 5, 300, 4), -- Courgette 300g
  (5, 3, 150, 4), -- Carotte 150g
  (5, 2, 3, 8), -- Ail 3 gousses
  (5, 35, 300, 4), -- Tomates concassées 300g
  (5, 34, 30, 4), -- Concentré de tomate 30g
  (5, 31, 200, 1), -- Bouillon de légumes 200ml
  (5, 53, 1, 9), -- Poudre de chili 1 cuillère à soupe
  (5, 44, 1, 9), -- Cumin 1 cuillère à soupe
  (5, 47, 1, 9), -- Paprika fumée 1 cuillère à soupe
  (5, 52, 0.5, 10), -- Cannelle 0.5 cuillère à café
  (5, 54, 20, 4);

-- Chocolat noir 20g
INSERT INTO
  Steps (recipe_id, step_order, description)
VALUES
  (
    5,
    1,
    'Faire revenir oignons, ajouter poivrons et carottes, cuire 5 minutes.'
  ),
  (
    5,
    2,
    'Ajouter ail et toutes les épices, cuire 2 minutes en remuant.'
  ),
  (
    5,
    3,
    'Verser tomates, concentré et bouillon. Ajouter tous les haricots.'
  ),
  (
    5,
    4,
    'Porter à ébullition puis laisser mijoter 40 minutes.'
  ),
  (
    5,
    5,
    'Ajouter courgettes les 10 dernières minutes.'
  ),
  (
    5,
    6,
    'Incorporer le chocolat noir, bien mélanger et rectifier l''assaisonnement.'
  );

INSERT INTO
  Recipe_tags (recipe_id, tag_id)
VALUES
  (5, 1), -- Végétarien
  (5, 2), -- Vegan
  (5, 7), -- Protéiné
  (5, 10), -- Congelable
  (5, 11);

-- Épicé
-- RECETTE 6 : Couscous aux légumes (Community - User 2 - MASKED/HIDDEN)
INSERT INTO
  Recipes (
    title,
    preparation_time,
    cooking_time,
    default_servings,
    declared_difficulty,
    description,
    user_id,
    status_id,
    is_official,
    photo_url
  )
VALUES
  (
    'Couscous aux légumes et merguez',
    25,
    50,
    6,
    2,
    'Un bon couscous avec les saveurs du Maghreb, servi avec une semoule moelleuse et accompagnements traditionnels.',
    2,
    3,
    FALSE,
    'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800'
  );

INSERT INTO
  Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id)
VALUES
  (6, 1, 200, 4), -- Oignon 200g
  (6, 3, 300, 4), -- Carotte 300g
  (6, 5, 300, 4), -- Courgette 300g
  (6, 41, 200, 4), -- Pois chiches 200g
  (6, 2, 3, 8), -- Ail 3 gousses
  (6, 35, 250, 4), -- Tomates concassées 250g
  (6, 31, 400, 1), -- Bouillon de légumes 400ml
  (6, 48, 1, 9), -- Ras-el-hanout 1 cuillère à soupe
  (6, 44, 1, 9), -- Cumin 1 cuillère à soupe
  (6, 47, 1, 9), -- Paprika 1 cuillère à soupe
  (6, 30, 300, 4);

-- Semoule 300g
INSERT INTO
  Steps (recipe_id, step_order, description)
VALUES
  (
    6,
    1,
    'Faire revenir oignons dans l''huile, ajouter tous les légumes.'
  ),
  (
    6,
    2,
    'Ajouter ail et épices, faire suer les légumes 5 minutes.'
  ),
  (
    6,
    3,
    'Verser tomates et bouillon, porter à ébullition.'
  ),
  (
    6,
    4,
    'Ajouter pois chiches, laisser mijoter 40 minutes à feu doux.'
  ),
  (
    6,
    5,
    'Préparer la semoule : verser eau bouillante, couvrir 5 minutes.'
  ),
  (
    6,
    6,
    'Servir semoule en base, couronne avec la sauce et les légumes.'
  );

INSERT INTO
  Recipe_tags (recipe_id, tag_id)
VALUES
  (6, 7), -- Protéiné
  (6, 10), -- Congelable
  (6, 11), -- Épicé
  (6, 14);

-- Cuisine maghrébine
-- RECETTE 7 : Curry de pois chiches aux épinards (Community - User 3)
INSERT INTO
  Recipes (
    title,
    preparation_time,
    cooking_time,
    default_servings,
    declared_difficulty,
    description,
    user_id,
    status_id,
    is_official,
    photo_url
  )
VALUES
  (
    'Curry de pois chiches aux épinards',
    15,
    45,
    4,
    2,
    'Un curry riche et savoureux avec pois chiches et épinards. Crémeux grâce au lait de coco, nourrissant et délicieux.',
    3,
    3,
    FALSE,
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Chanamasala.jpg/701px-Chanamasala.jpg?20150610123820'
  );

INSERT INTO
  Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id)
VALUES
  (7, 41, 400, 4), -- Pois chiches 400g
  (7, 8, 300, 4), -- Épinards 300g
  (7, 4, 400, 4), -- Pomme de terre 400g
  (7, 1, 150, 4), -- Oignon 150g
  (7, 2, 3, 8), -- Ail 3 gousses
  (7, 36, 200, 1), -- Lait de coco 200ml
  (7, 35, 200, 4), -- Tomates concassées 200g
  (7, 31, 200, 1), -- Bouillon de légumes 200ml
  (7, 42, 1, 9), -- Curry en poudre 1 cuillère à soupe
  (7, 43, 0.5, 10), -- Curcuma 0.5 cuillère à café
  (7, 44, 0.5, 10), -- Cumin 0.5 cuillère à café
  (7, 46, 0.5, 10);

-- Garam masala 0.5 cuillère à café
INSERT INTO
  Steps (recipe_id, step_order, description)
VALUES
  (
    7,
    1,
    'Faire revenir oignons et ail dans l''huile.'
  ),
  (
    7,
    2,
    'Ajouter toutes les épices, cuire 1-2 minutes.'
  ),
  (
    7,
    3,
    'Ajouter pommes de terre en cubes, bien enrober d''épices.'
  ),
  (
    7,
    4,
    'Verser lait de coco, tomates et bouillon. Porter à ébullition.'
  ),
  (
    7,
    5,
    'Laisser mijoter 20 minutes, puis ajouter pois chiches et épinards.'
  ),
  (
    7,
    6,
    'Cuire 10 minutes supplémentaires, rectifier l''assaisonnement et servir avec riz basmati.'
  );

INSERT INTO
  Recipe_tags (recipe_id, tag_id)
VALUES
  (7, 1), -- Végétarien
  (7, 7), -- Protéiné
  (7, 10), -- Congelable
  (7, 11), -- Épicé
  (7, 12);

-- Cuisine indienne
-- RECETTE 8 : Bœuf bourguignon (Community - User 4 - DRAFT)
INSERT INTO
  Recipes (
    title,
    preparation_time,
    cooking_time,
    default_servings,
    declared_difficulty,
    description,
    user_id,
    status_id,
    is_official,
    photo_url
  )
VALUES
  (
    'Bœuf bourguignon classique',
    30,
    180,
    6,
    4,
    'Le vrai bœuf bourguignon : viande tendre, sauce riche au vin rouge, champignons et petits oignons. Un classique français incontournable pour un dimanche en famille.',
    4,
    1,
    FALSE,
    'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=800'
  );

INSERT INTO
  Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id)
VALUES
  (8, 13, 800, 4), -- Bœuf à bourguignon 800g
  (8, 1, 250, 4), -- Oignon 250g
  (8, 3, 300, 4), -- Carotte 300g
  (8, 2, 4, 8), -- Ail 4 gousses
  (8, 32, 250, 1), -- Bouillon de bœuf 250ml
  (8, 55, 300, 1), -- Vin rouge 300ml
  (8, 34, 30, 4), -- Concentré de tomate 30g
  (8, 50, 2, 10), -- Thym 2 feuilles
  (8, 51, 2, 10);

-- Laurier 2 feuilles
INSERT INTO
  Steps (recipe_id, step_order, description)
VALUES
  (
    8,
    1,
    'Faire dorer le bœuf en morceaux dans une cocotte. Réserver.'
  ),
  (
    8,
    2,
    'Faire revenir oignons et carottes. Saupoudrer de farine si désiré.'
  ),
  (
    8,
    3,
    'Déglacer au vin rouge, gratter tous les sucs de cuisson.'
  ),
  (
    8,
    4,
    'Remettre la viande, ajouter ail, concentré, bouillon, thym et laurier.'
  ),
  (
    8,
    5,
    'Couvrir et laisser mijoter 2h30 à feu très doux (ou 2h au four à 160°C).'
  ),
  (
    8,
    6,
    'Vérifier la tendreté, rectifier l''assaisonnement et servir avec pâtes ou riz.'
  );

INSERT INTO
  Recipe_tags (recipe_id, tag_id)
VALUES
  (8, 7), -- Protéiné
  (8, 9), -- Réconfortant
  (8, 10);

-- Congelable
-- ============================================================================
-- AVIS (REVIEWS) - RESPECTANT LES CONTRAINTES MÉTIER
-- ============================================================================
-- Un seul avis par utilisateur par recette
-- Les moyennes seront calculées automatiquement par les triggers
-- Avis sur la recette 1 : Dhal de lentilles corail (Official - Admin)
-- Attendu : plusieurs avis, ratings élevés
INSERT INTO
  Reviews (
    recipe_id,
    user_id,
    quality_rating,
    perceived_difficulty,
    comment_text
  )
VALUES
  (
    1,
    2,
    5,
    2,
    'Excellent ! Les épices sont bien dosées, le curry réchauffe délicieusement. Je fais cette recette tout le temps.'
  ),
  (
    1,
    3,
    5,
    2,
    'Parfait pour batch cooking, ça se congèle très bien. Saveurs équilibrées, pas trop relevé.'
  ),
  (
    1,
    4,
    4,
    2,
    'Bon curry, un peu moins crémeux que prévu mais délicieux quand même. Merci pour la recette !'
  ),
  (
    1,
    5,
    5,
    1,
    'J''ai trouvé plus facile que prévu. Les lentilles sont tendres, le goût est subtil. À refaire !'
  );

-- Avis sur la recette 2 : Curry de poulet coco (Official - Admin)
-- Attendu : plusieurs avis, ratings élevés
INSERT INTO
  Reviews (
    recipe_id,
    user_id,
    quality_rating,
    perceived_difficulty,
    comment_text
  )
VALUES
  (
    2,
    2,
    5,
    2,
    'Délicieux et très facile à faire ! Le poulet est tendre, la sauce crémeuse.'
  ),
  (
    2,
    3,
    4,
    2,
    'Très bon curry. J''ai dû ajouter un peu plus de sel mais c''est une question de goût personnel.'
  ),
  (
    2,
    4,
    5,
    1,
    'Plus facile que prévu ! C''est devenu ma recette go-to en semaine.'
  );

-- Avis sur la recette 3 : Lasagnes bolognaise (Community - User 2)
-- Attendu : quelques avis, bons ratings
INSERT INTO
  Reviews (
    recipe_id,
    user_id,
    quality_rating,
    perceived_difficulty,
    comment_text
  )
VALUES
  (
    3,
    3,
    5,
    3,
    'Les meilleures lasagnes que j''ai jamais faites. La béchamel maison change tout !'
  ),
  (
    3,
    4,
    4,
    4,
    'Beaucoup de travail mais le résultat en vaut la peine. La recette de Marie est très claire.'
  ),
  (
    3,
    5,
    4,
    3,
    'Très bon plat, un peu long à préparer. Je la refais pour la prochaine occasion.'
  );

-- Avis sur la recette 4 : Moussaka végétarienne (Community - User 3)
-- Attendu : quelques avis, bons ratings
INSERT INTO
  Reviews (
    recipe_id,
    user_id,
    quality_rating,
    perceived_difficulty,
    comment_text
  )
VALUES
  (
    4,
    2,
    5,
    3,
    'Wow ! Aucun regret sans la viande, vraiment délicieux. Les lentilles apportent beaucoup.'
  ),
  (
    4,
    4,
    4,
    4,
    'Très bonne moussaka. Pas mal de préparation mais le résultat est spectaculaire.'
  ),
  (
    4,
    5,
    5,
    2,
    'Bien moins difficile que j''imaginais. La béchamel fait toute la différence.'
  );

-- Avis sur la recette 5 : Chili sin carne (Community - User 5 - EN ATTENTE)
-- Attendu : un ou deux avis (pas de review de l'auteur)
INSERT INTO
  Reviews (
    recipe_id,
    user_id,
    quality_rating,
    perceived_difficulty,
    comment_text
  )
VALUES
  (
    5,
    2,
    4,
    2,
    'Sympathique recette ! Le chocolat noir apporte une subtilité inattendue.'
  ),
  (
    5,
    3,
    5,
    2,
    'Excellent chili végétarien, bien épicé, se congèle parfaitement. Recommandé !'
  );

-- Avis sur la recette 6 : Couscous aux légumes (Community - User 2 - MASKED/HIDDEN)
-- Attendu : zéro avis (masquée)
-- Avis sur la recette 7 : Curry de pois chiches aux épinards (Community - User 3)
-- Attendu : quelques avis
INSERT INTO
  Reviews (
    recipe_id,
    user_id,
    quality_rating,
    perceived_difficulty,
    comment_text
  )
VALUES
  (
    7,
    2,
    5,
    2,
    'Délicieux ! Les épinards apportent de la fraîcheur au curry. Très nutritif.'
  ),
  (
    7,
    4,
    4,
    2,
    'Bon curry végétarien. J''ai réduit le curry car j''aime moins épicé.'
  ),
  (
    7,
    5,
    5,
    2,
    'Simple, rapide et tellement bon. Devient une habitude chez nous !'
  );

-- Avis sur la recette 8 : Bœuf bourguignon (Community - User 4 - DRAFT)
-- Attendu : zéro avis (pas encore publiée, juste brouillon)
-- ============================================================================
-- FAVORIS
-- ============================================================================
INSERT INTO
  User_favorites (recipe_id, user_id)
VALUES
  -- Recette 1 : Dhal (favorite de plusieurs)
  (1, 2),
  (1, 3),
  (1, 5),
  -- Recette 2 : Curry de poulet (favorite de plusieurs)
  (2, 2),
  (2, 4),
  -- Recette 3 : Lasagnes (favorite de plusieurs)
  (3, 3),
  (3, 5),
  -- Recette 7 : Curry pois chiches (favorite de quelques-uns)
  (7, 2),
  (7, 4);

-- ============================================================================
-- LISTES DE COURSES
-- ============================================================================
INSERT INTO
  Shopping_lists (name, user_id)
VALUES
  ('Ma semaine batch cooking', 2),
  ('Repas de famille', 3),
  ('Soirée végétarienne', 4);

INSERT INTO
  Shopping_lists_recipes (list_id, recipe_id, servings)
VALUES
  -- List 1 : Batch cooking semaine (user 2)
  (1, 1, 4), -- Dhal 4 portions
  (1, 2, 4), -- Curry poulet 4 portions
  (1, 7, 4), -- Curry pois chiches 4 portions
  -- List 2 : Repas de famille (user 3)
  (2, 3, 6), -- Lasagnes 6 portions
  (2, 4, 6), -- Moussaka 6 portions
  -- List 3 : Soirée végétarienne (user 4)
  (3, 1, 2), -- Dhal 2 portions
  (3, 4, 2), -- Moussaka 2 portions
  (3, 5, 2);

-- Chili 2 portions

  -- ============================================================================
  -- SIGNALEMENTS DE TEST
  -- ============================================================================

  -- 3 pending recipe reports on Recipe 6 (Couscous - user 2's recipe)
  -- Different users, different reasons → tests grouping + motifs
  INSERT INTO
    Recipe_reports (recipe_id, user_id, reason, details)
  VALUES
    (6, 3, 'Contenu inapproprié', 'La photo ne correspond pas du tout à la recette'),
    (6, 4, 'Contenu inapproprié', NULL),
    (6, 5, 'Désinformation', 'Ce n''est pas un vrai couscous traditionnel');

  -- 2 hidden recipe reports on Recipe 7 (Curry pois chiches - user 3's recipe)
  -- Treated by modo (user 2) → tests "Mes signalements > En attente"
  INSERT INTO
    Recipe_reports (recipe_id, user_id, reason, details, status, treated_by, treated_at, resolution)
  VALUES
    (7, 4, 'Spam ou publicité', 'Liens suspects dans la description', 'hidden', 2, CURRENT_TIMESTAMP,
  'hidden'),
    (7, 5, 'Contenu inapproprié', NULL, 'hidden', 2, CURRENT_TIMESTAMP, 'hidden');

  -- Update Recipe 7 status to hidden (modo action consequence)
  UPDATE Recipes SET status_id = 4 WHERE recipe_id = 7;

  -- 1 dismissed report on Recipe 1 (Dhal - admin's recipe)
  -- Tests "Mes signalements > Traités"
  INSERT INTO
    Recipe_reports (recipe_id, user_id, reason, details, status, treated_by, treated_at, resolution)
  VALUES
    (1, 4, 'Autre', 'Je ne suis pas sûr des proportions d''épices', 'dismissed', 2, CURRENT_TIMESTAMP,
  'dismissed');

  -- 1 pending comment report on Review 1 (user 2's review of Recipe 1)
  -- Tests comment reports section
  INSERT INTO
    Comment_reports (reviews_id, user_id, reason, details)
  VALUES
    (1, 5, 'Harcèlement ou intimidation', 'Ton condescendant envers les débutants');


-- ============================================================================
-- FIN DU FICHIER
-- ============================================================================