import React from 'react';
import { GroceryItem } from '../types';

interface GroceryRowProps {
  item: GroceryItem;
  index: number;
  onChange: (id: string, field: keyof GroceryItem, value: string | number) => void;
  onDelete: (id: string) => void;
}

const GroceryRow: React.FC<GroceryRowProps> = ({ item, index, onChange, onDelete }) => {
  const totalPrice = item.count * item.price;
  const totalWeight = item.count * item.weight;

  return (
    <div className={`grid grid-cols-12 gap-4 items-center p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
      
      {/* Item Name - 3 cols */}
      <div className="col-span-3">
        <input
          type="text"
          value={item.name}
          onChange={(e) => onChange(item.id, 'name', e.target.value)}
          placeholder="Item Name"
          className="w-full bg-transparent border-0 border-b border-transparent focus:border-indigo-500 focus:ring-0 px-2 py-1 text-gray-800 placeholder-gray-400 font-medium"
        />
      </div>

      {/* Count - 1 col */}
      <div className="col-span-1">
        <input
          type="number"
          min="0"
          value={item.count || ''}
          onChange={(e) => onChange(item.id, 'count', parseFloat(e.target.value) || 0)}
          className="w-full bg-transparent border rounded px-2 py-1 text-center focus:ring-1 focus:ring-indigo-500 border-gray-200 text-gray-700"
          placeholder="0"
        />
      </div>

      {/* Unit Price - 2 cols */}
      <div className="col-span-2">
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400">$</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={item.price || ''}
            onChange={(e) => onChange(item.id, 'price', parseFloat(e.target.value) || 0)}
            className="w-full bg-transparent border rounded pl-5 pr-1 py-1 text-right focus:ring-1 focus:ring-indigo-500 border-gray-200 text-gray-700"
            placeholder="0.00"
          />
        </div>
      </div>

      {/* Unit Weight - 2 cols (Now always visible) */}
      <div className="col-span-2">
        <div className="relative">
          <input
            type="number"
            min="0"
            step="0.01"
            value={item.weight || ''}
            onChange={(e) => onChange(item.id, 'weight', parseFloat(e.target.value) || 0)}
            className="w-full bg-transparent border rounded px-2 py-1 text-right focus:ring-1 focus:ring-indigo-500 border-gray-200 text-gray-700"
            placeholder="0.0"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none">lb/kg</span>
        </div>
      </div>

      {/* Total Price - 2 cols (Now always visible) */}
      <div className="col-span-2 text-right font-medium text-gray-800">
        ${totalPrice.toFixed(2)}
      </div>
      
      {/* Total Weight - 1 col (Now always visible) */}
      <div className="col-span-1 text-right text-gray-600 font-medium">
        {totalWeight > 0 ? totalWeight.toFixed(2) : '-'}
      </div>

      {/* Actions - 1 col */}
      <div className="col-span-1 flex justify-center">
        <button 
          onClick={() => onDelete(item.id)}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          title="Clear Row"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18"/>
            <path d="m6 6 12 12"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default GroceryRow;