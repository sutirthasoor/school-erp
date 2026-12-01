// This file serves as a reference for the inventory data structure
const InventorySchema = {
  id: 'uuid',
  item_name: 'string',
  category: 'string',
  quantity: 'integer',
  unit_price: 'decimal',
  total_value: 'decimal',
  reorder_level: 'integer',
  supplier: 'string',
  purchase_date: 'date',
  expiry_date: 'date',
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

module.exports = InventorySchema;