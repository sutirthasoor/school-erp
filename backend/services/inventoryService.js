const { getSupabase } = require('../config/supabase');

class InventoryService {
  constructor() {
    this.supabase = getSupabase();
  }

  async getAllItems(filters = {}) {
    let query = this.supabase.from('inventory').select('*');

    if (filters.category) query = query.eq('category', filters.category);
    if (filters.search) {
      query = query.or(`item_name.ilike.%${filters.search}%,supplier.ilike.%${filters.search}%`);
    }
    if (filters.low_stock) {
      query = query.lt('quantity', supabase.raw('reorder_level'));
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;

    const totalValue = data.reduce((sum, item) => sum + item.total_value, 0);
    const lowStockCount = data.filter(item => item.quantity <= item.reorder_level).length;

    return {
      items: data,
      summary: {
        total_items: data.length,
        total_value: totalValue,
        low_stock_count: lowStockCount
      }
    };
  }

  async getItemById(id) {
    const { data, error } = await this.supabase
      .from('inventory')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async createItem(itemData) {
    const newItem = {
      ...itemData,
      total_value: itemData.quantity * itemData.unit_price,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await this.supabase
      .from('inventory')
      .insert([newItem])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateItem(id, updates) {
    if (updates.quantity && updates.unit_price) {
      updates.total_value = updates.quantity * updates.unit_price;
    }

    const { data, error } = await this.supabase
      .from('inventory')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteItem(id) {
    const { data, error } = await this.supabase
      .from('inventory')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateStock(id, quantity, operation = 'set') {
    const { data: item, error: getError } = await this.supabase
      .from('inventory')
      .select('*')
      .eq('id', id)
      .single();

    if (getError || !item) {
      throw new Error('Inventory item not found');
    }

    let newQuantity;
    switch (operation) {
      case 'add':
        newQuantity = item.quantity + quantity;
        break;
      case 'subtract':
        newQuantity = item.quantity - quantity;
        if (newQuantity < 0) {
          throw new Error('Insufficient stock');
        }
        break;
      default:
        newQuantity = quantity;
    }

    const updates = {
      quantity: newQuantity,
      total_value: newQuantity * item.unit_price,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await this.supabase
      .from('inventory')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getLowStockItems() {
    const { data, error } = await this.supabase
      .from('inventory')
      .select('*')
      .lt('quantity', supabase.raw('reorder_level'))
      .order('quantity', { ascending: true });

    if (error) throw error;
    return data;
  }

  async getInventoryStats() {
    const { data: items, error: itemsError } = await this.supabase
      .from('inventory')
      .select('*');

    if (itemsError) throw itemsError;

    const { data: categories } = await this.supabase
      .from('inventory')
      .select('category, count')
      .group('category');

    const totalValue = items.reduce((sum, item) => sum + item.total_value, 0);
    const lowStock = items.filter(item => item.quantity <= item.reorder_level);

    return {
      total_items: items.length,
      total_value: totalValue,
      low_stock_count: lowStock.length,
      categories: categories || [],
      items: items
    };
  }

  async getCategoryStats() {
    const { data: categories } = await this.supabase
      .from('inventory')
      .select('category, count, sum(quantity), sum(total_value)')
      .group('category');

    return categories || [];
  }

  async searchItems(searchTerm) {
    const { data, error } = await this.supabase
      .from('inventory')
      .select('*')
      .or(`item_name.ilike.%${searchTerm}%,category.ilike.%${searchTerm}%,supplier.ilike.%${searchTerm}%`)
      .order('item_name');

    if (error) throw error;
    return data;
  }

  async getItemsExpiringSoon(days = 30) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);

    const { data, error } = await this.supabase
      .from('inventory')
      .select('*')
      .not('expiry_date', 'is', null)
      .lte('expiry_date', expiryDate.toISOString().split('T')[0])
      .order('expiry_date', { ascending: true });

    if (error) throw error;
    return data;
  }

  async getSupplierList() {
    const { data, error } = await this.supabase
      .from('inventory')
      .select('supplier, count, sum(total_value)')
      .not('supplier', 'is', null)
      .group('supplier')
      .order('supplier');

    if (error) throw error;
    return data;
  }
}

module.exports = new InventoryService();