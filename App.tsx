import React, { useState, useEffect, useCallback } from 'react';
import { GroceryItem } from './types';
import GroceryRow from './components/GroceryRow';
import SmartAdd from './components/SmartAdd';

const generateId = () => Math.random().toString(36).substr(2, 9);

const createEmptyItem = (): GroceryItem => ({
  id: generateId(),
  name: '',
  count: 0,
  price: 0,
  weight: 0
});

const INITIAL_ROW_COUNT = 20;
const STORAGE_KEY = 'groceries_app_data_v1';

const App: React.FC = () => {
  // Initialize state from local storage or default to empty rows
  const [items, setItems] = useState<GroceryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load items from storage", e);
    }
    return Array.from({ length: INITIAL_ROW_COUNT }, createEmptyItem);
  });
  
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  // Save to local storage whenever items change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Handle PWA install prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleItemChange = useCallback((id: string, field: keyof GroceryItem, value: string | number) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  }, []);

  const handleDelete = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleAddRow = () => {
    setItems(prev => [...prev, createEmptyItem()]);
  };

  const handleSmartImport = (importedItems: Partial<GroceryItem>[]) => {
    setItems(prev => {
      const newItems = [...prev];
      let importIndex = 0;
      
      // Try to fill empty rows first
      for (let i = 0; i < newItems.length; i++) {
        if (importIndex >= importedItems.length) break;
        
        // Use row if name is empty
        if (!newItems[i].name) {
          const imp = importedItems[importIndex];
          newItems[i] = {
            ...newItems[i],
            name: imp.name || 'Unknown Item',
            count: imp.count || 1,
            price: imp.price || 0,
            weight: imp.weight || 0
          };
          importIndex++;
        }
      }

      // If we still have imported items left, append them
      while (importIndex < importedItems.length) {
        const imp = importedItems[importIndex];
        newItems.push({
          id: generateId(),
          name: imp.name || 'Unknown Item',
          count: imp.count || 1,
          price: imp.price || 0,
          weight: imp.weight || 0
        });
        importIndex++;
      }
      
      return newItems;
    });
  };

  const clearAll = () => {
    if (window.confirm("Are you sure you want to clear the entire list?")) {
      setItems(Array.from({ length: INITIAL_ROW_COUNT }, createEmptyItem));
    }
  };

  // Calculations
  const totalItems = items.reduce((acc, item) => acc + (item.count || 0), 0);
  const totalCost = items.reduce((acc, item) => acc + ((item.count || 0) * (item.price || 0)), 0);
  const totalWeight = items.reduce((acc, item) => acc + ((item.count || 0) * (item.weight || 0)), 0);

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800 pb-32">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-5 2h10"/>
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">GroceriesApp</h1>
          </div>
          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                onClick={handleInstallClick}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Install App
              </button>
            )}
            <button 
              onClick={clearAll}
              className="text-sm text-red-600 hover:text-red-700 font-medium px-3 py-1 rounded hover:bg-red-50 transition-colors"
            >
              Clear List
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        
        <SmartAdd onItemsParsed={handleSmartImport} />

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Scrollable Container for Table */}
          <div className="overflow-x-auto">
            <div className="min-w-[900px]">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 bg-gray-50 p-3 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider items-center">
                <div className="col-span-3">Item Name</div>
                <div className="col-span-1 text-center">Qty</div>
                <div className="col-span-2 text-right">Unit Price</div>
                <div className="col-span-2 text-right">Unit Weight</div>
                <div className="col-span-2 text-right">Total Price</div>
                <div className="col-span-1 text-right">Total Wgt</div>
                <div className="col-span-1 text-center">Actions</div>
              </div>

              {/* Rows */}
              <div className="divide-y divide-gray-100">
                {items.map((item, index) => (
                  <GroceryRow 
                    key={item.id} 
                    index={index} 
                    item={item} 
                    onChange={handleItemChange} 
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <button 
              onClick={handleAddRow}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-gray-300 hover:border-indigo-400 hover:text-indigo-600 text-gray-700 font-medium rounded-lg transition-all shadow-sm hover:shadow"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add Row
            </button>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Summary */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex gap-8 text-sm text-gray-600 items-center">
              <div className="flex flex-col">
                <span className="text-xs uppercase font-semibold text-gray-400">Total Items</span>
                <span className="text-xl font-bold text-gray-900">{totalItems}</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-xs uppercase font-semibold text-gray-400">Total Weight</span>
                 <span className="text-xl font-bold text-gray-900">{totalWeight.toFixed(2)} <span className="text-sm font-normal text-gray-400">units</span></span>
              </div>
              <div className="hidden md:flex items-center gap-1.5 text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded ml-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Auto-saved
              </div>
            </div>
            
            <div className="flex items-center gap-4 bg-gray-100 px-6 py-3 rounded-xl">
              <span className="text-sm uppercase font-bold text-gray-500">Est. Total</span>
              <span className="text-3xl font-bold text-indigo-600">${totalCost.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;