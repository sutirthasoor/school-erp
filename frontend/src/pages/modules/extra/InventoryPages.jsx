import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import { formatDate } from '../../../utils/helpers';
import { Page, State, Card, Stat, Table, FormCard, useLoad, money, rowsOf, errMsg, btnCls, btnGhost } from '../../../components/crud/Crud';

const FIELDS = [
  { name: 'item_name', label: 'Item name', required: true }, { name: 'category', label: 'Category', type: 'select', options: ['Stationery', 'Furniture', 'Lab', 'Sports', 'Electronics', 'Cleaning', 'Other'] },
  { name: 'quantity', label: 'Quantity', type: 'number', required: true }, { name: 'unit_price', label: 'Unit price (₹)', type: 'number' },
  { name: 'reorder_level', label: 'Reorder level', type: 'number' }, { name: 'supplier', label: 'Supplier' },
  { name: 'purchase_date', label: 'Purchase date', type: 'date' }, { name: 'expiry_date', label: 'Expiry date', type: 'date' },
];
const withTotal = (v) => ({ ...v, total_value: Number(v.quantity || 0) * Number(v.unit_price || 0) });

export function InventoryList() {
  const low = useLocation().pathname.endsWith('/low');
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const { data, loading, error, reload } = useLoad(async () => rowsOf((await api.get(low ? '/inventory/low-stock' : '/inventory?limit=200')).data.data), [low]);

  const adjust = async (item, operation) => {
    const q = window.prompt(`${operation === 'add' ? 'Add' : 'Remove'} how many units of ${item.item_name}?`);
    if (!q || isNaN(q)) return;
    try { await api.patch(`/inventory/${item.id}/stock`, { quantity: Number(q), operation }); reload(); } catch (e) { toast.error(errMsg(e)); }
  };
  const del = async (item) => {
    if (!window.confirm(`Delete ${item.item_name}?`)) return;
    try { await api.delete(`/inventory/${item.id}`); reload(); } catch (e) { toast.error(errMsg(e)); }
  };
  const value = (data || []).reduce((a, i) => a + Number(i.total_value || i.quantity * i.unit_price || 0), 0);

  return (
    <Page title={low ? 'Low Stock' : 'Inventory'} back="/admin"
      actions={<><Link to={low ? '/admin/inventory' : '/admin/inventory/low'} className={btnGhost}>{low ? 'All items' : 'Low stock'}</Link>
        <button className={btnCls} onClick={() => setEditing('new')}>+ Add Item</button></>}>
      {editing && (
        <Card title={editing === 'new' ? 'New item' : `Edit ${editing.item_name}`}>
          <FormCard fields={FIELDS} initial={editing === 'new' ? { quantity: 0, reorder_level: 10 } : editing}
            submitLabel={editing === 'new' ? 'Add Item' : 'Update'} cancelTo={null}
            onSubmit={(v) => (editing === 'new' ? api.post('/inventory', withTotal(v)) : api.put(`/inventory/${editing.id}`, withTotal(v)))}
            onDone={() => { setEditing(null); reload(); }} />
          <button className="text-sm text-gray-500 mt-2" onClick={() => setEditing(null)}>Close</button>
        </Card>
      )}
      <State loading={loading} error={error}>
        <div className="grid grid-cols-2 gap-4 max-w-md"><Stat label={low ? 'Low-stock items' : 'Items'} value={data?.length || 0} /><Stat label="Stock value" value={money(value)} /></div>
        <Table rows={data} empty={low ? 'Nothing is running low. 🎉' : 'No inventory yet.'} columns={[
          { label: 'Item', key: 'item_name' }, { label: 'Category', key: 'category' },
          { label: 'Qty', render: (r) => <b className={r.quantity <= (r.reorder_level ?? 0) ? 'text-red-600' : ''}>{r.quantity}</b> },
          { label: 'Reorder at', key: 'reorder_level' }, { label: 'Unit price', render: (r) => money(r.unit_price) }, { label: 'Supplier', key: 'supplier' },
          { label: 'Purchased', render: (r) => formatDate(r.purchase_date) },
          { label: '', render: (r) => (
            <span className="flex gap-3 text-xs whitespace-nowrap">
              <button className="text-green-700" onClick={() => adjust(r, 'add')}>+ Stock</button>
              <button className="text-amber-700" onClick={() => adjust(r, 'subtract')}>− Stock</button>
              <button className="text-primary" onClick={() => setEditing(r)}>Edit</button>
              <button className="text-red-600" onClick={() => del(r)}>Delete</button>
            </span>) }]} />
      </State>
    </Page>
  );
}
