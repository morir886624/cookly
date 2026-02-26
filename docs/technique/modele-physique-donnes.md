```sql
CREATE TABLE Tags(
   tag_id SERIAL,
   label VARCHAR(50) NOT NULL,
   PRIMARY KEY(tag_id)
);

CREATE TABLE Status(
   status_id SERIAL,
   label VARCHAR(50) NOT NULL,
   PRIMARY KEY(status_id)
);

CREATE TABLE Categories(
   category_id SERIAL,
   label VARCHAR(50) NOT NULL,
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

CREATE TABLE Ingredients(
   ingredient_id SERIAL,
   name VARCHAR(50) NOT NULL,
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
   photo_url TEXT,
   is_official BOOLEAN DEFAULT FALSE,
   is_sponsored BOOLEAN DEFAULT FALSE,
   average_quality NUMERIC(3,2),
   average_difficulty NUMERIC(3,2),
   review_count INTEGER DEFAULT 0,
   parent_recipe_id INTEGER,
   user_id INTEGER NOT NULL, -- Utilisateur auteur de la recette (FK → Users)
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
   recipe_id INTEGER,
   user_id INTEGER,
   reason TEXT NOT NULL,
   details TEXT,
   status VARCHAR(20) DEFAULT 'pending',
   treated_by INTEGER,
   treated_at TIMESTAMP,
   resolution VARCHAR(20),
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(recipe_id, user_id),
   FOREIGN KEY(recipe_id) REFERENCES Recipes(recipe_id),
   FOREIGN KEY(user_id) REFERENCES Users(user_id),
   FOREIGN KEY(treated_by) REFERENCES Users(user_id)
);

CREATE TABLE Comment_reports(
   reviews_id INTEGER,
   user_id INTEGER,
   reason TEXT NOT NULL,
   details TEXT NULL,
   status VARCHAR(20) DEFAULT 'pending',
   treated_by INTEGER,
   treated_at TIMESTAMP,
   resolution VARCHAR(20),
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
   PRIMARY KEY(reviews_id, user_id),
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

```
