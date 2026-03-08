-- ============================================================================
-- COOKLY - Schéma de base de données PostgreSQL
-- ============================================================================
-- Application de batch cooking
-- Projet CDA - CCI Campus 2025
-- ============================================================================

-- ============================================================================
-- 1. CRÉATION DES TABLES
-- ============================================================================

-- Tables de référence (énumérations)
-- ============================================================================

CREATE TABLE Tags(
   tag_id SERIAL,
   label VARCHAR(50) NOT NULL UNIQUE,
   PRIMARY KEY(tag_id)
);

CREATE TABLE Status(
   status_id SERIAL,
   label VARCHAR(50) NOT NULL,
   PRIMARY KEY(status_id)
);

CREATE TABLE Categories(
   category_id SERIAL,
   label VARCHAR(50) NOT NULL UNIQUE,
   PRIMARY KEY(category_id)
);

CREATE TABLE Units(
   unit_id SERIAL,
   label VARCHAR(50) NOT NULL,
   PRIMARY KEY(unit_id)
);

CREATE TABLE Roles(
   role_id SERIAL,
   label VARCHAR(50) NOT NULL,
   PRIMARY KEY(role_id)
);

-- Tables principales
-- ============================================================================

CREATE TABLE Ingredients(
   ingredient_id SERIAL,
   name VARCHAR(50) NOT NULL UNIQUE,
   category_id INTEGER NOT NULL,
   PRIMARY KEY(ingredient_id),
   FOREIGN KEY(category_id) REFERENCES Categories(category_id)
);

CREATE TABLE Users(
   user_id SERIAL,
   name VARCHAR(50) NOT NULL,
   surname VARCHAR(50) NOT NULL,
   pseudonyme VARCHAR(50) NOT NULL,
   email VARCHAR(50) NOT NULL,
   avatar_url TEXT,
   password_hash VARCHAR(255) NOT NULL,
   is_active BOOLEAN DEFAULT TRUE,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   banned_at TIMESTAMP,
   ban_until TIMESTAMP,
   ban_reason TEXT,
   marked_for_deletion_at TIMESTAMP,
   anonymized BOOLEAN DEFAULT FALSE,
   role_id INTEGER NOT NULL,
   email_verified BOOLEAN DEFAULT FALSE,
   email_verify_token VARCHAR(255),
   email_verify_expires TIMESTAMP,
   password_reset_token VARCHAR(255),
   password_reset_expires TIMESTAMP,
   pending_email VARCHAR(50),
   PRIMARY KEY(user_id),
   UNIQUE(pseudonyme),
   UNIQUE(email),
   FOREIGN KEY(role_id) REFERENCES Roles(role_id)
);

CREATE TABLE Shopping_lists(
   list_id SERIAL,
   name VARCHAR(100) NOT NULL,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   user_id INTEGER NOT NULL,
   PRIMARY KEY(list_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id),
   UNIQUE(user_id, name)
);

CREATE TABLE User_preferences(
   user_preferences_id SERIAL,
   default_servings INTEGER NOT NULL DEFAULT 4,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   user_id INTEGER NOT NULL,
   PRIMARY KEY(user_preferences_id),
   UNIQUE(user_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id)
);

CREATE OR REPLACE FUNCTION create_default_preferences()                                             
RETURNS TRIGGER AS $$                                                                             
BEGIN                                                                                               
   INSERT INTO User_preferences (user_id) VALUES (NEW.user_id);                                    
   RETURN NEW;                                                                                     
END;                                                                                              
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_create_user_preferences
AFTER INSERT ON Users
FOR EACH ROW
EXECUTE FUNCTION create_default_preferences();

CREATE TABLE Recipes(
   recipe_id SERIAL,
   title VARCHAR(50) NOT NULL,
   preparation_time INTEGER NOT NULL,
   cooking_time INTEGER NOT NULL,
   default_servings INTEGER NOT NULL DEFAULT 4,
   declared_difficulty SMALLINT NOT NULL,
   description TEXT,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   deleted_at TIMESTAMP DEFAULT NULL,
   marked_for_deletion_at TIMESTAMP DEFAULT NULL,
   photo_url TEXT,
   is_official BOOLEAN DEFAULT FALSE,
   is_sponsored BOOLEAN DEFAULT FALSE,
   average_quality NUMERIC(3,2),
   average_difficulty NUMERIC(3,2),
   review_count INTEGER DEFAULT 0,
   parent_recipe_id INTEGER,
   user_id INTEGER NOT NULL,
   status_id INTEGER NOT NULL,
   PRIMARY KEY(recipe_id),
   FOREIGN KEY(parent_recipe_id) REFERENCES Recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id),
   FOREIGN KEY(status_id) REFERENCES Status(status_id)
);

CREATE TABLE Steps(
   step_id SERIAL,
   step_order INTEGER NOT NULL,
   description TEXT NOT NULL,
   photo_url VARCHAR(255),
   recipe_id INTEGER NOT NULL,
   PRIMARY KEY(step_id),
   UNIQUE(recipe_id, step_order),
   FOREIGN KEY(recipe_id) REFERENCES Recipes(recipe_id)
);

CREATE TABLE Reviews(
   reviews_id SERIAL,
   quality_rating INTEGER,
   perceived_difficulty INTEGER,
   comment_text TEXT,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   is_edited BOOLEAN DEFAULT FALSE,
   is_hidden BOOLEAN DEFAULT FALSE,
   is_deleted BOOLEAN DEFAULT FALSE,
   recipe_id INTEGER NOT NULL,
   user_id INTEGER NOT NULL,
   PRIMARY KEY(reviews_id),
   UNIQUE(recipe_id, user_id),
   CHECK (quality_rating IS NULL OR (quality_rating >= 1 AND quality_rating <= 5)),
   CHECK (perceived_difficulty IS NULL OR (perceived_difficulty >= 1 AND perceived_difficulty <= 5)),
   CHECK (quality_rating IS NOT NULL OR perceived_difficulty IS NOT NULL OR comment_text IS NOT NULL),
   FOREIGN KEY(recipe_id) REFERENCES Recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id)
);

-- Tables d'association
-- ============================================================================

CREATE TABLE Ingredient_units(
   ingredient_id INTEGER,
   unit_id INTEGER,
   PRIMARY KEY(ingredient_id, unit_id),
   FOREIGN KEY(ingredient_id) REFERENCES Ingredients(ingredient_id),
   FOREIGN KEY(unit_id) REFERENCES Units(unit_id)
);

CREATE TABLE Recipe_ingredients(
   recipe_id INTEGER,
   ingredient_id INTEGER,
   quantity NUMERIC(10,2) NOT NULL,
   unit_id INTEGER NOT NULL,
   PRIMARY KEY(recipe_id, ingredient_id),
   FOREIGN KEY(recipe_id) REFERENCES Recipes(recipe_id),
   FOREIGN KEY(ingredient_id) REFERENCES Ingredients(ingredient_id),
   FOREIGN KEY(ingredient_id, unit_id) REFERENCES Ingredient_units(ingredient_id, unit_id)
);

CREATE TABLE Recipe_tags(
   recipe_id INTEGER,
   tag_id INTEGER,
   PRIMARY KEY(recipe_id, tag_id),
   FOREIGN KEY(recipe_id) REFERENCES Recipes(recipe_id),
   FOREIGN KEY(tag_id) REFERENCES Tags(tag_id)
);

CREATE TABLE Recipe_reports(
   report_id SERIAl,
   recipe_id INTEGER,
   user_id INTEGER,
   reason TEXT NOT NULL,
   details TEXT,
   status VARCHAR(20) DEFAULT 'pending',
   treated_by INTEGER,
   treated_at TIMESTAMP,
   resolution VARCHAR(20),
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY (report_id),
   UNIQUE (recipe_id, user_id),
   FOREIGN KEY(recipe_id) REFERENCES Recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id),
   FOREIGN KEY(treated_by) REFERENCES Users(user_id)
);

CREATE TABLE Comment_reports(
   report_id SERIAL,
   reviews_id INTEGER,
   user_id INTEGER,
   reason TEXT NOT NULL,
   details TEXT,
   status VARCHAR(20) DEFAULT 'pending',
   treated_by INTEGER,
   treated_at TIMESTAMP,
   resolution VARCHAR(20),
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY (report_id),
   UNIQUE (reviews_id, user_id),   
   FOREIGN KEY(reviews_id) REFERENCES Reviews(reviews_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id),
   FOREIGN KEY(treated_by) REFERENCES Users(user_id)
);

CREATE TABLE User_favorites(
   recipe_id INTEGER,
   user_id INTEGER,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(recipe_id, user_id),
   FOREIGN KEY(recipe_id) REFERENCES Recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id)
);

CREATE TABLE Shopping_lists_recipes(
   recipe_id INTEGER,
   list_id INTEGER,
   servings INTEGER NOT NULL DEFAULT 4,
   PRIMARY KEY(recipe_id, list_id),
   FOREIGN KEY(recipe_id) REFERENCES Recipes(recipe_id),
   FOREIGN KEY(list_id) REFERENCES Shopping_lists(list_id)
);

CREATE TABLE Active_shopping_lists(
   user_id INTEGER NOT NULL,
   data JSONB NOT NULL,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(user_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id)
);

CREATE TABLE Notifications(
   notification_id SERIAL,
   user_id INTEGER NOT NULL,
   type VARCHAR(50) NOT NULL,
   message TEXT NOT NULL,
   target_type VARCHAR(20) NOT NULL,
   target_id INTEGER NOT NULL,
   read_at TIMESTAMP,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(notification_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id)
);

CREATE TABLE Refresh_tokens(
   id SERIAL,                                  
   user_id INTEGER NOT NULL, 
   token_hash VARCHAR(64) NOT NULL,
   expires_at TIMESTAMP NOT NULL,                                                                         
   revoked_at TIMESTAMP,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,                                                        
   PRIMARY KEY(id),                                                                                     
   FOREIGN KEY(user_id) REFERENCES Users(user_id)                                                       
);

-- ============================================================================
-- 2. INDEX POUR OPTIMISATION DES REQUÊTES
-- ============================================================================

CREATE INDEX idx_recipes_status ON Recipes(status_id);
CREATE INDEX idx_recipes_user ON Recipes(user_id);
CREATE INDEX idx_reviews_recipe ON Reviews(recipe_id);
CREATE INDEX idx_recipe_tags_tag ON Recipe_tags(tag_id);
CREATE INDEX idx_refresh_tokens_hash ON Refresh_tokens(token_hash);
CREATE INDEX idx_refresh_tokens_user ON Refresh_tokens(user_id);



-- ============================================================================
-- 3. TRIGGERS POUR MISE À JOUR AUTOMATIQUE DES MOYENNES
-- ============================================================================

-- Fonction pour mettre à jour les statistiques de la recette
CREATE OR REPLACE FUNCTION update_recipe_stats()
RETURNS TRIGGER AS $$
BEGIN
   -- Mise à jour des moyennes et du compteur pour la recette concernée
   UPDATE Recipes
   SET 
         average_quality = (
            SELECT AVG(quality_rating)
            FROM Reviews
            WHERE recipe_id = COALESCE(NEW.recipe_id, OLD.recipe_id)
            AND quality_rating IS NOT NULL
         ),
         average_difficulty = (
            SELECT AVG(perceived_difficulty)
            FROM Reviews
            WHERE recipe_id = COALESCE(NEW.recipe_id, OLD.recipe_id)
            AND perceived_difficulty IS NOT NULL
         ),
         review_count = (
            SELECT COUNT(*)
            FROM Reviews
            WHERE recipe_id = COALESCE(NEW.recipe_id, OLD.recipe_id)
         )
   WHERE recipe_id = COALESCE(NEW.recipe_id, OLD.recipe_id);
   
   RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger sur INSERT de review
CREATE TRIGGER trigger_review_insert
AFTER INSERT ON Reviews
FOR EACH ROW
EXECUTE FUNCTION update_recipe_stats();

-- Trigger sur UPDATE de review
CREATE TRIGGER trigger_review_update
AFTER UPDATE ON Reviews
FOR EACH ROW
EXECUTE FUNCTION update_recipe_stats();

-- Trigger sur DELETE de review
CREATE TRIGGER trigger_review_delete
AFTER DELETE ON Reviews
FOR EACH ROW
EXECUTE FUNCTION update_recipe_stats();

-- ============================================================================
-- 4. DONNÉES DE RÉFÉRENCE (SEED)
-- ============================================================================

-- Statuts des recettes
INSERT INTO Status (label) VALUES
('draft'),
('pending'),
('published'),
('hidden');

-- Rôles utilisateurs
INSERT INTO Roles (label) VALUES
('user'),
('moderator'),
('admin');

-- Catégories d'ingrédients (pour tri de la liste de courses)
INSERT INTO Categories (label) VALUES
('Fruits & légumes'),
('Viandes & poissons'),
('Produits laitiers & œufs'),
('Épicerie'),
('Surgelés'),
('Boissons'),
('Condiments & épices'),
('Divers');

-- Unités de mesure
INSERT INTO Units (label) VALUES
('ml'),
('cl'),
('L'),
('g'),
('kg'),
('pièce'),
('tranche'),
('gousse'),
('cuillère à soupe'),
('cuillère à café');

-- Tags - Optimisés pour batch cooking
INSERT INTO Tags (label) VALUES
('Végétarien'),
('Vegan'),
('Sans gluten'),
('Sans lactose'),
('Rapide'),
('Économique'),
('Protéiné'),
('Léger'),
('Réconfortant'),
('Congelable'),
('Épicé'),
('Cuisine indienne'),
('Cuisine méditerranéenne'),
('Cuisine maghrébine'),
('Cuisine italienne');

-- ============================================================================
-- FIN DU SCRIPT
-- ============================================================================
