import PageHeader from '@/components/molecules/page-header/PageHeader';
import styles from './ShoppingList.module.css';
const ShoppingList = () => {
  return (
    <div className={styles.shoppinglist}>
      <PageHeader />
    </div>
  );
};

export default ShoppingList;
