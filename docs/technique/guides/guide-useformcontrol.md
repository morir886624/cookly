# Guide useFormControl - Hook de Gestion de Formulaires

**Dernière mise à jour:** 28 janvier 2026
**Framework:** React 19.2.0
**Location:** `src/hooks/useFormControl.js`

---

## 1. Vue d'ensemble

`useFormControl` est un hook custom qui gère **complètement** les formulaires :
- État des champs (valeurs)
- Validation en temps réel
- Suivi des champs touchés ("blurred")
- Soumission avec validation globale
- Messages d'erreur

### ✅ Avantages
- Pas de dépendance externe (ex: Formik)
- Validation chainable et composable
- Gestion du focus sur erreur
- Contrôle total

---

## 2. Utilisation de Base

### Étape 1 : Importer et définir le schema

```javascript
import useFormControl from '@/hooks/useFormControl';
import { required, email, minLength } from '@/utils/validators';

const MyForm = () => {
  // 1. Définir les validateurs
  const validationSchema = {
    email: [required('Email requis'), email('Email invalide')],
    password: [required('Mot de passe requis'), minLength(8)],
    rememberMe: [] // Pas de validation
  };

  // 2. Initialiser le hook
  const { values, errors, touched, handleChange, handleBlur, handleSubmit } =
    useFormControl(
      { email: '', password: '', rememberMe: false },  // Initial values
      validationSchema
    );
```

### Étape 2 : Connecter les inputs

```javascript
  // 3. Définir le callback de soumission
  const handleLoginSubmit = async (formValues) => {
    console.log(formValues);
    // { email: 'user@email.com', password: 'myPassword123' }
    const response = await loginUser(formValues);
  };

  // 4. Retourner le formulaire
  return (
    <form onSubmit={handleSubmit(handleLoginSubmit)}>
      <input
        id="email"
        type="email"
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      {touched.email && errors.email && <span>{errors.email}</span>}

      <input
        id="password"
        type="password"
        value={values.password}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      {touched.password && errors.password && <span>{errors.password}</span>}

      <button type="submit">Se connecter</button>
    </form>
  );
};
```

---

## 3. Propriétés Retournées

| Propriété | Type | Description | Exemple |
|-----------|------|-------------|---------|
| `values` | object | Valeurs actuelles des champs | `{ email: 'test@mail.com', password: '' }` |
| `errors` | object | Messages d'erreur (`null` = pas d'erreur) | `{ email: null, password: 'Requis' }` |
| `touched` | object | Champs avec lesquels l'utilisateur a interagi | `{ email: true, password: false }` |
| `isDirty` | boolean | Formulaire modifié depuis l'initialisation | `true` ou `false` |
| `isValidating` | boolean | Formulaire en cours de validation | Rare d'utiliser |

---

## 4. Méthodes de Manipulation

### handleChange (pour les inputs)
Appelé à chaque frappe dans un champ :

```javascript
<input
  id="email"
  value={values.email}
  onChange={handleChange}  // Automatiquement met à jour values.email
/>
```

**Sous le capot :**
- Récupère l'id et la valeur de l'input
- Met à jour `values[id]`
- **N'appelle pas la validation** (c'est une optimisation)

### handleBlur (au départ du focus)
Appelé quand l'utilisateur quitte un champ :

```javascript
<input
  id="email"
  onBlur={handleBlur}  // Marque comme "touched" + valide
/>
```

**Sous le capot :**
- Marque le champ comme `touched[id] = true`
- Appelle la validation pour ce champ
- L'erreur s'affiche (si elle existe)

### handleSubmit (soumission du formulaire)
Wrapper spécial qui retourne une fonction :

```javascript
const handleFormSubmit = (formValues) => {
  // formValues sont garantis valides
  console.log(formValues);
  loginAPI(formValues);
};

<form onSubmit={handleSubmit(handleFormSubmit)}>
```

**Flux de handleSubmit :**
1. Empêche le rechargement de la page
2. Marque **tous** les champs comme touched
3. Valide **tous** les champs
4. Si erreurs → focus le premier champ en erreur
5. Si valide → appelle `handleFormSubmit(values)`

### setFieldValue (mise à jour manuelle)
Mettre à jour un seul champ programmatiquement :

```javascript
const { setFieldValue } = useFormControl(...);

// Exemple: remplir un email via URL params
useEffect(() => {
  const params = new URLSearchParams(location.search);
  const email = params.get('email');
  if (email) {
    setFieldValue('email', email);
  }
}, []);
```

### setFieldError (erreur serveur)
Afficher une erreur retournée par le serveur :

```javascript
const handleLoginSubmit = async (formValues) => {
  try {
    await loginAPI(formValues);
  } catch (error) {
    if (error.code === 'INVALID_CREDENTIALS') {
      setFieldError('email', 'Email ou mot de passe incorrect');
    }
  }
};
```

### reset (réinitialiser le formulaire)
Réinitialiser tous les champs et erreurs :

```javascript
const { reset } = useFormControl(...);

const handleSuccess = () => {
  showNotification('Profil mis à jour !');
  reset();  // Formulaire vide, pas d'erreurs, pas de touched
};
```

---

## 5. Validators Disponibles

### required()
```javascript
required('Message custom')
// Défaut: 'Ce champ est requis'

validationSchema = {
  email: [required('L\'email est obligatoire')]
}
```

### email()
```javascript
email('Message custom')
// Défaut: 'Format email invalide'
// Regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/

validationSchema = {
  email: [required(), email()]
}
```

### minLength(number, message)
```javascript
minLength(8, 'Minimum 8 caractères')
// Défaut: 'Minimum 8 caractères'

validationSchema = {
  password: [required(), minLength(8)]
}
```

### maxLength(number, message)
```javascript
maxLength(255, 'Max 255 caractères')

validationSchema = {
  bio: [maxLength(255)]
}
```

### passwordStrength()
```javascript
passwordStrength('Mot de passe faible')
// Validation : 12+ chars, 1 majuscule, 1 chiffre

validationSchema = {
  password: [required(), minLength(12), passwordStrength()]
}
```

### Créer un Validateur Custom

```javascript
const matchPassword = (otherFieldValue, message = 'Les mots de passe ne correspondent pas') => {
  return (value) => {
    return value === otherFieldValue ? null : message;
  };
};

// Usage
const { values } = useFormControl(
  { password: '', passwordConfirm: '' },
  { passwordConfirm: [required(), matchPassword(values.password)] }
);
```

---

## 6. Patterns Courants

### Pattern 1 : Affichage Conditionnel des Erreurs

**N'afficher les erreurs que si le champ a été touché :**

```javascript
{touched.email && errors.email && (
  <div className="error">{errors.email}</div>
)}
```

### Pattern 2 : Désactiver le Bouton si Invalide

```javascript
<button
  type="submit"
  disabled={!isDirty || Object.values(errors).some(e => e !== null)}
>
  Envoyer
</button>
```

### Pattern 3 : Valider en Soumettant (Pas de Validation Blur)

```javascript
const { values, errors, touched, handleChange, handleSubmit } =
  useFormControl(
    { email: '', password: '' },
    { }  // Schema vide = pas de validation jusqu'à la soumission
  );

// Puis ajouter validation au handleSubmit personnalisé
const handleLoginSubmit = (formValues) => {
  if (!formValues.email) {
    setFieldError('email', 'Email requis');
    return;
  }
  // Continuer...
};
```

### Pattern 4 : Champs Dépendants

```javascript
const { values, errors, setFieldError } = useFormControl(...);

// Valider quand un autre champ change
useEffect(() => {
  if (values.passwordConfirm && values.password !== values.passwordConfirm) {
    setFieldError('passwordConfirm', 'Les mots de passe ne correspondent pas');
  } else {
    setFieldError('passwordConfirm', null);
  }
}, [values.password, values.passwordConfirm, setFieldError]);
```

### Pattern 5 : Combiner avec des Composants Custom

```javascript
// components/FormGroup.jsx (déjà existe)
const FormGroup = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  required
}) => (
  <div className="form-group">
    <label htmlFor={id}>{label}</label>
    <input
      id={id}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      aria-invalid={!!error}
    />
    {error && <span className="error">{error}</span>}
  </div>
);

// Usage dans un formulaire
const LoginForm = () => {
  const { values, errors, touched, handleChange, handleBlur, handleSubmit } =
    useFormControl(...);

  return (
    <form onSubmit={handleSubmit(handleLoginSubmit)}>
      <FormGroup
        id="email"
        label="Email"
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
        error={touched.email && errors.email}
        required
      />
      {/* ... autres champs */}
    </form>
  );
};
```

---

## 7. Flux de Validation Détaillé

```
1. Initialisation
   ├─ values = { email: '', password: '' }
   ├─ errors = { email: null, password: null }
   └─ touched = { email: false, password: false }

2. Utilisateur tape dans email
   ├─ handleChange déclenché
   └─ values.email = 'test@'  (PAS de validation)
      errors = { email: null, password: null }  (inchangé)

3. Utilisateur quitte le champ email
   ├─ handleBlur déclenché
   ├─ touched.email = true
   └─ Validation :
      ├─ required('Email requis') → null (pas vide)
      ├─ email() → 'Format email invalide' (pas @domain)
      └─ errors.email = 'Format email invalide'

4. Affichage du message d'erreur
   └─ {touched.email && errors.email} → affiche le message

5. Utilisateur rectifie et tape 'test@mail.com'
   ├─ handleChange → values.email = 'test@mail.com'
   ├─ Pas de validation
   ├─ handleBlur → valide à nouveau
   └─ errors.email = null  (email valide)

6. Utilisateur soumet
   ├─ handleSubmit déclenché
   ├─ Marque tous les champs touched = true
   ├─ Valide tous les champs
   ├─ Si erreurs → focus le premier champ en erreur
   ├─ Si valide → appelle handleLoginSubmit({ email: '...', password: '...' })
```

---

## 8. Cas d'Usage Réels

### Formulaire de Connexion
```javascript
import useFormControl from '@/hooks/useFormControl';
import { required, email, minLength } from '@/utils/validators';

const LoginPage = () => {
  const { values, errors, touched, handleChange, handleBlur, handleSubmit } =
    useFormControl(
      { email: '', password: '' },
      {
        email: [required('Email requis'), email()],
        password: [required('Mot de passe requis'), minLength(3)]
      }
    );

  const handleLoginSubmit = async (formValues) => {
    try {
      const { token } = await loginAPI(formValues);
      localStorage.setItem('token', token);
      navigate('/home');
    } catch (error) {
      setFieldError('email', 'Identifiants invalides');
    }
  };

  return (
    <form onSubmit={handleSubmit(handleLoginSubmit)}>
      <FormGroup
        id="email"
        label="Email"
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
        error={touched.email && errors.email}
      />
      <FormGroup
        id="password"
        type="password"
        label="Mot de passe"
        value={values.password}
        onChange={handleChange}
        onBlur={handleBlur}
        error={touched.password && errors.password}
      />
      <button type="submit">Se connecter</button>
    </form>
  );
};
```

### Formulaire de Création de Recette
```javascript
const RecipeForm = () => {
  const { values, errors, touched, handleChange, handleBlur, handleSubmit, reset } =
    useFormControl(
      { title: '', description: '', prepTime: '', cookTime: '' },
      {
        title: [required('Titre requis'), minLength(3)],
        description: [required('Description requise'), minLength(20)],
        prepTime: [required('Temps de préparation requis')],
        cookTime: [required('Temps de cuisson requis')]
      }
    );

  const handleRecipeSubmit = async (formValues) => {
    const response = await createRecipeAPI(formValues);
    toast.success('Recette créée !');
    reset();
  };

  return (
    <form onSubmit={handleSubmit(handleRecipeSubmit)}>
      {/* Form fields... */}
    </form>
  );
};
```

---

## 9. Dépannage

| Problème | Cause | Solution |
|----------|-------|----------|
| L'erreur s'affiche même si le champ est valide | Le champ n'a pas `touched` | Vérifier `{touched.fieldName && errors.fieldName}` |
| Pas de validation à la soumission | Schema vide | Ajouter les validateurs au schema |
| Erreurs multiples par champ | Validateurs chainés | Seule la **première** erreur s'affiche |
| Le focus ne va pas au premier champ en erreur | handleSubmit personnalisé sans appel | S'assurer que handleSubmit est correctement passé |
| Les valeurs ne mettent pas à jour | handleChange ne connecté | Vérifier que `onChange={handleChange}` est présent |

---

## 🎯 Checklist pour un Formulaire

- [ ] Schema de validation défini
- [ ] useFormControl initialisé avec schema
- [ ] handleChange sur chaque input
- [ ] handleBlur sur chaque input
- [ ] Affichage d'erreurs conditionnel : `touched.field && errors.field`
- [ ] handleSubmit correctement wrappé
- [ ] Callback de soumission défini
- [ ] Tests des validateurs (bonus)
