import styles from './ShoppingList.module.css';
import FormGroup from '@/components/molecules/form-group/FormGroup';
const ShoppingList = () => {
  return (
    <div className={styles.shoppinglist}>
      {/* EXAMPLE content - Replace with your actual component JSX */}
      <h1>ShoppingList</h1>
      <FormGroup
        id="password"
        label="Mot de passe"
        type="password"
        helper="12 charac minni"
        required
        showPasswordReset={true}
        error="Erreur !"
      />
    </div>
  );
};

export default ShoppingList;
