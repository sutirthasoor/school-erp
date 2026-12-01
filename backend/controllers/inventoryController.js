const { getSupabase } = require('../config/supabase');

const inventoryController = {
  // Get all inventory items
  getAllItems: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { page = 1, limit = 10, category, search } = req.query;
      
      let query = supabase
        .from('inventory')
        .select('*', { count: 'exact' });

      if (category) query = query.eq('category', category);
      if (search) {
        query = query.or(`item_name.ilike.%${search}%,supplier.ilike.%${search}%`);
      }

      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to).order('created_at', { ascending: false });

      const { data, error, count } = await query;

      if (error) throw error;

      // Calculate total inventory value
      const totalValue = data.reduce((sum, item) => sum + item.total_value, 0);

      res.status(200).json({
        success: true,
        data,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        },
        summary: {
          total_items: count,
          total_value: totalValue,
          low_stock_count: data.filter(item => item.quantity <= item.reorder_level).length
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get item by ID
  getItemById: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Inventory item not found'
        });
      }

      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Create new item
  createItem: async (req, res) => {
    try {
      const supabase = getSupabase();
      const itemData = {
        ...req.body,
        total_value: req.body.quantity * req.body.unit_price,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('inventory')
        .insert([itemData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Inventory item created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update item
  updateItem: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data: existing, error: checkError } = await supabase
        .from('inventory')
        .select('id')
        .eq('id', id)
        .single();

      if (checkError || !existing) {
        return res.status(404).json({
          success: false,
          message: 'Inventory item not found'
        });
      }

      const updates = {
        ...req.body,
        updated_at: new Date().toISOString()
      };

      if (updates.quantity && updates.unit_price) {
        updates.total_value = updates.quantity * updates.unit_price;
      }

      const { data, error } = await supabase
        .from('inventory')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.status(200).json({
        success: true,
        message: 'Inventory item updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Delete item
  deleteItem: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('inventory')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Inventory item not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Inventory item deleted successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update stock quantity
  updateStock: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      const { quantity, operation = 'set' } = req.body;

      const { data: item, error: getError } = await supabase
        .from('inventory')
        .select('*')
        .eq('id', id)
        .single();

      if (getError || !item) {
        return res.status(404).json({
          success: false,
          message: 'Inventory item not found'
        });
      }

      let newQuantity;
      switch (operation) {
        case 'add':
          newQuantity = item.quantity + quantity;
          break;
        case 'subtract':
          newQuantity = item.quantity - quantity;
          if (newQuantity < 0) {
            return res.status(400).json({
              success: false,
              message: 'Insufficient stock'
            });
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

      const { data, error } = await supabase
        .from('inventory')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.status(200).json({
        success: true,
        message: 'Stock updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get low stock items
  getLowStockItems: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .lt('quantity', supabase.raw('reorder_level'))
        .order('quantity', { ascending: true });

      if (error) throw error;

      res.status(200).json({
        success: true,
        data,
        count: data.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get inventory statistics
  getInventoryStats: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      const { data: items, error: itemsError } = await supabase
        .from('inventory')
        .select('*');

      if (itemsError) throw itemsError;

      const { data: categories } = await supabase
        .from('inventory')
        .select('category, count')
        .group('category');

      const totalValue = items.reduce((sum, item) => sum + item.total_value, 0);
      const lowStock = items.filter(item => item.quantity <= item.reorder_level);

      res.status(200).json({
        success: true,
        data: {
          total_items: items.length,
          total_value: totalValue,
          low_stock_count: lowStock.length,
          categories: categories || [],
          items: items
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = inventoryController;