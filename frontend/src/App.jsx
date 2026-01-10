import './App.css';

import { useState, useEffect } from 'react';
import Test from './components/atoms/test/Test';

function App() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Fetch les recettes depuis l'API
    // URL: `${import.meta.env.VITE_API_URL}/recipes`

    fetch('http://localhost:3000/recipes')
      .then((res) => res.json())
      .then((data) => {
        setRecipes(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Chargement...</p>;

  return (
    <div>
      <h1>Mes recettes</h1>
      <ul>
        {recipes.map((recipe) => (
          <li key={recipe.id}>{recipe.name}</li>
        ))}
      </ul>
      <Test />
    </div>
  );
}

export default App;
