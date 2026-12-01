import React from 'react';
import { useParams } from 'react-router-dom';
import api from '../../../services/api';
import { Page, State, FormCard, useLoad, rowsOf } from '../../../components/crud/Crud';

const useItem = (url) => useLoad(async () => {
  const list = rowsOf((await api.get(url)).data.data);
  return list;
}, [url]);

export function AccountEntryForm({ kind }) {
  const rev = kind === 'revenue';
  return (
    <Page title={rev ? 'Add Revenue' : 'Add Expenditure'} back="/office/accounts">
      <FormCard cancelTo="/office/accounts" submitLabel="Save Entry" onSubmit={(v) => api.post(`/office/accounts/${kind}`, v)}
        initial={{ date: new Date().toISOString().slice(0, 10) }}
        fields={[
          { name: 'category', label: 'Category', type: 'select', required: true, options: rev ? ['Fees', 'Donations', 'Grants', 'Other'] : ['Salary', 'Maintenance', 'Utilities', 'Supplies', 'Other'] },
          { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
          { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'reference_no', label: 'Reference no.' },
          { name: 'description', label: 'Description', type: 'textarea' }]} />
    </Page>
  );
}

export function FacilityEdit() {
  const { id } = useParams();
  const { data, loading, error } = useItem('/office/facilities');
  const item = (data || []).find((f) => String(f.id) === id);
  return (
    <Page title="Edit Facility" back="/office/facilities">
      <State loading={loading} error={error || (!item && !loading ? 'Facility not found.' : '')}>
        {item && <FormCard cancelTo="/office/facilities" submitLabel="Update Facility" onSubmit={(v) => api.put(`/office/facilities/${id}`, v)}
          initial={{ facility_name: item.facility_name, type: item.type, capacity: item.capacity, status: item.status, maintenance_schedule: item.maintenance_schedule }}
          fields={[{ name: 'facility_name', label: 'Facility name', required: true }, { name: 'type', label: 'Type', type: 'select', options: ['Sports', 'Library', 'Laboratory', 'Auditorium', 'Classroom', 'Other'] },
            { name: 'capacity', label: 'Capacity', type: 'number' }, { name: 'status', label: 'Status', type: 'select', options: ['Available', 'Under Maintenance', 'Unavailable'] },
            { name: 'maintenance_schedule', label: 'Next maintenance', type: 'date' }]} />}
      </State>
    </Page>
  );
}

export function HostelEdit() {
  const { id } = useParams();
  const { data, loading, error } = useItem('/office/hostels');
  const item = (data || []).find((h) => String(h.id) === id);
  return (
    <Page title="Edit Hostel" back="/office/hostel">
      <State loading={loading} error={error || (!item && !loading ? 'Hostel not found.' : '')}>
        {item && <FormCard cancelTo="/office/hostel" submitLabel="Update Hostel" onSubmit={(v) => api.put(`/office/hostels/${id}`, v)}
          initial={{ hostel_name: item.hostel_name, total_rooms: item.total_rooms, available_rooms: item.available_rooms, warden_name: item.warden_name, contact_number: item.contact_number, address: item.address }}
          fields={[{ name: 'hostel_name', label: 'Hostel name', required: true }, { name: 'warden_name', label: 'Warden' }, { name: 'total_rooms', label: 'Total rooms', type: 'number' },
            { name: 'available_rooms', label: 'Available rooms', type: 'number' }, { name: 'contact_number', label: 'Contact number' }, { name: 'address', label: 'Address', type: 'textarea' }]} />}
      </State>
    </Page>
  );
}
