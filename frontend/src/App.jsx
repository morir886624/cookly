import './App.css';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/main-layout/MainLayout';
import HomePage from './pages/home-page/HomePage';
import LoginPage from './pages/login-page/LoginPage';
import ShoppingList from './pages/shopping-list/ShoppingList';
import RecipeDetailPage from './pages/recipe-details/RecipeDetails';
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/shopping-list" element={<ShoppingList />} />
          <Route path="/recipe/:id" element={<RecipeDetailPage />} />
        </Route>
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

export default App;
