export enum Category {
  FOOD = 'Food',
  DRINK = 'Drink',
  HOUSEHOLD = 'Household',
  OTHER = 'Other'
}

export interface InventoryItem {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  price: number;
  lastUpdated: number;
}

export enum StockStatus {
  CRITICAL = 'CRITICAL', // < 5
  LOW = 'LOW',           // < 10
  GOOD = 'GOOD'          // >= 10
}

export interface GeminiInsightResult {
  analysis: string;
  priorityRestock: string[];
  salesTip: string;
}
