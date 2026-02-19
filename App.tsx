import React, { useState, useEffect, useMemo } from 'react';
import { InventoryItem, GeminiInsightResult, Category } from './types';
import { getInventory, saveInventory } from './services/storageService';
import { analyzeInventoryWithGemini } from './services/geminiService';
import { StockBadge } from './components/StockBadge';
import { AddItemModal } from './components/AddItemModal';
import { AiInsightModal } from './components/AiInsightModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Store, 
  Sparkles, 
  RotateCcw,
  BarChart3
} from 'lucide-react';
import { STOCK_THRESHOLDS } from './constants';

const App: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  
  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  // AI State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<GeminiInsightResult | null>(null);

  // Load initial data
  useEffect(() => {
    const loaded = getInventory();
    setItems(loaded);
  }, []);

  // Save on change
  useEffect(() => {
    saveInventory(items);
  }, [items]);

  // Helper for generating IDs compatible with older phones
  const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  const handleAddItem = (newItem: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    const item: InventoryItem = {
      ...newItem,
      id: generateId(),
      lastUpdated: Date.now()
    };
    setItems(prev => [item, ...prev]);
  };

  const handleQuickSale = (id: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === id && item.quantity > 0) {
        return { ...item, quantity: item.quantity - 1, lastUpdated: Date.now() };
      }
      return item;
    }));
  };

  const handleRestockOne = (id: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: item.quantity + 1, lastUpdated: Date.now() };
      }
      return item;
    }));
  };

  // Step 1: Trigger the modal
  const handleDeleteClick = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  // Step 2: Actually delete after confirmation
  const confirmDelete = () => {
    if (itemToDelete) {
      setItems(prev => prev.filter(i => i.id !== itemToDelete));
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const handleAnalyze = async () => {
    setIsAiModalOpen(true);
    setAiLoading(true);
    const result = await analyzeInventoryWithGemini(items);
    setAiResult(result);
    setAiLoading(false);
  };

  // Derived state for filtering
  const filteredItems = useMemo(() => {
    return items.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, searchTerm]);

  // Stats
  const lowStockCount = items.filter(i => i.quantity < STOCK_THRESHOLDS.LOW).length;
  const criticalCount = items.filter(i => i.quantity < STOCK_THRESHOLDS.CRITICAL).length;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-10">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-30 pt-safe-top">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-2 rounded-lg shadow-sm">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">Sari-Sari</h1>
              <p className="text-xs text-gray-500">Smart Store</p>
            </div>
          </div>
          
          <button 
            onClick={handleAnalyze}
            className="flex items-center space-x-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-3 py-2 rounded-full text-sm font-medium shadow-md hover:shadow-lg transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">AI Insights</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Total Items</p>
            <p className="text-2xl font-bold text-gray-900">{items.length}</p>
          </div>
          <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Low Stock</p>
            <p className={`text-2xl font-bold ${lowStockCount > 0 ? 'text-amber-600' : 'text-gray-900'}`}>{lowStockCount}</p>
          </div>
          <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Critical</p>
            <p className={`text-2xl font-bold ${criticalCount > 0 ? 'text-red-600' : 'text-gray-900'}`}>{criticalCount}</p>
          </div>
          <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 flex items-center justify-center md:justify-start">
             <button 
              onClick={() => setIsAddModalOpen(true)}
              className="w-full h-full flex flex-col items-center justify-center text-blue-600 hover:bg-blue-50 rounded-lg transition-colors py-2"
             >
                <Plus className="w-5 h-5 mb-1" />
                <span className="text-xs font-bold">ADD NEW</span>
             </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 transition duration-150 ease-in-out sm:text-sm shadow-sm"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Inventory List (Desktop: Table, Mobile: Cards) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[300px]">
            {filteredItems.length === 0 ? (
                <div className="p-8 text-center text-gray-500 flex flex-col items-center justify-center h-full">
                    <BarChart3 className="w-12 h-12 mb-3 text-gray-300" />
                    <p>No items found.</p>
                </div>
            ) : (
                <>
                {/* Desktop View */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredItems.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">{item.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                    {item.category}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                <StockBadge quantity={item.quantity} />
                                <div className="text-sm text-gray-500 mt-1">{item.quantity} units</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                                ₱{item.price.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                <button 
                                    onClick={() => handleQuickSale(item.id)}
                                    disabled={item.quantity === 0}
                                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                    title="Sell 1 Unit"
                                >
                                    Sell 1
                                </button>
                                <button 
                                    onClick={() => handleRestockOne(item.id)}
                                    className="inline-flex items-center p-1 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
                                    title="Add 1 Unit"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => handleDeleteClick(item.id)}
                                    className="inline-flex items-center p-1 border border-transparent text-xs font-medium rounded-md text-red-600 hover:bg-red-50 focus:outline-none"
                                    title="Delete Item"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>

                {/* Mobile View */}
                <div className="md:hidden divide-y divide-gray-200">
                    {filteredItems.map((item) => (
                        <div key={item.id} className="p-4 space-y-3 active:bg-gray-50 transition-colors">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-base font-bold text-gray-900">{item.name}</h3>
                                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{item.category}</span>
                                </div>
                                <div className="text-right">
                                    <p className="text-base font-bold text-gray-900">₱{item.price.toFixed(2)}</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center justify-between pt-1">
                                <div className="flex items-center space-x-2">
                                    <StockBadge quantity={item.quantity} />
                                    <span className="text-xs text-gray-500">({item.quantity} left)</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button 
                                        onClick={() => handleRestockOne(item.id)}
                                        className="p-2 text-blue-600 bg-blue-50 rounded-lg active:bg-blue-100 border border-blue-100"
                                    >
                                        <RotateCcw className="w-5 h-5" />
                                    </button>
                                    <button 
                                        onClick={() => handleQuickSale(item.id)}
                                        disabled={item.quantity === 0}
                                        className="flex items-center space-x-1 bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md active:bg-green-700 active:scale-95 transition-transform disabled:bg-gray-300 disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100"
                                    >
                                        <Minus className="w-5 h-5" />
                                        <span>SELL</span>
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteClick(item.id)}
                                        className="p-3 text-gray-400 hover:text-red-500 active:text-red-600"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                </>
            )}
        </div>
      </main>

      {/* Floating Action Button for Mobile Add */}
      <button
        onClick={() => setIsAddModalOpen(true)}
        className="md:hidden fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-xl shadow-blue-200 active:bg-blue-700 active:scale-95 transition-all z-40 flex items-center justify-center"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Modals */}
      <AddItemModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddItem}
      />
      
      <AiInsightModal 
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        isLoading={aiLoading}
        data={aiResult}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Item"
        message="Are you sure you want to remove this item from your inventory? This action cannot be undone."
      />
    </div>
  );
};

export default App;