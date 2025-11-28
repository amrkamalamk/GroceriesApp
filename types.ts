export interface GroceryItem {
  id: string;
  name: string;
  count: number;
  price: number;
  weight: number;
}

export interface SummaryStats {
  totalItems: number;
  totalCost: number;
  totalWeight: number;
}
