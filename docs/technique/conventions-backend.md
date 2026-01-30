# Conventions Backend - Guide Pratique

**Dernière mise à jour:** 28 janvier 2026
**Stack:** Node.js/Express + Prisma + PostgreSQL

---

## 1. Architecture en Couches

Le backend suit **strictement** ce pattern de 4 couches :

```
Routes → Controllers → Services → Repositories → Database
```

### ✅ Règle d'Or
- **Routes** : mapping d'URLs uniquement
- **Controllers** : validation d'entrée + coordination des réponses
- **Services** : toute la logique métier + transformation de données
- **Repositories** : requêtes Prisma uniquement

### ❌ Antipatterns
```javascript
// ❌ MAUVAIS : logique métier dans le controller
const getRecipe = async (req, res) => {
  const recipe = await prisma.recipes.findUnique({...});
  recipe.prepTime = recipe.preparation_time;
  recipe.photoUrl = recipe.photo_url;
  res.json(recipe);
};

// ✅ BON : logique métier dans le service
const getRecipe = async (req, res) => {
  const recipe = await fetchRecipeById(req.params.id);  // Service
  res.json(recipe);
};
```

---

## 2. Conventions de Nommage

| Couche | Convention | Exemple |
|--------|-----------|---------|
| **Routes** | Descriptif HTTP | `/api/recipes`, `/api/users/:id` |
| **Controllers** | `get/post/update/delete` + Noun | `getRecipeById`, `createUser` |
| **Services** | `fetch/find` + Noun | `fetchPublishedRecipes`, `loginService` |
| **Repositories** | `find` + Noun | `findRecipesByStatus`, `findUserByEmail` |

### 📝 Exemples Pratiques

```javascript
// routes/recipes.routes.js
router.get('/published', asyncHandler(getPublishedRecipes));
router.post('/', asyncHandler(createRecipe));
router.patch('/:id', asyncHandler(updateRecipeStatus));

// controllers/recipes.controller.js
const getPublishedRecipes = async (req, res) => {
  const recipes = await fetchPublishedRecipes();  // Appel service
  res.status(200).json(recipes);
};

// services/recipes.service.js
const fetchPublishedRecipes = async () => {
  const recipes = await findPublishedRecipes();  // Appel repository
  return recipes.map(transformRecipeFormat);
};

// repositories/recipes.repository.js
const findPublishedRecipes = async () =>
  prisma.recipes.findMany({
    where: { status: { label: 'published' } }
  });
```

---

## 3. Transformation de Données

### Base de données → API
- DB utilise `snake_case` (ex: `recipe_id`, `preparation_time`)
- API retourne `camelCase` (ex: `id`, `prepTime`)

### Pattern de Transformation (dans Services)

```javascript
// services/recipes.service.js
const transformRecipe = (dbRecipe) => ({
  id: dbRecipe.recipe_id,                    // Rename
  title: dbRecipe.title,                      // Keep same
  prepTime: dbRecipe.preparation_time,        // Transform case
  photoUrl: dbRecipe.photo_url,               // Transform case
  tagIds: dbRecipe.recipe_tags.map(rt => rt.tag_id),  // Extract relations
});

const fetchPublishedRecipes = async () => {
  const recipes = await findPublishedRecipes();
  return recipes.map(transformRecipe);
};
```

### Relations Imbriquées
```javascript
// Repository : fetch relations
const findRecipeWithDetails = async (id) =>
  prisma.recipes.findUnique({
    where: { recipe_id: id },
    include: { recipe_tags: true, ingredients: true, steps: true }
  });

// Service : transform et aplatir
const fetchRecipeDetails = async (id) => {
  const recipe = await findRecipeWithDetails(id);
  return {
    ...transformRecipe(recipe),
    tags: recipe.recipe_tags.map(rt => ({ id: rt.tag_id, name: rt.name })),
    ingredients: recipe.ingredients.map(ing => ({
      name: ing.ingredient_name,
      quantity: ing.quantity,
      unit: ing.unit
    }))
  };
};
```

---

## 4. Gestion des Erreurs

### Hiérarchie des Erreurs

```javascript
// utils/errors.js (déjà défini)
throw new ValidationError('Message...');      // 400
throw new UnauthorizedError('Message...');    // 401
throw new ForbiddenError('Message...');       // 403
throw new NotFoundError('Message...');        // 404
throw new ConflictError('Message...');        // 409
throw new UnprocessableEntityError('...');    // 422
```

### 📝 Exemples d'Usage

```javascript
// controllers/recipes.controller.js
const getRecipeById = async (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(id)) {
    throw new ValidationError('ID recette invalide');
  }

  const recipe = await fetchRecipeById(id);

  if (!recipe) {
    throw new NotFoundError('Recette non trouvée');
  }

  res.status(200).json(recipe);
};

// services/auth.service.js
const loginService = async (email, password) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new UnauthorizedError('Email ou mot de passe incorrect');
  }

  const isValid = await bcrypt.compare(password, user.password_hash);

  if (!isValid) {
    throw new UnauthorizedError('Email ou mot de passe incorrect');
  }

  return generateTokens(user);
};
```

### Format de Réponse Erreur
```javascript
{
  error: {
    code: 'NOT_FOUND',           // Machine-readable
    message: 'Recette non trouvée' // Human-readable
  }
}
```

---

## 5. Middleware et Async Handling

### asyncHandler (Wrapper Obligatoire)
Tous les handlers async doivent être wrappés :

```javascript
// routes/recipes.routes.js
router.get('/:id', asyncHandler(getRecipeById));  // ✅ Bon
router.get('/:id', getRecipeById);                // ❌ Mauvais

// asyncHandler attrape les rejets Promise
// et les passe au middleware d'erreur global
```

### Ordre des Middlewares dans app.js
```javascript
// 1. Body parser
app.use(express.json());

// 2. Request logger
app.use(requestLogger);

// 3. Middlewares fonctionnels (auth, etc)
app.use(authMiddleware);  // Quand implémenté

// 4. Routes
app.use('/api', apiRoutes);

// 5. ERROR HANDLER (TOUJOURS EN DERNIER)
app.use(errorHandler);
```

### Créer un Middleware Custom

```javascript
// middleware/validateRecipeInput.js
const validateRecipeInput = (req, res, next) => {
  const { title, description } = req.body;

  if (!title || !description) {
    throw new ValidationError('Title et description requis');
  }

  if (title.length < 3) {
    throw new ValidationError('Titre minimum 3 caractères');
  }

  next();
};

// routes/recipes.routes.js
router.post('/', validateRecipeInput, asyncHandler(createRecipe));
```

---

## 6. Checklist pour Ajouter une Nouvelle Route

### Étape 1 : Créer le Controller
```javascript
// controllers/recipes.controller.js
const updateRecipeStatus = async (req, res) => {
  const { id } = req.params;
  const { statusId } = req.body;

  if (!statusId) {
    throw new ValidationError('statusId requis');
  }

  const recipe = await updateRecipeStatusService(id, statusId);
  res.status(200).json(recipe);
};
```

### Étape 2 : Créer le Service (avec transformation)
```javascript
// services/recipes.service.js
const updateRecipeStatusService = async (id, statusId) => {
  const recipe = await updateRecipeStatus(id, statusId);
  return transformRecipe(recipe);
};
```

### Étape 3 : Créer le Repository (requête Prisma)
```javascript
// repositories/recipes.repository.js
const updateRecipeStatus = async (id, statusId) =>
  prisma.recipes.update({
    where: { recipe_id: id },
    data: { status_id: statusId }
  });
```

### Étape 4 : Ajouter la Route
```javascript
// routes/recipes.routes.js
router.patch('/:id/status', asyncHandler(updateRecipeStatus));
```

---

## 7. Tests

### Pattern Jest
```javascript
// services/__tests__/recipes.service.test.js
jest.mock('../../repositories/recipes.repository.js');

describe('recipes.service', () => {
  it('should transform recipe data correctly', async () => {
    findPublishedRecipes.mockResolvedValue([
      { recipe_id: 1, title: 'Test', preparation_time: 30 }
    ]);

    const result = await fetchPublishedRecipes();

    expect(result[0].id).toBe(1);
    expect(result[0].prepTime).toBe(30);
  });
});
```

---

## 8. Logging

### Erreurs (≥500)
```
Automatiquement logged dans backend/logs/errors.log
Format: [timestamp] STATUS CODE: message, STACK
```

### Requêtes
```
Automatiquement logged dans backend/logs/requests.log
Format: [timestamp] METHOD /path → statusCode (durationMs)
```

---

## 🎯 Résumé Rapide

| Besoin | Où | Comment |
|--------|-----|---------|
| Logique métier | Service | Fonction `fetch*` ou `*Service` |
| Requête DB | Repository | Fonction `find*` avec Prisma |
| Validation entrée | Controller | `throw new ValidationError(...)` |
| Validation métier | Service | `throw new NotFoundError(...)` |
| Réponse HTTP | Controller | `res.status().json(...)` |
| Wrapping async | Routes | `asyncHandler(handler)` |
| Transformation snake→camel | Service | `map()` avec object literals |
