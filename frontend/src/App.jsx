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

/**
 *Application starting point
 *
 * @returns {JSX.element}
 */
function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          {/* Flow principal */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/shopping-list" element={<ShoppingList />} />
          <Route path="/recipes/:id" element={<RecipeDetails />} />
          <Route path="/session" element={<Session />} />
          {/* Authentification */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route
            path="/reset-password"
            element={
              <ProtectedRoute>
                <ResetPassword />
              </ProtectedRoute>
            }
          />
          {/* Profile */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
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
            path="/favorites"
            element={
              <ProtectedRoute>
                <MyFavorites />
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
            path="/administration"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdministrationPage />
              </ProtectedRoute>
            }
          />
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-recipes" element={<MyRecipes />} />
          <Route path="/favorites" element={<MyFavorites />} />
          <Route path="/profil-update" element={<UpdateProfil />} />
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
