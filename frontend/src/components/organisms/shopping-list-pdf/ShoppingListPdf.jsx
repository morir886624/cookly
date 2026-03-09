import { formatQuantity } from '@/utils/formatting';
import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  brand: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#BF4904',
  },
  date: {
    fontSize: 9,
    color: '#666',
    marginTop: 4,
  },
  pageTitle: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 2,
  },
  summary: {
    fontSize: 9,
    color: '#666',
    marginBottom: 24,
  },
  category: {
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    paddingBottom: 4,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  checkbox: {
    width: 11,
    height: 11,
    borderWidth: 1,
    borderColor: '#555',
    marginRight: 10,
    flexShrink: 0,
  },
  itemName: {
    flex: 1,
  },
  itemQty: {
    color: '#444',
    marginLeft: 8,
  },
  recipesSection: {
    marginTop: 28,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  recipesTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 8,
  },
  recipeItem: {
    marginBottom: 4,
    color: '#444',
  },
});

const ShoppingListPdf = ({ categories, summary, recipes, date }) => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.brand}>Cookly</Text>
          <Text style={styles.date}>{date}</Text>
        </View>

        <Text style={styles.pageTitle}>Ma liste de courses</Text>
        <Text style={styles.summary}>
          Basée sur {summary.recipesCount} recette{summary.recipesCount > 1 ? 's' : ''} •{' '}
          {summary.totalItems} ingrédient{summary.totalItems > 1 ? 's' : ''}
        </Text>

        {categories.map((category) => (
          <View key={category.categoryId} style={styles.category}>
            <Text style={styles.categoryTitle}>{category.label}</Text>
            {category.items.map((item) => (
              <View key={item.id} style={styles.item}>
                <View style={styles.checkbox} />
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQty}>
                  {formatQuantity(item.totalQuantity)}
                  {item.unit ? ` ${item.unit}` : ''}
                </Text>
              </View>
            ))}
          </View>
        ))}

        {recipes.length > 0 && (
          <View style={styles.recipesSection}>
            <Text style={styles.recipesTitle}>Recettes utilisées</Text>
            {recipes.map((recipe) => (
              <Text key={recipe.id} style={styles.recipeItem}>
                • {recipe.title}
              </Text>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};

export default ShoppingListPdf;
