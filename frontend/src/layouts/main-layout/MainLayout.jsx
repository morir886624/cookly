import { Outlet } from 'react-router-dom';
import styles from './MainLayout.module.css';
import Navbar from './navbar/Navbar';
import Footer from './footer/Footer';

const MainLayout = () => {
  return (
    <div className={styles['app-container']}>
      <Navbar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
