import React from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { Text, Card, Checkbox, Chip, Surface } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';

const GroceryListScreen: React.FC = () => {
  const route = useRoute();
  const { groceryList } = route.params as { groceryList: any };
  const [checkedItems, setCheckedItems] = React.useState<Set<string>>(new Set());

  const toggleItem = (itemKey: string) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(itemKey)) {
      newChecked.delete(itemKey);
    } else {
      newChecked.add(itemKey);
    }
    setCheckedItems(newChecked);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Grocery List</Text>
          <Text style={styles.subtitle}>Smart shopping list for your meal plan</Text>
        </View>

        {(groceryList.estimatedTotal || groceryList.estimatedCost) && (
          <Surface style={styles.costCard}>
            <Text style={styles.costLabel}>Estimated Total</Text>
            <Text style={styles.costValue}>
              {groceryList.estimatedTotal || `£${groceryList.estimatedCost?.toFixed(2)}`}
            </Text>
            <Text style={styles.costNote}>Based on typical UK supermarket prices</Text>
          </Surface>
        )}

        {groceryList.categories?.map((category: any, catIndex: number) => (
          <Card key={catIndex} style={styles.categoryCard}>
            <Card.Content>
              <Text style={styles.categoryTitle}>{category.name}</Text>
              {category.items.map((item: any, itemIndex: number) => {
                const itemKey = `${catIndex}-${itemIndex}`;
                const isChecked = checkedItems.has(itemKey);
                return (
                  <View key={itemIndex} style={styles.itemRow}>
                    <Checkbox status={isChecked ? 'checked' : 'unchecked'} onPress={() => toggleItem(itemKey)} />
                    <View style={[styles.itemContent, isChecked && styles.itemChecked]}>
                      <View style={styles.itemHeader}>
                        <Text style={[styles.itemName, isChecked && styles.itemTextChecked]}>
                          {item.name}
                        </Text>
                        {item.isPantryStaple && (
                          <Chip style={styles.pantryChip} compact textStyle={styles.pantryChipText}>
                            Pantry
                          </Chip>
                        )}
                      </View>
                      <View style={styles.itemDetailsRow}>
                        <Text style={[styles.itemQuantity, isChecked && styles.itemTextChecked]}>
                          {item.quantity}
                        </Text>
                        {item.estimatedPrice && (
                          <Text style={[styles.itemPrice, isChecked && styles.itemTextChecked]}>
                            {item.estimatedPrice}
                          </Text>
                        )}
                      </View>
                      {item.notes && (
                        <Text style={[styles.itemNotes, isChecked && styles.itemTextChecked]}>
                          {item.notes}
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </Card.Content>
          </Card>
        ))}

        {groceryList.shoppingTips && groceryList.shoppingTips.length > 0 && (
          <Card style={styles.tipsCard}>
            <Card.Content>
              <Text style={styles.tipsTitle}>Shopping Tips</Text>
              {groceryList.shoppingTips.map((tip: string, index: number) => (
                <View key={index} style={styles.tipRow}>
                  <Text style={styles.tipBullet}>💡</Text>
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  scrollView: { flex: 1 },
  header: { padding: 20, backgroundColor: '#8BC34A', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }, android: { elevation: 4 } }) },
  title: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#F1F8E9' },
  costCard: { margin: 16, padding: 16, borderRadius: 12, backgroundColor: '#FFF', alignItems: 'center', elevation: 2 },
  costLabel: { fontSize: 14, color: '#666', marginBottom: 4 },
  costValue: { fontSize: 32, fontWeight: 'bold', color: '#8BC34A', marginBottom: 4 },
  costNote: { fontSize: 11, color: '#999' },
  servingsInfo: { paddingHorizontal: 16, marginBottom: 8 },
  servingsChip: { alignSelf: 'center', backgroundColor: '#E8F5E9' },
  categoryCard: { marginHorizontal: 16, marginBottom: 12, borderRadius: 12, backgroundColor: '#FFF' },
  categoryTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  itemContent: { flex: 1, marginLeft: 8 },
  itemChecked: { opacity: 0.5 },
  itemHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  itemName: { fontSize: 15, fontWeight: '600', color: '#333', flex: 1 },
  itemTextChecked: { textDecorationLine: 'line-through', color: '#999' },
  itemDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  itemQuantity: { fontSize: 13, color: '#666', flex: 1 },
  itemPrice: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  itemNotes: { fontSize: 12, color: '#999', fontStyle: 'italic' },
  pantryChip: { backgroundColor: '#FFF3E0', marginLeft: 8 },
  pantryChipText: { fontSize: 10, color: '#FF9800' },
  tipsCard: { marginHorizontal: 16, marginBottom: 12, borderRadius: 12, backgroundColor: '#E3F2FD' },
  tipsTitle: { fontSize: 16, fontWeight: 'bold', color: '#1976D2', marginBottom: 12 },
  tipRow: { flexDirection: 'row', marginBottom: 10 },
  tipBullet: { fontSize: 16, marginRight: 8 },
  tipText: { fontSize: 14, color: '#333', flex: 1, lineHeight: 20 },
});

export default GroceryListScreen;
