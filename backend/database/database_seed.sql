-- ============================================================================
-- COOKLY - Jeu de données de test
-- ============================================================================
-- Ce fichier contient des données de test pour le développement
-- À exécuter APRÈS database_schema.sql
-- ============================================================================

-- ============================================================================
-- UTILISATEURS DE TEST
-- ============================================================================

-- Mot de passe pour tous : "Password123!"
-- Hash généré avec bcrypt (coût 10)
-- Tu devras régénérer ces hash avec ton backend lors de l'implémentation

INSERT INTO Users (name, surname, pseudonyme, email, password_hash, role_id) VALUES
('Admin', 'System', 'AdminCookly', 'admin@cookly.fr', '$2b$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 4),
('Marie', 'Dupont', 'ChefMarie', 'marie@example.com', '$2b$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 2),
('Thomas', 'Bernard', 'TomCook', 'thomas@example.com', '$2b$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 2),
('Sophie', 'Martin', 'SophieFood', 'sophie@example.com', '$2b$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 3),
('Lucas', 'Petit', 'LucasChef', 'lucas@example.com', '$2b$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 2);

-- ============================================================================
-- PRÉFÉRENCES UTILISATEURS
-- ============================================================================

INSERT INTO User_preferences (user_id, default_servings) VALUES
(2, 4),
(3, 2),
(4, 6),
(5, 4);

-- ============================================================================
-- INGRÉDIENTS DE BASE
-- ============================================================================

INSERT INTO Ingredients (name, category_id) VALUES
-- Fruits & légumes (category_id = 1)
('Tomate', 1),
('Oignon', 1),
('Ail', 1),
('Carotte', 1),
('Pomme de terre', 1),
('Courgette', 1),
('Poivron', 1),
('Salade', 1),
('Citron', 1),
('Persil', 1),

-- Viandes & poissons (category_id = 2)
('Poulet', 2),
('Bœuf haché', 2),
('Saumon', 2),
('Thon', 2),

-- Produits laitiers & œufs (category_id = 3)
('Lait', 3),
('Crème fraîche', 3),
('Beurre', 3),
('Œufs', 3),
('Fromage râpé', 3),
('Parmesan', 3),

-- Épicerie (category_id = 4)
('Farine', 4),
('Sucre', 4),
('Sel', 4),
('Poivre', 4),
('Huile d''olive', 4),
('Pâtes', 4),
('Riz', 4),
('Bouillon de légumes', 4),
('Concentré de tomate', 4),
('Miel', 4);

-- ============================================================================
-- UNITÉS AUTORISÉES PAR INGRÉDIENT (exemples)
-- ============================================================================

-- Liquides : ml, cl, L
INSERT INTO Ingredient_units (ingredient_id, unit_id) VALUES
(16, 1), (16, 2), (16, 3), -- Lait
(17, 1), (17, 2), (17, 3), -- Crème fraîche
(26, 1), (26, 2), (26, 3); -- Huile d'olive

-- Solides : g, kg
INSERT INTO Ingredient_units (ingredient_id, unit_id) VALUES
(1, 4), (1, 5),   -- Tomate
(2, 4), (2, 5),   -- Oignon
(4, 4), (4, 5),   -- Carotte
(5, 4), (5, 5),   -- Pomme de terre
(6, 4), (6, 5),   -- Courgette
(11, 4), (11, 5), -- Poulet
(12, 4), (12, 5), -- Bœuf haché
(13, 4), (13, 5), -- Saumon
(18, 4),          -- Beurre
(20, 4),          -- Fromage râpé
(21, 4),          -- Parmesan
(22, 4), (22, 5), -- Farine
(23, 4), (23, 5), -- Sucre
(27, 4), (27, 5), -- Pâtes
(28, 4), (28, 5); -- Riz

-- Comptables : pièce, tranche, gousse, cuillères
INSERT INTO Ingredient_units (ingredient_id, unit_id) VALUES
(1, 6),  -- Tomate (pièce)
(2, 6),  -- Oignon (pièce)
(3, 8),  -- Ail (gousse)
(4, 6),  -- Carotte (pièce)
(5, 6),  -- Pomme de terre (pièce)
(6, 6),  -- Courgette (pièce)
(7, 6),  -- Poivron (pièce)
(8, 6),  -- Salade (pièce)
(9, 6),  -- Citron (pièce)
(14, 4), (14, 5), -- Thon (g, kg)
(18, 6), -- Œufs (pièce)
(24, 9), (24, 10), -- Sel (cuillères)
(25, 9), (25, 10), -- Poivre (cuillères)
(26, 9), (26, 10), -- Huile d'olive (cuillères)
(30, 9); -- Miel (cuillère à soupe)

-- ============================================================================
-- RECETTES DE TEST
-- ============================================================================

-- Recette 1 : Pâtes carbonara (validée)
INSERT INTO Recipes (title, preparation_time, cooking_time, default_servings, declared_difficulty, description, user_id, status_id, is_official) VALUES
('Pâtes carbonara', 10, 15, 4, 2, 'Un grand classique italien revisité', 2, 3, FALSE);

INSERT INTO Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id) VALUES
(1, 27, 400, 4),  -- Pâtes 400g
(1, 18, 4, 6),    -- Œufs 4 pièces
(1, 21, 100, 4),  -- Parmesan 100g
(1, 25, 1, 10);   -- Poivre 1 cuillère à café

INSERT INTO Steps (recipe_id, step_order, description) VALUES
(1, 1, 'Faire cuire les pâtes dans une grande casserole d''eau salée selon les instructions du paquet.'),
(1, 2, 'Pendant ce temps, battre les œufs avec le parmesan râpé et le poivre.'),
(1, 3, 'Égoutter les pâtes en conservant un verre d''eau de cuisson.'),
(1, 4, 'Mélanger rapidement les pâtes chaudes avec la préparation aux œufs hors du feu. Ajouter un peu d''eau de cuisson si nécessaire pour obtenir une texture crémeuse.');

INSERT INTO Recipe_tags (recipe_id, tag_id) VALUES
(1, 5),  -- Rapide
(1, 6),  -- Économique
(1, 14); -- Plat

-- Recette 2 : Salade composée (validée)
INSERT INTO Recipes (title, preparation_time, cooking_time, default_servings, declared_difficulty, description, user_id, status_id) VALUES
('Salade d''été complète', 15, 0, 2, 1, 'Une salade fraîche et équilibrée', 3, 3);

INSERT INTO Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id) VALUES
(2, 8, 1, 6),     -- Salade 1 pièce
(2, 1, 3, 6),     -- Tomate 3 pièces
(2, 14, 150, 4),  -- Thon 150g
(2, 18, 2, 6),    -- Œufs 2 pièces
(2, 9, 1, 6),     -- Citron 1 pièce
(2, 26, 3, 9);    -- Huile d'olive 3 cuillères à soupe

INSERT INTO Steps (recipe_id, step_order, description) VALUES
(2, 1, 'Faire durcir les œufs dans l''eau bouillante pendant 10 minutes, puis les refroidir.'),
(2, 2, 'Laver et couper la salade et les tomates.'),
(2, 3, 'Disposer tous les ingrédients dans un saladier.'),
(2, 4, 'Préparer une vinaigrette avec le citron et l''huile d''olive, puis assaisonner.');

INSERT INTO Recipe_tags (recipe_id, tag_id) VALUES
(2, 5),  -- Rapide
(2, 8),  -- Léger
(2, 14); -- Plat

-- Recette 3 : En attente de validation
INSERT INTO Recipes (title, preparation_time, cooking_time, default_servings, declared_difficulty, description, user_id, status_id) VALUES
('Gratin dauphinois', 20, 60, 6, 3, 'Le classique gratin de pommes de terre', 5, 2);

INSERT INTO Recipe_ingredients (recipe_id, ingredient_id, quantity, unit_id) VALUES
(3, 5, 1, 5),     -- Pomme de terre 1kg
(3, 16, 500, 1),  -- Lait 500ml
(3, 17, 200, 1),  -- Crème fraîche 200ml
(3, 3, 2, 8),     -- Ail 2 gousses
(3, 20, 100, 4);  -- Fromage râpé 100g

INSERT INTO Steps (recipe_id, step_order, description) VALUES
(3, 1, 'Préchauffer le four à 180°C. Éplucher et couper les pommes de terre en fines rondelles.'),
(3, 2, 'Frotter un plat à gratin avec l''ail.'),
(3, 3, 'Disposer les pommes de terre en couches, saler et poivrer entre chaque couche.'),
(3, 4, 'Mélanger le lait et la crème, verser sur les pommes de terre.'),
(3, 5, 'Parsemer de fromage râpé et enfourner pendant 60 minutes.');

INSERT INTO Recipe_tags (recipe_id, tag_id) VALUES
(3, 1),  -- Végétarien
(3, 9),  -- Réconfortant
(3, 14); -- Plat

-- ============================================================================
-- AVIS (REVIEWS)
-- ============================================================================

-- Avis sur la recette 1 (Carbonara)
INSERT INTO Reviews (recipe_id, user_id, quality_rating, perceived_difficulty, comment_text) VALUES
(1, 3, 5, 2, 'Délicieux ! Exactement comme en Italie. La recette est très claire.'),
(1, 4, 4, 2, 'Très bon, j''ai ajouté un peu de lardons pour plus de saveur.'),
(1, 5, 5, 1, 'Rapide et efficace, parfait pour un soir de semaine !');

-- Avis sur la recette 2 (Salade)
INSERT INTO Reviews (recipe_id, user_id, quality_rating, perceived_difficulty, comment_text) VALUES
(2, 2, 4, 1, 'Frais et équilibré, idéal pour l''été.'),
(2, 5, 5, 1, 'Ma salade préférée, je la fais tout le temps !');

-- Note : Les moyennes et review_count seront calculés automatiquement par les triggers

-- ============================================================================
-- FAVORIS
-- ============================================================================

INSERT INTO User_favorites (recipe_id, user_id) VALUES
(1, 3),
(1, 4),
(2, 5);

-- ============================================================================
-- LISTES DE COURSES
-- ============================================================================

INSERT INTO Shopping_lists (name, user_id) VALUES
('Ma liste de la semaine', 2),
('Weekend gourmand', 3);

INSERT INTO Shopping_lists_recipes (list_id, recipe_id, servings) VALUES
(1, 1, 4),
(1, 2, 2),
(2, 1, 6);

-- ============================================================================
-- FIN DU FICHIER
-- ============================================================================
