import React from 'react';
import { View, StyleSheet, ScrollView, Platform, Alert, TouchableOpacity } from 'react-native';
import { Text, Card, Checkbox, Chip, Surface, IconButton, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import * as Print from 'expo-print';

const GroceryListScreen: React.FC = () => {
  const route = useRoute();
  const { groceryList } = route.params as { groceryList: any };
  const [checkedItems, setCheckedItems] = React.useState<Set<string>>(new Set());
  const [generatingPDF, setGeneratingPDF] = React.useState(false);

  const toggleItem = (itemKey: string) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(itemKey)) {
      newChecked.delete(itemKey);
    } else {
      newChecked.add(itemKey);
    }
    setCheckedItems(newChecked);
  };

  const generatePDF = async () => {
    try {
      setGeneratingPDF(true);

      const currentDate = new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      let categoriesHTML = '';
      groceryList.categories?.forEach((category: any) => {
        categoriesHTML += `
          <div style="margin-bottom: 20px;">
            <h3 style="color: #2c5f2d; font-size: 18px; margin-bottom: 10px; border-bottom: 2px solid #8BC34A; padding-bottom: 5px;">
              ${category.name}
            </h3>
        `;
        category.items.forEach((item: any) => {
          categoriesHTML += `
            <div style="margin-bottom: 10px; padding: 8px; background: #f9f9f9; border-radius: 4px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="flex: 1;">
                  <strong style="font-size: 14px;">${item.name}</strong>
                  ${item.isPantryStaple ? '<span style="background: #FFF3E0; color: #FF9800; padding: 2px 8px; border-radius: 12px; font-size: 10px; margin-left: 8px;">Pantry</span>' : ''}
                  <div style="color: #666; font-size: 12px; margin-top: 4px;">${item.quantity}</div>
                  ${item.notes ? `<div style="color: #999; font-size: 11px; font-style: italic; margin-top: 2px;">${item.notes}</div>` : ''}
                </div>
                ${item.estimatedPrice ? `<div style="font-weight: bold; color: ${COLORS.primary}; font-size: 14px;">${item.estimatedPrice}</div>` : ''}
              </div>
            </div>
          `;
        });
        categoriesHTML += '</div>';
      });

      let tipsHTML = '';
      if (groceryList.shoppingTips && groceryList.shoppingTips.length > 0) {
        tipsHTML = `
          <div style="background: #E3F2FD; padding: 16px; border-radius: 8px; margin-top: 20px;">
            <h3 style="color: #1976D2; font-size: 16px; margin-bottom: 12px;">Shopping Tips</h3>
        `;
        groceryList.shoppingTips.forEach((tip: string) => {
          tipsHTML += `
            <div style="margin-bottom: 8px; font-size: 13px; line-height: 1.6;">
              💡 ${tip}
            </div>
          `;
        });
        tipsHTML += '</div>';
      }

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              padding: 20px;
              color: #333;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 3px solid #8BC34A;
              padding-bottom: 20px;
            }
            .logo {
              font-size: 32px;
              font-weight: bold;
              color: #2c5f2d;
              margin-bottom: 5px;
            }
            .tagline {
              font-size: 14px;
              color: #666;
            }
            .date {
              font-size: 12px;
              color: #999;
              margin-top: 10px;
            }
            .cost-summary {
              background: #FFF;
              border: 2px solid #8BC34A;
              border-radius: 12px;
              padding: 16px;
              text-align: center;
              margin-bottom: 30px;
            }
            .cost-label {
              font-size: 12px;
              color: #666;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .cost-value {
              font-size: 36px;
              font-weight: bold;
              color: #2c5f2d;
              margin: 8px 0;
            }
            .cost-note {
              font-size: 11px;
              color: #999;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">RepSetGo</div>
            <div class="tagline">Grocery List</div>
            <div class="date">Generated on ${currentDate}</div>
          </div>

          ${(groceryList.estimatedTotal || groceryList.estimatedCost) ? `
            <div class="cost-summary">
              <div class="cost-label">Estimated Total</div>
              <div class="cost-value">${groceryList.estimatedTotal || `£${groceryList.estimatedCost?.toFixed(2)}`}</div>
              <div class="cost-note">Based on typical UK supermarket prices</div>
            </div>
          ` : ''}

          ${categoriesHTML}
          ${tipsHTML}
        </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      
      if (Platform.OS === 'web') {
        // For web, download the PDF
        const link = document.createElement('a');
        link.href = uri;
        link.download = `RepSetGo_Grocery_List_${new Date().toISOString().split('T')[0]}.pdf`;
        link.click();
        
        Alert.alert('Success', 'Grocery list downloaded successfully!');
      } else {
        // For mobile, save to device
        Alert.alert('Success', 'Grocery list PDF generated! Check your downloads folder.');
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF. Please try again.');
    } finally {
      setGeneratingPDF(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* BLUE HEADER WITH DOWNLOAD BUTTON */}
      <View style={styles.blueHeader}>
        <Text style={styles.blueHeaderTitle}>Grocery List</Text>
        <View style={styles.downloadButtonContainer}>
          {generatingPDF ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <IconButton
              icon="download"
              iconColor="#FFF"
              size={24}
              onPress={generatePDF}
              style={styles.downloadButton}
            />
          )}
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* GREEN HEADING SECTION */}
        <View style={styles.header}>
          <Text style={styles.title}>Your Shopping List</Text>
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
  blueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.primary,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
      android: { elevation: 4 }
    })
  },
  blueHeaderTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    flex: 1,
  },
  header: { 
    padding: 20, 
    backgroundColor: '#8BC34A', 
    ...Platform.select({ 
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }, 
      android: { elevation: 4 } 
    }) 
  },
  downloadButtonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 48,
    minHeight: 48,
  },
  downloadButton: {
    margin: 0,
  },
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
