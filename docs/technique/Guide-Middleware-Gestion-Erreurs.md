# Guide Complet: Stack Middleware de Gestion d'Erreurs

**Date:** 26 janvier 2026
**Auteur:** Thomas KARCHER
**Statut:** ✅ Implémenté et testé
**Audience:** Équipe Backend - Développeurs

---

## Table des Matières

> [TOC]

---

## 1. Vue d'ensemble

### Qu'est-ce que c'est ?

La **stack middleware de gestion d'erreurs** est un système centralisé qui capture, transforme et loggue toutes les erreurs de votre API. Au lieu d'avoir du code `try-catch` dans chaque contrôleur, vous lancez simplement une erreur et le middleware s'en charge.

### Pourquoi c'est important ?

**Avant (❌ Mauvais):**
```javascript
// Dans chaque contrôleur
const getRecipe = async (req, res) => {
  try {
    const recipe = await findRecipe(id);
    if (!recipe) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: '...' } });
    }
    res.status(200).json(recipe);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: '...' } });
  }
};
```

- Code répétitif dans chaque fonction
- Format d'erreur incohérent
- Logs perdus au redémarrage

**Après (✅ Bon):**
```javascript
// Dans le contrôleur
const getRecipe = async (req, res) => {
  const recipe = await fetchRecipe(id);
  if (!recipe) {
    throw new NotFoundError('Recette introuvable');
  }
  res.status(200).json(recipe);
};

// Dans les routes
router.get('/:id', asyncHandler(getRecipe));
```

- Code propre et lisible
- Erreurs standardisées automatiquement
- Logs persistants sur disque

---

## 2. Composants de la Stack

### 2.1 Classes d'Erreurs Personnalisées

**Fichier:** `backend/src/utils/errors.js`

#### Qu'est-ce que c'est ?

Des classes JavaScript qui représentent différents types d'erreurs avec le bon code HTTP.

#### Les 7 classes disponibles

| Classe | Code HTTP | Cas d'usage |
|--------|-----------|-----------|
| `AppError` | 500 | Erreur générique (classe de base) |
| `NotFoundError` | 404 | Ressource introuvable |
| `ForbiddenError` | 403 | Accès refusé (auth OK, permission KO) |
| `ValidationError` | 400 | Données invalides/manquantes |
| `UnauthorizedError` | 401 | Authentification requise |
| `ConflictError` | 409 | Ressource dupliquée |
| `UnprocessableEntityError` | 422 | Validation métier échouée |

#### Comment les utiliser ?

```javascript
import {
  NotFoundError,
  ValidationError,
  ForbiddenError
} from '../utils/errors.js';

// Exemple 1: Ressource non trouvée
if (!recipe) {
  throw new NotFoundError('Recette introuvable');
}

// Exemple 2: Validation échouée
if (!email || !email.includes('@')) {
  throw new ValidationError('Email invalide');
}

// Exemple 3: Permission refusée
if (user.id !== recipe.userId) {
  throw new ForbiddenError('Vous ne pouvez modifier que vos propres recettes');
}
```

#### Réponse automatique

Quand vous lancez une erreur, le middleware la transforme automatiquement:

```javascript
throw new NotFoundError('Recette introuvable');

// Devient automatiquement:
// HTTP 404
// {
//   "error": {
//     "code": "NOT_FOUND",
//     "message": "Recette introuvable"
//   }
// }
```

---

### 2.2 AsyncHandler (Wrapper)

**Fichier:** `backend/src/middleware/asyncHandler.js`

#### Qu'est-ce que c'est ?

Une fonction qui **enveloppe** vos contrôleurs asynchrones pour capturer les erreurs Promise.

#### Pourquoi c'est nécessaire ?

Les fonctions `async` renvoient une Promise. Si elle est rejetée:
- ❌ Sans asyncHandler: L'erreur n'est pas catchée → serveur crash
- ✅ Avec asyncHandler: L'erreur est capturée → envoyée au middleware

#### Comment l'utiliser ?

**Dans vos routes:**

```javascript
import asyncHandler from '../middleware/asyncHandler.js';
import { getRecipe } from '../controllers/recipe.controller.js';

router.get('/:id', asyncHandler(getRecipe));  // ✅ Correct
router.get('/:id', getRecipe);                 // ❌ Dangereux
```

**Important:** Toujours wrapper vos fonctions async!

```javascript
// ✅ BON - Pour les fonctions async
router.get('/', asyncHandler(getAllRecipes));

// ✅ BON - Fonctionne aussi pour les sync (au cas où)
router.post('/test', asyncHandler(testHandler));

// ❌ MAUVAIS - Sans wrapper, les erreurs ne sont pas catchées
router.get('/', getAllRecipes);
```

---

### 2.3 ErrorHandler Middleware

**Fichier:** `backend/src/middleware/errorHandler.js`

#### Qu'est-ce que c'est ?

Le **dernier middleware** de l'application. Toutes les erreurs arrivent ici, et il les transforme en réponses JSON cohérentes.

#### Flux d'une erreur

```
Contrôleur lance une erreur
    ↓
asyncHandler la capture
    ↓
Appelle next(error)
    ↓
Express route vers errorHandler
    ↓
errorHandler extrait: statusCode, errorCode, message
    ↓
Envoie la réponse JSON au client
    ↓
Log 500+ errors dans backend/logs/errors.log
```

#### Où est-il monté ?

```javascript
// Dans backend/src/app.js

app.use(requestLogger);     // Avant les routes
app.use('/api', apiRouter);  // Les routes
app.use(errorHandler);       // DERNIER (critique!)
```

**⚠️ IMPORTANT:** errorHandler DOIT être le dernier middleware, sinon il ne catchera rien!

#### Exemple de réponse

```json
// Erreur 404
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Recette introuvable"
  }
}

// Erreur 400 (validation)
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "L'email est obligatoire"
  }
}

// Erreur 500 (serveur)
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Une erreur serveur est survenue"
  }
}
```

---

### 2.4 RequestLogger Middleware

**Fichier:** `backend/src/middleware/requestLogger.js`

#### Qu'est-ce que c'est ?

Loggue toutes les requêtes HTTP avec leur statut et durée.

#### Où sont les logs ?

| Fichier | Contenu |
|---------|---------|
| `backend/logs/requests.log` | Toutes les requêtes (GET, POST, 404, 200, etc.) |
| `backend/logs/errors.log` | Uniquement les erreurs 500+ |

#### Format des logs

**requests.log:**
```
[2026-01-26T10:30:45Z] GET /api/recipes → 200 (45ms)
[2026-01-26T10:30:46Z] GET /api/recipes/5 → 200 (52ms)
[2026-01-26T10:30:47Z] GET /api/recipes/999 → 404 (18ms)
[2026-01-26T10:30:48Z] POST /api/users/2/role → 400 (25ms)
```

**errors.log (JSON):**
```json
{
  "timestamp": "2026-01-26T10:30:50Z",
  "statusCode": 500,
  "code": "INTERNAL_ERROR",
  "message": "Erreur DB",
  "method": "GET",
  "path": "/api/recipes/5",
  "stack": "Error: ...\n    at ..."
}
```

#### Lire les logs

```bash
# Voir les dernières requêtes en temps réel
tail -f backend/logs/requests.log

# Voir les erreurs
tail -f backend/logs/errors.log

# Compter les 404
grep "→ 404" backend/logs/requests.log | wc -l

# Afficher les 10 dernières erreurs
tail -10 backend/logs/errors.log
```

---

## 3. Workflow Complet: Du Contrôleur à la Réponse

### Scénario: Un utilisateur demande une recette qui n'existe pas

**Étape 1:** Client envoie requête
```bash
curl http://localhost:5000/api/recipes/999
```

**Étape 2:** La route appelle le contrôleur wrappé
```javascript
router.get('/:id', asyncHandler(getRecipeById));
```

**Étape 3:** Le contrôleur s'exécute
```javascript
const getRecipeById = async (req, res) => {
  const recipe = await fetchRecipeById(999);  // Retourne null

  if (!recipe) {
    throw new NotFoundError('Recette introuvable');  // ← Lance l'erreur
  }

  res.status(200).json(recipe);
};
```

**Étape 4:** asyncHandler la capture
```javascript
Promise.resolve(getRecipeById(...))
  .catch(next);  // ← Captures l'erreur lancée
                 // ← Appelle next(error)
```

**Étape 5:** Express route vers errorHandler
```javascript
// Express reconnaît que c'est un 4e param (err)
app.use(errorHandler);  // ← Appelé automatiquement
```

**Étape 6:** errorHandler la traite
```javascript
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;    // 404
  const errorCode = err.errorCode || 'INTERNAL_ERROR';  // 'NOT_FOUND'
  const message = err.message;                 // 'Recette introuvable'

  // Log si 500+
  // Envoie réponse
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Recette introuvable'
    }
  });
};
```

**Étape 7:** Client reçoit
```json
HTTP/1.1 404 Not Found
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Recette introuvable"
  }
}
```

**Étape 8:** Les logs sont écrits
```
[2026-01-26T10:30:47Z] GET /api/recipes/999 → 404 (18ms)
```

---

## 4. Comment Utiliser: Guide Pratique

### Pour les développeurs backend

#### Règle #1: Toujours wrapper les routes

```javascript
// ✅ CORRECT
import asyncHandler from '../middleware/asyncHandler.js';
router.get('/:id', asyncHandler(getRecipeById));
router.post('/', asyncHandler(createRecipe));
router.patch('/:id', asyncHandler(updateRecipe));

// ❌ INCORRECT
router.get('/:id', getRecipeById);  // Pas d'asyncHandler!
```

#### Règle #2: Lancer des erreurs au lieu de répondre manuellement

```javascript
// ✅ CORRECT - Lancer l'erreur
const getRecipe = async (req, res) => {
  const recipe = await fetchRecipe(id);

  if (!recipe) {
    throw new NotFoundError('Recette introuvable');
  }

  res.status(200).json(recipe);
};

// ❌ INCORRECT - Répondre manuellement
const getRecipe = async (req, res) => {
  const recipe = await fetchRecipe(id);

  if (!recipe) {
    return res.status(404).json({
      error: { code: 'NOT_FOUND', message: '...' }
    });
  }

  res.status(200).json(recipe);
};
```

#### Règle #3: Valider les entrées et lancer ValidationError

```javascript
const updateUser = async (req, res) => {
  // Valider l'ID
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }

  // Valider le corps
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    throw new ValidationError('Email invalide');
  }

  // Si tout est bon, continuer...
  const user = await updateUser(userId, email);
  res.status(200).json(user);
};
```

#### Règle #4: Lancer ForbiddenError pour l'accès refusé

```javascript
const updateRecipe = async (req, res) => {
  const recipe = await getRecipe(req.params.id);

  if (!recipe) {
    throw new NotFoundError('Recette introuvable');
  }

  // Vérifier l'ownership (avant auth middleware)
  if (recipe.userId !== req.user.id && req.user.role !== 'admin') {
    throw new ForbiddenError('Vous ne pouvez modifier que vos propres recettes');
  }

  // Si autorisé, modifier...
  const updated = await updateRecipeInDB(recipe.id, req.body);
  res.status(200).json(updated);
};
```

---

### Exemple Complet: Ajouter un Nouvel Endpoint

**Objectif:** Créer `POST /api/recipes` pour créer une recette

**Fichier: `backend/src/controllers/recipe.controller.js`**

```javascript
import { ValidationError, ConflictError } from '../utils/errors.js';
import { createRecipe as createRecipeService } from '../services/recipe.service.js';

const createRecipe = async (req, res) => {
  // Valider les données
  const { title, description, prepTime, cookTime } = req.body;

  if (!title || !description) {
    throw new ValidationError('Le titre et la description sont obligatoires');
  }

  if (typeof prepTime !== 'number' || prepTime < 0) {
    throw new ValidationError('Temps de préparation invalide');
  }

  // Appeler le service
  try {
    const recipe = await createRecipeService({
      title,
      description,
      prepTime,
      cookTime,
      userId: req.user.id,  // Après auth middleware
    });

    res.status(201).json(recipe);
  } catch (error) {
    // Si la recette existe déjà
    if (error.code === 'UNIQUE_VIOLATION') {
      throw new ConflictError('Une recette avec ce titre existe déjà');
    }

    // Re-lancer les erreurs métier
    throw error;
  }
};

export { createRecipe };
```

**Fichier: `backend/src/routes/recipe.routes.js`**

```javascript
import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import { createRecipe, getRecipes, getRecipeById } from '../controllers/recipe.controller.js';

const router = Router();

router.get('/', asyncHandler(getRecipes));
router.post('/', asyncHandler(createRecipe));      // ✅ Wrappé!
router.get('/:id', asyncHandler(getRecipeById));

export default router;
```

**Tester:**

```bash
# Succès
curl -X POST http://localhost:5000/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"title":"Pasta","description":"Délicieuse pasta"}'
# → 201 avec la recette créée

# Validation échouée
curl -X POST http://localhost:5000/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"title":"Pasta"}'
# → 400 { "error": { "code": "VALIDATION_ERROR", "message": "..." } }

# Conflit (recette existe)
curl -X POST http://localhost:5000/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"title":"Pasta","description":"..."}'
# → 409 { "error": { "code": "CONFLICT", "message": "..." } }
```

---

## 5. Intégration avec Services et Repositories

### Architecture des Couches

```
Routes (wrappées avec asyncHandler)
    ↓
Contrôleurs (lancent des erreurs)
    ↓
Services (lancent des AppError)
    ↓
Repositories (Prisma)
    ↓
Base de données
    ↓
(Erreur remonte jusqu'à errorHandler)
```

### Bonnes Pratiques par Couche

#### Services

```javascript
// ✅ CORRECT - Lancer AppError
const fetchRecipeById = async (id) => {
  const recipe = await findRecipeById(id);

  if (!recipe) {
    throw new NotFoundError(`Recette ${id} introuvable`);
  }

  return recipe;
};

// ❌ INCORRECT - Lancer Error générique
const fetchRecipeById = async (id) => {
  const recipe = await findRecipeById(id);

  if (!recipe) {
    throw new Error('Recipe not found');  // Pas bon!
  }

  return recipe;
};
```

#### Contrôleurs

```javascript
// ✅ CORRECT - Valider et lancer
const updateRecipe = async (req, res) => {
  const { id } = req.params;
  const recipeData = req.body;

  // Valider l'ID
  if (isNaN(parseInt(id))) {
    throw new ValidationError('ID invalide');
  }

  // Valider les données
  if (!recipeData.title) {
    throw new ValidationError('Le titre est obligatoire');
  }

  // Appeler le service (qui lance ses propres erreurs)
  const updated = await updateRecipeInService(id, recipeData);

  res.status(200).json(updated);
};
```

---

## 6. Gestion des Erreurs Spéciales

### Erreur: Variable d'environnement manquante

Si vous voyez:
```
Error: JWT_SECRET is undefined
```

**Solution:** Ajouter la variable dans `backend/.env`

### Erreur: Prisma/Database

```javascript
// ❌ MAUVAIS - Crash!
const user = await prisma.users.findUnique({ ... });

// ✅ BON - Catchée par middleware
try {
  const user = await prisma.users.findUnique({ ... });
} catch (error) {
  throw new Error(`Erreur BD: ${error.message}`);
}
```

### Erreur: Timeout ou connexion BD

```javascript
// La Prisma error remonte normalement
// errorHandler la capture et retourne 500
```

---

## 7. Dépannage et Debugging

### Problème: "Cannot POST /mon-endpoint"

**Cause:** L'endpoint n'existe pas ou pas enregistré

**Solution:**
```bash
# Vérifier que la route est définie
grep -r "POST.*mon-endpoint" src/routes/

# Vérifier que le router est importé
grep "monRouter" src/routes/index.js

# Vérifier qu'il y a asyncHandler
grep "asyncHandler" src/routes/mon.routes.js
```

### Problème: "500 Internal Server Error" au lieu d'un code spécifique

**Cause:**
1. Service lance `Error()` au lieu d'`AppError`
2. asyncHandler n'est pas utilisé
3. errorHandler n'est pas mouté

**Solution:**
```javascript
// Vérifier que c'est un AppError
const NotFoundError = error instanceof NotFoundError;
console.log('Error type:', error.constructor.name);

// Vérifier statusCode
console.log('Status code:', error.statusCode);

// Vérifier errorCode
console.log('Error code:', error.errorCode);
```

### Problème: Les logs ne s'écrivent pas

**Cause:** Pas de permission disque ou dossier `logs` inexistant

**Solution:**
```bash
# Créer le dossier
mkdir -p backend/logs

# Vérifier les permissions
ls -la backend/logs

# Redémarrer Docker
docker-compose restart cookly-local-backend-1
```

---

## 8. Checklist pour Nouveaux Endpoints

Avant de committer un nouvel endpoint:

- [ ] **Routes:** Toutes les fonctions async sont wrappées avec `asyncHandler`
- [ ] **Contrôleur:** Utilise `throw new ErrorType()` au lieu de `res.status().json()`
- [ ] **Validation:** Utilise `ValidationError` pour les entrées invalides
- [ ] **Service:** Lance `AppError` au lieu d'`Error()`
- [ ] **Tests:** Testé les cas d'erreur (404, 400, 403, 500)
- [ ] **Logs:** Vérifiés que les erreurs sont loggées dans `backend/logs/errors.log`
- [ ] **Format:** La réponse d'erreur a la structure `{ error: { code, message } }`

---

## 9. Questions Fréquentes

### Q: Quand utiliser NotFoundError vs ValidationError ?

**A:**
- **NotFoundError (404):** La ressource cherchée n'existe pas
  ```javascript
  const recipe = await getRecipe(id);
  if (!recipe) throw new NotFoundError(...);
  ```

- **ValidationError (400):** Les données envoyées sont invalides
  ```javascript
  if (!req.body.title) throw new ValidationError(...);
  ```

### Q: Pourquoi mon erreur devient 500 au lieu de 404 ?

**A:** Probablement que:
1. Vous lancez `new Error()` au lieu de `new NotFoundError()`
2. asyncHandler n'est pas utilisé

### Q: Comment logger une information (pas une erreur) ?

**A:** Utilisez `console.log()` (sera affiché dans les logs Docker):
```javascript
console.log('Recette créée:', recipe);
```

### Q: Peut-on personnaliser le format des erreurs ?

**A:** Oui, en modifiant `errorHandler.js`. Mais attendez d'avoir un besoin spécifique.

### Q: Les logs 404 doivent être dans errors.log ?

**A:** Non! Seules les erreurs 500+ sont loggées dans errors.log. Les 404 vont dans requests.log.

---

## 10. Ressources

- 📄 **Fichiers principaux:**
  - `backend/src/utils/errors.js` - Classes d'erreurs
  - `backend/src/middleware/errorHandler.js` - Handler principal
  - `backend/src/middleware/asyncHandler.js` - Wrapper async
  - `backend/src/middleware/requestLogger.js` - Logging

- 📊 **Logs:**
  - `backend/logs/requests.log` - Toutes les requêtes
  - `backend/logs/errors.log` - Erreurs 500+

- 📚 **Documentation API spec:**
  - `docs/technique/specifications-api-rest-cookly.md`

- 🧪 **Tester l'API:**
  ```bash
  curl -X GET http://localhost:5000/api/recipes
  curl -X GET http://localhost:5000/api/recipes/999
  curl -X PATCH http://localhost:5000/api/users/2/role \
    -H "Content-Type: application/json" \
    -d '{"role":"moderator"}'
  ```

---

## 11. Conclusion

La stack middleware vous permet de:
- ✅ Écrire des contrôleurs **propres et simples**
- ✅ Avoir des **erreurs cohérentes** partout
- ✅ **Logger automatiquement** les requêtes et erreurs
- ✅ **Déboguer facilement** avec les logs persistants

**Règle d'or:** Lancez les erreurs dans votre code, laissez le middleware les gérer. 🚀

---

**Dernière mise à jour:** 26 janvier 2026
**Prochaine révision:** Après implémentation auth (Task #5)
