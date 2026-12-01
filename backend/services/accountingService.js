const { getSupabase } = require('../config/supabase');

class AccountingService {
  constructor() {
    this.supabase = getSupabase();
  }

  // ============ ACCOUNTS (Revenue & Expenditure) ============
  
  async createAccount(accountData) {
    const { data, error } = await this.supabase
      .from('accounts')
      .insert([{
        ...accountData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getAccounts(filters = {}) {
    let query = this.supabase.from('accounts').select('*');

    if (filters.type) query = query.eq('account_type', filters.type);
    if (filters.from_date) query = query.gte('date', filters.from_date);
    if (filters.to_date) query = query.lte('date', filters.to_date);
    if (filters.category) query = query.eq('category', filters.category);

    const { data, error } = await query.order('date', { ascending: false });
    if (error) throw error;

    // Calculate totals
    const totalRevenue = data
      .filter(a => a.account_type === 'revenue')
      .reduce((sum, a) => sum + a.amount, 0);
    
    const totalExpenditure = data
      .filter(a => a.account_type === 'expenditure')
      .reduce((sum, a) => sum + a.amount, 0);

    return {
      transactions: data,
      summary: {
        total_revenue: totalRevenue,
        total_expenditure: totalExpenditure,
        balance: totalRevenue - totalExpenditure
      }
    };
  }

  async getFinancialReport(filters = {}) {
    let query = this.supabase.from('accounts').select('*');
    
    if (filters.year) {
      query = query.gte('date', `${filters.year}-01-01`).lte('date', `${filters.year}-12-31`);
    }
    if (filters.month && filters.year) {
      query = query.gte('date', `${filters.year}-${String(filters.month).padStart(2, '0')}-01`)
                   .lte('date', `${filters.year}-${String(filters.month).padStart(2, '0')}-31`);
    }

    const { data, error } = await query.order('date', { ascending: true });
    if (error) throw error;

    // Group by month
    const monthlyData = {};
    data.forEach(account => {
      const monthKey = account.date.substring(0, 7);
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { revenue: 0, expenditure: 0 };
      }
      if (account.account_type === 'revenue') {
        monthlyData[monthKey].revenue += account.amount;
      } else {
        monthlyData[monthKey].expenditure += account.amount;
      }
    });

    return {
      total: {
        revenue: data.filter(a => a.account_type === 'revenue').reduce((sum, a) => sum + a.amount, 0),
        expenditure: data.filter(a => a.account_type === 'expenditure').reduce((sum, a) => sum + a.amount, 0)
      },
      monthly: monthlyData,
      transactions: data
    };
  }

  // ============ FEE COLLECTIONS ============
  
  async createFeeCollection(feeData) {
    const { data, error } = await this.supabase
      .from('fee_collections')
      .insert([{
        ...feeData,
        status: feeData.status || 'pending',
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getFeeCollections(filters = {}) {
    let query = this.supabase
      .from('fee_collections')
      .select('*, students(name, roll_no, class)');

    if (filters.student_id) query = query.eq('student_id', filters.student_id);
    if (filters.status) query = query.eq('status', filters.status);
    if (filters.fee_type) query = query.eq('fee_type', filters.fee_type);
    if (filters.from_date) query = query.gte('due_date', filters.from_date);
    if (filters.to_date) query = query.lte('due_date', filters.to_date);

    const { data, error } = await query.order('due_date', { ascending: false });
    if (error) throw error;

    const totalDue = data.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0);
    const totalPaid = data.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);

    return {
      collections: data,
      summary: {
        total_due: totalDue,
        total_paid: totalPaid,
        total: totalDue + totalPaid,
        collection_rate: (totalPaid / (totalDue + totalPaid) * 100).toFixed(2)
      }
    };
  }

  async updateFeeStatus(id, status, paidDate = null) {
    const updates = {
      status,
      paid_date: status === 'paid' ? (paidDate || new Date().toISOString().split('T')[0]) : null
    };

    const { data, error } = await this.supabase
      .from('fee_collections')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getStudentFeeSummary(studentId) {
    const { data: fees } = await this.supabase
      .from('fee_collections')
      .select('*')
      .eq('student_id', studentId);

    const totalDue = fees?.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0) || 0;
    const totalPaid = fees?.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0) || 0;

    return {
      student_id: studentId,
      total_due: totalDue,
      total_paid: totalPaid,
      total: totalDue + totalPaid,
      pending_fees: fees?.filter(f => f.status === 'pending') || [],
      paid_fees: fees?.filter(f => f.status === 'paid') || []
    };
  }

  // ============ BILLS ============
  
  async createBill(billData) {
    // Generate bill number
    const { data: lastBill } = await this.supabase
      .from('bills')
      .select('bill_number')
      .order('created_at', { ascending: false })
      .limit(1);

    let billNumber = 'BILL001';
    if (lastBill && lastBill.length > 0) {
      const lastNum = parseInt(lastBill[0].bill_number.replace('BILL', ''));
      billNumber = `BILL${String(lastNum + 1).padStart(3, '0')}`;
    }

    const { data, error } = await this.supabase
      .from('bills')
      .insert([{
        ...billData,
        bill_number: billNumber,
        status: 'pending',
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getBills(filters = {}) {
    let query = this.supabase.from('bills').select('*');

    if (filters.status) query = query.eq('status', filters.status);
    if (filters.from_date) query = query.gte('due_date', filters.from_date);
    if (filters.to_date) query = query.lte('due_date', filters.to_date);
    if (filters.bill_type) query = query.eq('bill_type', filters.bill_type);

    const { data, error } = await query.order('due_date', { ascending: false });
    if (error) throw error;

    const totalPending = data.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.amount, 0);
    const totalPaid = data.filter(b => b.status === 'paid').reduce((sum, b) => sum + b.amount, 0);

    return {
      bills: data,
      summary: {
        total_pending: totalPending,
        total_paid: totalPaid,
        total: totalPending + totalPaid
      }
    };
  }

  async updateBillStatus(id, status) {
    const { data, error } = await this.supabase
      .from('bills')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ============ VOUCHERS ============
  
  async createVoucher(voucherData) {
    // Generate voucher number
    const { data: lastVoucher } = await this.supabase
      .from('vouchers')
      .select('voucher_number')
      .order('created_at', { ascending: false })
      .limit(1);

    let voucherNumber = 'VCH001';
    if (lastVoucher && lastVoucher.length > 0) {
      const lastNum = parseInt(lastVoucher[0].voucher_number.replace('VCH', ''));
      voucherNumber = `VCH${String(lastNum + 1).padStart(3, '0')}`;
    }

    const { data, error } = await this.supabase
      .from('vouchers')
      .insert([{
        ...voucherData,
        voucher_number: voucherNumber,
        date: voucherData.date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getVouchers(filters = {}) {
    let query = this.supabase.from('vouchers').select('*');

    if (filters.type) query = query.eq('type', filters.type);
    if (filters.from_date) query = query.gte('date', filters.from_date);
    if (filters.to_date) query = query.lte('date', filters.to_date);

    const { data, error } = await query.order('date', { ascending: false });
    if (error) throw error;

    return data;
  }

  // ============ LEDGERS ============
  
  async createLedger(ledgerData) {
    const { data, error } = await this.supabase
      .from('ledgers')
      .insert([{
        ...ledgerData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getLedgers(filters = {}) {
    let query = this.supabase.from('ledgers').select('*');

    if (filters.type) query = query.eq('type', filters.type);
    if (filters.parent_id) query = query.eq('parent_ledger_id', filters.parent_id);

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;

    const totalBalance = data.reduce((sum, l) => sum + l.balance, 0);

    return {
      ledgers: data,
      summary: {
        total_balance: totalBalance,
        count: data.length
      }
    };
  }

  async updateLedgerBalance(id, balance) {
    const { data, error } = await this.supabase
      .from('ledgers')
      .update({ 
        balance,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async createLedgerTransaction(transactionData) {
    const { data, error } = await this.supabase
      .from('ledger_transactions')
      .insert([{
        ...transactionData,
        transaction_date: transactionData.transaction_date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;

    // Update ledger balance
    const { data: ledger } = await this.supabase
      .from('ledgers')
      .select('balance')
      .eq('id', transactionData.ledger_id)
      .single();

    if (ledger) {
      const newBalance = transactionData.transaction_type === 'Debit' 
        ? ledger.balance + transactionData.amount
        : ledger.balance - transactionData.amount;
      
      await this.updateLedgerBalance(transactionData.ledger_id, newBalance);
    }

    return data;
  }

  async getLedgerTransactions(ledgerId, filters = {}) {
    let query = this.supabase
      .from('ledger_transactions')
      .select('*')
      .eq('ledger_id', ledgerId);

    if (filters.from_date) query = query.gte('transaction_date', filters.from_date);
    if (filters.to_date) query = query.lte('transaction_date', filters.to_date);

    const { data, error } = await query.order('transaction_date', { ascending: false });
    if (error) throw error;

    return data;
  }
}

module.exports = new AccountingService();