import React, { useState } from 'react';
import { parseShoppingList } from '../services/geminiService';
import { GroceryItem } from '../types';

interface SmartAddProps {
  onItemsParsed: (items: Partial<GroceryItem>[]) => void;
}

const SmartAdd: React.FC<SmartAddProps> = ({ onItemsParsed }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSmartAdd = async () => {
    if (!input.trim()) return;
    
    setLoading(true);
    setError(null);
    try {
      const items = await parseShoppingList(input);
      onItemsParsed(items);
      setInput('');
    } catch (err) {
      setError('Failed to process. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100 mb-8 shadow-sm">
      <div className="flex items-start gap-3 mb-3">
        <div className="p-2 bg-indigo-600 rounded-lg text-white">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
          </svg>
        </div>
        <div>
          <h3 className="font-bold text-gray-800 text-lg">Smart Import with AI</h3>
          <p className="text-gray-500 text-sm">Paste your list or type naturally (e.g., "5 apples, 2 lbs of steak at $15/lb, and a gallon of milk")</p>
        </div>
      </div>
      
      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste your grocery list here..."
          className="w-full p-4 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[80px] text-gray-700 bg-white"
          disabled={loading}
        />
        <div className="absolute bottom-3 right-3">
          <button
            onClick={handleSmartAdd}
            disabled={loading || !input.trim()}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium text-white transition-all
              ${loading || !input.trim() 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'}`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              'Parse List'
            )}
          </button>
        </div>
      </div>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  );
};

export default SmartAdd;
