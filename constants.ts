import { Category, InventoryItem } from './types';

export const STOCK_THRESHOLDS = {
  CRITICAL: 5,
  LOW: 10
};

export const DEFAULT_INVENTORY: InventoryItem[] = [
  {
    id: '1',
    name: 'Corned Beef (150g)',
    category: Category.FOOD,
    quantity: 4,
    price: 35.00,
    lastUpdated: Date.now()
  },
  {
    id: '2',
    name: 'Sardines (Spicy)',
    category: Category.FOOD,
    quantity: 12,
    price: 22.00,
    lastUpdated: Date.now()
  },
  {
    id: '3',
    name: 'Cola (1L)',
    category: Category.DRINK,
    quantity: 8,
    price: 45.00,
    lastUpdated: Date.now()
  },
  {
    id: '4',
    name: 'Laundry Soap Bar',
    category: Category.HOUSEHOLD,
    quantity: 20,
    price: 15.00,
    lastUpdated: Date.now()
  },
  {
    id: '5',
    name: 'Instant Coffee Sachet',
    category: Category.DRINK,
    quantity: 2,
    price: 8.00,
    lastUpdated: Date.now()
  }
];
