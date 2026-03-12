# Modèle Physique de Données - Cookly

**Dernière mise à jour:** 12 mars 2026
**Source de vérité:** `backend/prisma/schema.prisma`

```sql
CREATE TABLE tags(
   tag_id SERIAL,
   label VARCHAR(50) NOT NULL UNIQUE,
   PRIMARY KEY(tag_id)
);

CREATE TABLE status(
   status_id SERIAL,
   label VARCHAR(50) NOT NULL,
   PRIMARY KEY(status_id)
);

CREATE TABLE categories(
   category_id SERIAL,
   label VARCHAR(50) NOT NULL UNIQUE,
   PRIMARY KEY(category_id)
);

CREATE TABLE units(
   unit_id SERIAL,
   label VARCHAR(50) NOT NULL,
   PRIMARY KEY(unit_id)
);

CREATE TABLE roles(
   role_id SERIAL,
   label VARCHAR(50) NOT NULL,
   PRIMARY KEY(role_id)
);

CREATE TABLE ingredients(
   ingredient_id SERIAL,
   name VARCHAR(50) NOT NULL UNIQUE,
   category_id INTEGER NOT NULL,
   PRIMARY KEY(ingredient_id),
   FOREIGN KEY(category_id) REFERENCES categories(category_id)
);

CREATE TABLE users(
   user_id SERIAL,
   name VARCHAR(50) NOT NULL,
   surname VARCHAR(50) NOT NULL,
   pseudonyme VARCHAR(50) NOT NULL UNIQUE,
   email VARCHAR(50) NOT NULL UNIQUE,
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
   FOREIGN KEY(role_id) REFERENCES roles(role_id)
);

CREATE TABLE shopping_lists(
   list_id SERIAL,
   name VARCHAR(100) NOT NULL,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   user_id INTEGER NOT NULL,
   PRIMARY KEY(list_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id),
   UNIQUE(user_id, name)
);

CREATE TABLE user_preferences(
   user_preferences_id SERIAL,
   default_servings INTEGER NOT NULL DEFAULT 4,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   user_id INTEGER NOT NULL UNIQUE,
   PRIMARY KEY(user_preferences_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id)
);

CREATE TABLE recipes(
   recipe_id SERIAL,
   title VARCHAR(50) NOT NULL,
   preparation_time INTEGER NOT NULL,
   cooking_time INTEGER NOT NULL,
   default_servings INTEGER NOT NULL DEFAULT 4,
   declared_difficulty SMALLINT NOT NULL,
   description TEXT,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   deleted_at TIMESTAMP,
   marked_for_deletion_at TIMESTAMP,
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
   FOREIGN KEY(parent_recipe_id) REFERENCES recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id),
   FOREIGN KEY(status_id) REFERENCES status(status_id)
);

CREATE TABLE steps(
   step_id SERIAL,
   step_order INTEGER NOT NULL,
   description TEXT NOT NULL,
   photo_url VARCHAR(255),
   recipe_id INTEGER NOT NULL,
   PRIMARY KEY(step_id),
   UNIQUE(recipe_id, step_order),
   FOREIGN KEY(recipe_id) REFERENCES recipes(recipe_id)
);

CREATE TABLE reviews(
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
   FOREIGN KEY(recipe_id) REFERENCES recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id)
);

CREATE TABLE ingredient_units(
   ingredient_id INTEGER,
   unit_id INTEGER,
   PRIMARY KEY(ingredient_id, unit_id),
   FOREIGN KEY(ingredient_id) REFERENCES ingredients(ingredient_id),
   FOREIGN KEY(unit_id) REFERENCES units(unit_id)
);

CREATE TABLE recipe_ingredients(
   recipe_id INTEGER,
   ingredient_id INTEGER,
   quantity NUMERIC(10,2) NOT NULL,
   unit_id INTEGER NOT NULL,
   PRIMARY KEY(recipe_id, ingredient_id),
   FOREIGN KEY(recipe_id) REFERENCES recipes(recipe_id),
   FOREIGN KEY(ingredient_id) REFERENCES ingredients(ingredient_id),
   FOREIGN KEY(ingredient_id, unit_id) REFERENCES ingredient_units(ingredient_id, unit_id)
);

CREATE TABLE recipe_tags(
   recipe_id INTEGER,
   tag_id INTEGER,
   PRIMARY KEY(recipe_id, tag_id),
   FOREIGN KEY(recipe_id) REFERENCES recipes(recipe_id),
   FOREIGN KEY(tag_id) REFERENCES tags(tag_id)
);

CREATE TABLE recipe_reports(
   report_id SERIAL,
   recipe_id INTEGER,
   user_id INTEGER,
   reason TEXT NOT NULL,
   details TEXT,
   status VARCHAR(20) DEFAULT 'pending',
   treated_by INTEGER,
   treated_at TIMESTAMP,
   resolution VARCHAR(20),
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(report_id),
   UNIQUE(recipe_id, user_id),
   FOREIGN KEY(recipe_id) REFERENCES recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id),
   FOREIGN KEY(treated_by) REFERENCES users(user_id)
);

CREATE TABLE comment_reports(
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
   PRIMARY KEY(report_id),
   UNIQUE(reviews_id, user_id),
   FOREIGN KEY(reviews_id) REFERENCES reviews(reviews_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id),
   FOREIGN KEY(treated_by) REFERENCES users(user_id)
);

CREATE TABLE user_favorites(
   recipe_id INTEGER,
   user_id INTEGER,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(recipe_id, user_id),
   FOREIGN KEY(recipe_id) REFERENCES recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id)
);

CREATE TABLE shopping_lists_recipes(
   recipe_id INTEGER,
   list_id INTEGER,
   servings INTEGER NOT NULL DEFAULT 4,
   PRIMARY KEY(recipe_id, list_id),
   FOREIGN KEY(recipe_id) REFERENCES recipes(recipe_id),
   FOREIGN KEY(list_id) REFERENCES shopping_lists(list_id)
);

CREATE TABLE active_shopping_lists(
   user_id INTEGER NOT NULL,
   data JSONB NOT NULL,
   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(user_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id)
);

CREATE TABLE notifications(
   notification_id SERIAL,
   user_id INTEGER NOT NULL,
   type VARCHAR(50) NOT NULL,
   message TEXT NOT NULL,
   target_type VARCHAR(20) NOT NULL,
   target_id INTEGER NOT NULL,
   read_at TIMESTAMP,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(notification_id),
   FOREIGN KEY(user_id) REFERENCES users(user_id)
);

CREATE TABLE refresh_tokens(
   id SERIAL,
   user_id INTEGER NOT NULL,
   token_hash VARCHAR(64) NOT NULL,
   expires_at TIMESTAMP NOT NULL,
   revoked_at TIMESTAMP,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(id),
   FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_recipes_status ON recipes(status_id);
CREATE INDEX idx_recipes_user ON recipes(user_id);
CREATE INDEX idx_reviews_recipe ON reviews(recipe_id);
CREATE INDEX idx_recipe_tags_tag ON recipe_tags(tag_id);
CREATE INDEX idx_refresh_tokens_hash ON refresh_tokens(token_hash);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
```
