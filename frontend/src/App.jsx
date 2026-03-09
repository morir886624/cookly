import './App.css';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/main-layout/MainLayout';
import HomePage from './pages/home-page/HomePage';
import LoginPage from './pages/login-page/LoginPage';
import ShoppingList from './pages/shopping-list/ShoppingList';
import RecipeDetails from './pages/recipe-details/RecipeDetails';
import { ToastContainer } from 'react-toastify';
import ForgotPassword from './pages/forgot-password/ForgotPassword';
import ResetPassword from './pages/reset-password/ResetPassword';
import VerifyEmail from './pages/verify-email/VerifyEmail';
import Profile from './pages/profile/Profile';
import MyRecipes from './pages/my-recipes/MyRecipes';
import MyFavorites from './pages/my-favorites/MyFavorites';
import Session from './pages/session/Session';
import ProtectedRoute from './routes/ProtectedRoute';
import UserManagement from './pages/user-management/UserManagement';
import AdministrationPage from './pages/administration-page/AdministrationPage';
import UpdateProfil from './pages/update-profil/UpdateProfil';
import IngredientsTagsManagement from './pages/ingredients-tags-management/IngredientsTagsManagement';
import RecipeCreate from './pages/recipe-create/RecipeCreate';
import MentionsLegales from './pages/mentions-legales/MentionsLegales';
import Rgpd from './pages/rgpd/Rgpd';
import Moderation from './pages/moderation/Moderation';
import useLoginStore from './stores/loginStore';
import { useEffect } from 'react';

/**
 *Application starting point
 *
 * @returns {JSX.element}
 */
function App() {
  const { initAuth } = useLoginStore();
  useEffect(() => {
    initAuth();
  }, [initAuth]);
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/shopping-list" element={<ShoppingList />} />
          <Route path="/recipes/:id" element={<RecipeDetails />} />
          <Route path="/session" element={<Session />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          {/* Legals */}
          <Route path="/mentions-legales" element={<MentionsLegales />} />
          <Route path="/rgpd" element={<Rgpd />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          {/* Protected routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profil-update"
            element={
              <ProtectedRoute>
                <UpdateProfil />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-recipes"
            element={
              <ProtectedRoute>
                <MyRecipes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recipes-creation"
            element={
              <ProtectedRoute>
                <RecipeCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recipes/:id/edit"
            element={
              <ProtectedRoute>
                <RecipeCreate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <MyFavorites />
              </ProtectedRoute>
            }
          />
          <Route
            path="/moderation"
            element={
              <ProtectedRoute>
                <Moderation />
              </ProtectedRoute>
            }
          />
          {/* Admin routes */}
          <Route
            path="/administration"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdministrationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-management"
            element={
              <ProtectedRoute requiredRole="admin">
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ingredients-tags-management"
            element={
              <ProtectedRoute requiredRole={'admin'}>
                <IngredientsTagsManagement />
              </ProtectedRoute>
            }
          />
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
