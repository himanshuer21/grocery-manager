'use client'

import React, { useState, useEffect } from 'react';
import { BarChart3, Package, ShoppingCart, Camera, Users, PieChart, Calendar, Settings, Bell, TrendingUp, AlertTriangle, Trash2, DollarSign, Plus, Search, X, Check } from 'lucide-react';

// Utility Functions
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const getDaysUntilExpiry = (expiryDate) => {
  const days = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
  return days;
};

const getExpiryStatus = (expiryDate) => {
  const days = getDaysUntilExpiry(expiryDate);
  if (days < 0) return { text: 'Expired', color: 'text-red-600', bg: 'bg-red-50' };
  if (days <= 3) return { text: `${days}d left`, color: 'text-orange-600', bg: 'bg-orange-50' };
  if (days <= 7) return { text: `${days}d left`, color: 'text-yellow-600', bg: 'bg-yellow-50' };
  return { text: `${days}d left`, color: 'text-green-600', bg: 'bg-green-50' };
};

// Reusable Components
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const variants = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };
  return (
    <button className={`px-4 py-2 rounded-lg font-medium transition-colors ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-medium text-black-700 mb-1">{label}</label>}
    <input 
      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
      {...props} 
      value={props.value || ''} 
    />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" {...props}>
      {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
  </div>
);

const Badge = ({ children, variant = 'default' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    success: 'bg-green-100 text-green-800',
  };
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${variants[variant]}`}>{children}</span>;
};

const Alert = ({ children, type = 'info' }) => {
  const types = {
    info: 'bg-blue-50 text-blue-800 border-blue-200',
    warning: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    danger: 'bg-red-50 text-red-800 border-red-200',
    success: 'bg-green-50 text-green-800 border-green-200',
  };
  return (
    <div className={`p-4 rounded-lg border ${types[type]} mb-4`}>
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-5 h-5" />
        <div>{children}</div>
      </div>
    </div>
  );
};


// Dashboard Page
const Dashboard = ({ inventory, expenses }) => {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const newAlerts = [];
    inventory.forEach(item => {
      if (item.quantity <= item.lowStockThreshold) {
        newAlerts.push({ type: 'warning', message: `${item.name} is running low (${item.quantity} ${item.unit})` });
      }
      const days = getDaysUntilExpiry(item.expiryDate);
      if (days <= 3 && days >= 0) {
        newAlerts.push({ type: 'danger', message: `${item.name} expires in ${days} days` });
      }
    });
    setAlerts(newAlerts);
  }, [inventory]);

  const stats = [
    { label: 'Total Items', value: inventory.length, icon: Package, color: 'blue' },
    { label: 'Low Stock', value: inventory.filter(i => i.quantity <= i.lowStockThreshold).length, icon: AlertTriangle, color: 'orange' },
    { label: 'Expiring Soon', value: inventory.filter(i => getDaysUntilExpiry(i.expiryDate) <= 7).length, icon: Calendar, color: 'red' },
    { label: 'Monthly Spend', value: '$' + expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2), icon: DollarSign, color: 'green' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your grocery inventory and expenses</p>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.slice(0, 3).map((alert, idx) => (
            <Alert key={idx} type={alert.type}>{alert.message}</Alert>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <Card key={idx} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 bg-${stat.color}-100 rounded-lg`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Recent Inventory Items</h2>
        <div className="space-y-3">
          {inventory.slice(0, 5).map(item => {
            const expiryStatus = getExpiryStatus(item.expiryDate);
            return (
              <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-600">{item.category} • {item.quantity} {item.unit}</p>
                </div>
                <span className={`text-sm ${expiryStatus.color}`}>{expiryStatus.text}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

// Inventory Page
const Inventory = ({ onNavigate }) => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await fetch('/api/inventory?userId=demo-user');
      const data = await response.json();
      setInventory(data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        await fetch(`/api/inventory?id=${id}`, { method: 'DELETE' });
        setInventory(inventory.filter(item => item.id !== id));
      } catch (error) {
        console.error('Error deleting item:', error);
      }
    }
  };

  const categories = ['all', ...new Set(inventory.map(i => i.category))];

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <div className="text-center py-12">Loading inventory...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-600 mt-1">Manage your grocery items</p>
        </div>
        <Button onClick={() => onNavigate('add-item')}>
          <Plus className="w-5 h-5 mr-2 inline" />
          Add Item
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search items..."
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
            ))}
          </select>
        </div>
      </Card>

      {filteredInventory.length === 0 ? (
        <Card className="p-12 text-center">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No items yet</h3>
          <p className="text-gray-600 mb-4">Start by adding your first grocery item</p>
          <Button onClick={() => onNavigate('add-item')}>Add Your First Item</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredInventory.map(item => {
            const expiryStatus = getExpiryStatus(item.expiryDate);
            const isLowStock = item.quantity <= item.lowStockThreshold;
            return (
              <Card key={item.id} className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-bold">{item.name}</h3>
                    <Badge variant="default">{item.category}</Badge>
                  </div>
                  <button onClick={() => deleteItem(item.id)} className="text-red-600 hover:text-red-700">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantity:</span>
                    <span className={`font-medium ${isLowStock ? 'text-red-600' : ''}`}>
                      {item.quantity} {item.unit}
                      {isLowStock && <AlertTriangle className="w-4 h-4 inline ml-1" />}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expires:</span>
                    <span className={expiryStatus.color}>{expiryStatus.text}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price:</span>
                    <span className="font-medium">${item.price.toFixed(2)}</span>
                  </div>
                </div>
                <Button variant="secondary" className="w-full mt-3" onClick={() => onNavigate('edit-item', item)}>
                  Edit
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Add/Edit Item Page Component
const AddEditItem = ({ item, onNavigate, onSave }) => {
  const [formData, setFormData] = useState(item || {
    name: '',
    category: 'Dairy',
    quantity: '',
    unit: 'pcs',
    expiryDate: '',
    price: '',
    lowStockThreshold: '',
    barcode: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const method = item ? 'PUT' : 'POST';
      const body = {
        ...formData,
        userId: 'demo-user',
        ...(item && { id: item.id })
      };

      const response = await fetch('/api/inventory', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        onNavigate('inventory');
        if (onSave) onSave();
      }
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{item ? 'Edit' : 'Add'} Item</h1>
        <p className="text-gray-600 mt-1">Enter item details</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit}>
          <Input
            label="Item Name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
          />
          <Select
            label="Category"
            options={[
              { value: 'Dairy', label: 'Dairy' },
              { value: 'Meat', label: 'Meat' },
              { value: 'Produce', label: 'Produce' },
              { value: 'Bakery', label: 'Bakery' },
              { value: 'Pantry', label: 'Pantry' },
              { value: 'Frozen', label: 'Frozen' },
              { value: 'Beverages', label: 'Beverages' },
            ]}
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Quantity"
              type="number"
              step="0.01"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
              required
            />
            <Select
              label="Unit"
              options={[
                { value: 'pcs', label: 'Pieces' },
                { value: 'kg', label: 'Kilograms' },
                { value: 'g', label: 'Grams' },
                { value: 'L', label: 'Liters' },
                { value: 'ml', label: 'Milliliters' },
                { value: 'lb', label: 'Pounds' },
                { value: 'oz', label: 'Ounces' },
              ]}
              value={formData.unit}
              onChange={(e) => setFormData({...formData, unit: e.target.value})}
            />
          </div>
          <Input
            label="Expiry Date"
            type="date"
            value={formData.expiryDate}
            onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
            required
          />
          <Input
            label="Price ($)"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => setFormData({...formData, price: e.target.value})}
            required
          />
          <Input
            label="Low Stock Threshold"
            type="number"
            step="0.01"
            value={formData.lowStockThreshold}
            onChange={(e) => setFormData({...formData, lowStockThreshold: e.target.value})}
            required
          />
          <Input
            label="Barcode (Optional)"
            type="text"
            value={formData.barcode}
            onChange={(e) => setFormData({...formData, barcode: e.target.value})}
          />
          <div className="flex gap-3">
            <Button type="submit" className="flex-1" disabled={saving}>
              {saving ? 'Saving...' : 'Save Item'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => onNavigate('inventory')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

// Shopping List Page Component
const ShoppingList = () => {
  const [shoppingList, setShoppingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    itemName: '',
    quantity: '',
    unit: 'pcs',
    priority: 'normal',
    estimatedPrice: '',
    notes: ''
  });

  useEffect(() => {
    fetchShoppingList();
  }, []);

  const fetchShoppingList = async (autoGenerate = false) => {
    setLoading(true);
    try {
      const url = `/api/shopping-list?userId=demo-user${autoGenerate ? '&autoGenerate=true' : ''}`;
      const response = await fetch(url);
      const data = await response.json();
      setShoppingList(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching shopping list:', error);
      setShoppingList([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = async (id, checked) => {
    try {
      const item = shoppingList.find(i => i.id === id);
      await fetch('/api/shopping-list', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, checked: !checked })
      });
      
      setShoppingList(list => 
        list.map(item => item.id === id ? { ...item, checked: !checked } : item)
      );
    } catch (error) {
      console.error('Error toggling item:', error);
    }
  };

  const deleteItem = async (id) => {
    try {
      await fetch(`/api/shopping-list?id=${id}`, { method: 'DELETE' });
      setShoppingList(list => list.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const clearChecked = async () => {
    if (!confirm('Clear all checked items?')) return;
    
    try {
      await fetch('/api/shopping-list?clearChecked=true&userId=demo-user', { 
        method: 'DELETE' 
      });
      setShoppingList(list => list.filter(item => !item.checked));
    } catch (error) {
      console.error('Error clearing checked items:', error);
    }
  };

  const addItem = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/shopping-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          ...formData
        })
      });
      
      const newItem = await response.json();
      setShoppingList([newItem, ...shoppingList]);
      setFormData({
        itemName: '',
        quantity: '',
        unit: 'pcs',
        priority: 'normal',
        estimatedPrice: '',
        notes: ''
      });
      setShowAddForm(false);
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  const total = shoppingList
    .filter(item => !item.checked)
    .reduce((sum, item) => sum + (item.estimatedPrice || 0), 0);

  const uncheckedCount = shoppingList.filter(i => !i.checked).length;
  const checkedCount = shoppingList.filter(i => i.checked).length;

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'normal': return 'text-blue-600 bg-blue-50';
      case 'low': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getReasonText = (reason) => {
    switch(reason) {
      case 'low_stock': return '📦 Low Stock';
      case 'expiring': return '⏰ Expiring Soon';
      case 'meal_plan': return '🍽️ Meal Plan';
      case 'manual': return '✏️ Manual';
      default: return '';
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading shopping list...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shopping List</h1>
          <p className="text-gray-600 mt-1">
            {uncheckedCount} items to buy • {checkedCount} checked
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => fetchShoppingList(true)}>
            <TrendingUp className="w-5 h-5 mr-2 inline" />
            Auto-Generate
          </Button>
          <Button onClick={() => setShowAddForm(true)}>
            <Plus className="w-5 h-5 mr-2 inline" />
            Add Item
          </Button>
        </div>
      </div>

      {shoppingList.length === 0 ? (
        <Card className="p-12 text-center">
          <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No items yet</h3>
          <p className="text-gray-600 mb-4">
            Click "Auto-Generate" to create a list from your inventory or add items manually
          </p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => fetchShoppingList(true)}>
              <TrendingUp className="w-5 h-5 mr-2 inline" />
              Auto-Generate List
            </Button>
            <Button variant="secondary" onClick={() => setShowAddForm(true)}>
              <Plus className="w-5 h-5 mr-2 inline" />
              Add Manually
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {showAddForm && (
            <Card className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Add Item</h2>
                <button onClick={() => setShowAddForm(false)} className="text-gray-600 hover:text-gray-900">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={addItem}>
                <Input
                  label="Item Name"
                  value={formData.itemName}
                  onChange={(e) => setFormData({...formData, itemName: e.target.value})}
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Quantity"
                    type="number"
                    step="0.01"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    required
                  />
                  <Select
                    label="Unit"
                    options={[
                      { value: 'pcs', label: 'Pieces' },
                      { value: 'kg', label: 'Kilograms' },
                      { value: 'g', label: 'Grams' },
                      { value: 'L', label: 'Liters' },
                      { value: 'ml', label: 'Milliliters' },
                    ]}
                    value={formData.unit}
                    onChange={(e) => setFormData({...formData, unit: e.target.value})}
                  />
                </div>
                <Select
                  label="Priority"
                  options={[
                    { value: 'low', label: 'Low' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'high', label: 'High' },
                  ]}
                  value={formData.priority}
                  onChange={(e) => setFormData({...formData, priority: e.target.value})}
                />
                <Input
                  label="Estimated Price (Optional)"
                  type="number"
                  step="0.01"
                  value={formData.estimatedPrice}
                  onChange={(e) => setFormData({...formData, estimatedPrice: e.target.value})}
                />
                <Input
                  label="Notes (Optional)"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
                <div className="flex gap-3">
                  <Button type="submit" className="flex-1">Add to List</Button>
                  <Button type="button" variant="secondary" onClick={() => setShowAddForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Items to Buy</h2>
                  {checkedCount > 0 && (
                    <Button variant="secondary" onClick={clearChecked}>
                      Clear Checked ({checkedCount})
                    </Button>
                  )}
                </div>
                <div className="space-y-3">
                  {shoppingList.map(item => (
                    <div 
                      key={item.id} 
                      className={`flex items-center gap-3 p-4 rounded-lg border transition-all ${
                        item.checked ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => toggleItem(item.id, item.checked)}
                        className="w-5 h-5 text-blue-600 rounded"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className={`font-medium ${item.checked ? 'line-through text-gray-400' : ''}`}>
                            {item.itemName}
                          </p>
                          <span className={`px-2 py-0.5 rounded text-xs ${getPriorityColor(item.priority)}`}>
                            {item.priority}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <span>{item.quantity} {item.unit}</span>
                          {item.reason && <span>{getReasonText(item.reason)}</span>}
                          {item.estimatedPrice && (
                            <span className="font-medium">${item.estimatedPrice.toFixed(2)}</span>
                          )}
                        </div>
                        {item.notes && (
                          <p className="text-sm text-gray-500 mt-1">{item.notes}</p>
                        )}
                      </div>
                      <button 
                        onClick={() => deleteItem(item.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Summary</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Items:</span>
                    <span className="font-bold">{shoppingList.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">To Buy:</span>
                    <span className="font-bold text-blue-600">{uncheckedCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Checked:</span>
                    <span className="font-bold text-green-600">{checkedCount}</span>
                  </div>
                  <div className="pt-3 border-t">
                    <div className="flex justify-between">
                      <span className="font-bold">Estimated Total:</span>
                      <span className="text-2xl font-bold text-blue-600">
                        ${total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
                <div className="space-y-2">
                  <Button 
                    variant="secondary" 
                    className="w-full"
                    onClick={() => fetchShoppingList(true)}
                  >
                    🔄 Refresh from Inventory
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="w-full"
                    onClick={() => setShowAddForm(true)}
                  >
                    ➕ Add Manual Item
                  </Button>
                  {checkedCount > 0 && (
                    <Button 
                      variant="danger" 
                      className="w-full"
                      onClick={clearChecked}
                    >
                      🗑️ Clear Checked Items
                    </Button>
                  )}
                </div>
              </Card>

              <Card className="p-6 bg-blue-50 border-blue-200">
                <h3 className="font-bold mb-2">💡 Pro Tip</h3>
                <p className="text-sm text-gray-700">
                  Use "Auto-Generate" to automatically add low stock and expiring items from your inventory!
                </p>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Main App Component
export default function Home() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedItem, setSelectedItem] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invRes, expRes] = await Promise.all([
        fetch('/api/inventory?userId=demo-user'),
        fetch('/api/expenses?userId=demo-user'),
      ]);
      
      const invData = await invRes.json();
      const expData = await expRes.json();
      
      setInventory(invData);
      setExpenses(expData);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const navigate = (page, data = null) => {
    setCurrentPage(page);
    setSelectedItem(data);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'shopping-list', label: 'Shopping', icon: ShoppingCart },
    { id: 'expenses', label: 'Expenses', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: PieChart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard inventory={inventory} expenses={expenses} />;
      case 'inventory':
        return <Inventory onNavigate={navigate} />;
      case 'add-item':
        return <AddEditItem onNavigate={navigate} onSave={fetchData} />;
      case 'edit-item':
        return <AddEditItem item={selectedItem} onNavigate={navigate} onSave={fetchData} />;
      case 'shopping-list':
        return <ShoppingList />;
      default:
        return (
          <Card className="p-12 text-center">
            <h2 className="text-2xl font-bold mb-2">Coming Soon</h2>
            <p className="text-gray-600">This feature is under development</p>
          </Card>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Grocery Manager</h1>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-gray-600 hover:text-gray-900">
                <Bell className="w-6 h-6" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full"></span>
              </button>
              <div className="text-right hidden md:block">
                <p className="text-sm font-medium">Demo User</p>
                <p className="text-xs text-gray-600">demo@example.com</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <nav className="bg-white border-b border-gray-200 md:hidden overflow-x-auto">
        <div className="flex gap-2 px-4 py-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                currentPage === item.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Desktop Layout */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="hidden md:block w-64 flex-shrink-0">
            <Card className="p-4 sticky top-24">
              <nav className="space-y-2">
                {navItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      currentPage === item.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>
            </Card>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {renderPage()}
          </main>
        </div>
      </div>
    </div>
  );
}