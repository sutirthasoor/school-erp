const { getSupabase } = require('../config/supabase');

const accountingController = {
  // ============ ACCOUNTS (Revenue & Expenditure) ============
  
  // Create account entry
  createAccount: async (req, res) => {
    try {
      const supabase = getSupabase();
      const accountData = {
        ...req.body,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('accounts')
        .insert([accountData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Account entry created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get all accounts
  getAccounts: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { type, from_date, to_date } = req.query;
      
      let query = supabase.from('accounts').select('*');

      if (type) query = query.eq('account_type', type);
      if (from_date) query = query.gte('date', from_date);
      if (to_date) query = query.lte('date', to_date);

      const { data, error } = await query.order('date', { ascending: false });

      if (error) throw error;

      // Calculate totals
      const totalRevenue = data
        .filter(a => a.account_type === 'revenue')
        .reduce((sum, a) => sum + a.amount, 0);
      
      const totalExpenditure = data
        .filter(a => a.account_type === 'expenditure')
        .reduce((sum, a) => sum + a.amount, 0);

      res.status(200).json({
        success: true,
        data,
        summary: {
          total_revenue: totalRevenue,
          total_expenditure: totalExpenditure,
          balance: totalRevenue - totalExpenditure
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get financial report
  getFinancialReport: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { year, month } = req.query;
      
      let query = supabase.from('accounts').select('*');
      
      if (year) {
        query = query.gte('date', `${year}-01-01`).lte('date', `${year}-12-31`);
      }
      if (month && year) {
        query = query.gte('date', `${year}-${month}-01`).lte('date', `${year}-${month}-31`);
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

      res.status(200).json({
        success: true,
        data: {
          total: {
            revenue: data.filter(a => a.account_type === 'revenue').reduce((sum, a) => sum + a.amount, 0),
            expenditure: data.filter(a => a.account_type === 'expenditure').reduce((sum, a) => sum + a.amount, 0)
          },
          monthly: monthlyData,
          transactions: data
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // ============ FEE COLLECTIONS ============
  
  // Create fee collection
  createFeeCollection: async (req, res) => {
    try {
      const supabase = getSupabase();
      const feeData = {
        ...req.body,
        status: req.body.status || 'pending',
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('fee_collections')
        .insert([feeData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Fee collection created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get fee collections
  getFeeCollections: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { student_id, status, fee_type } = req.query;
      
      let query = supabase
        .from('fee_collections')
        .select('*, students(name, roll_no, class)');

      if (student_id) query = query.eq('student_id', student_id);
      if (status) query = query.eq('status', status);
      if (fee_type) query = query.eq('fee_type', fee_type);

      const { data, error } = await query.order('due_date', { ascending: false });

      if (error) throw error;

      // Calculate summary
      const totalDue = data.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0);
      const totalPaid = data.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);

      res.status(200).json({
        success: true,
        data,
        summary: {
          total_due: totalDue,
          total_paid: totalPaid,
          total: totalDue + totalPaid
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update fee status
  updateFeeStatus: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      const { status, paid_date } = req.body;

      const updates = {
        status,
        paid_date: status === 'paid' ? (paid_date || new Date().toISOString().split('T')[0]) : null
      };

      const { data, error } = await supabase
        .from('fee_collections')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Fee record not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Fee status updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // ============ BILLS ============
  
  // Create bill
  createBill: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      // Generate bill number
      const { data: lastBill } = await supabase
        .from('bills')
        .select('bill_number')
        .order('created_at', { ascending: false })
        .limit(1);

      let billNumber = 'BILL001';
      if (lastBill && lastBill.length > 0) {
        const lastNum = parseInt(lastBill[0].bill_number.replace('BILL', ''));
        billNumber = `BILL${String(lastNum + 1).padStart(3, '0')}`;
      }

      const billData = {
        ...req.body,
        bill_number: billNumber,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('bills')
        .insert([billData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Bill created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get bills
  getBills: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { status, from_date, to_date } = req.query;
      
      let query = supabase.from('bills').select('*');

      if (status) query = query.eq('status', status);
      if (from_date) query = query.gte('due_date', from_date);
      if (to_date) query = query.lte('due_date', to_date);

      const { data, error } = await query.order('due_date', { ascending: false });

      if (error) throw error;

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

  // Update bill status
  updateBillStatus: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      const { status } = req.body;

      const { data, error } = await supabase
        .from('bills')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Bill not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Bill status updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // ============ VOUCHERS ============
  
  // Create voucher
  createVoucher: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      // Generate voucher number
      const { data: lastVoucher } = await supabase
        .from('vouchers')
        .select('voucher_number')
        .order('created_at', { ascending: false })
        .limit(1);

      let voucherNumber = 'VCH001';
      if (lastVoucher && lastVoucher.length > 0) {
        const lastNum = parseInt(lastVoucher[0].voucher_number.replace('VCH', ''));
        voucherNumber = `VCH${String(lastNum + 1).padStart(3, '0')}`;
      }

      const voucherData = {
        ...req.body,
        voucher_number: voucherNumber,
        date: req.body.date || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('vouchers')
        .insert([voucherData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Voucher created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get vouchers
  getVouchers: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { type, from_date, to_date } = req.query;
      
      let query = supabase.from('vouchers').select('*');

      if (type) query = query.eq('type', type);
      if (from_date) query = query.gte('date', from_date);
      if (to_date) query = query.lte('date', to_date);

      const { data, error } = await query.order('date', { ascending: false });

      if (error) throw error;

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

  // ============ LEDGERS ============
  
  // Create ledger
  createLedger: async (req, res) => {
    try {
      const supabase = getSupabase();
      const ledgerData = {
        ...req.body,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('ledgers')
        .insert([ledgerData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Ledger created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get ledgers
  getLedgers: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { type } = req.query;
      
      let query = supabase.from('ledgers').select('*');

      if (type) query = query.eq('type', type);

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate total balance
      const totalBalance = data.reduce((sum, l) => sum + l.balance, 0);

      res.status(200).json({
        success: true,
        data,
        summary: {
          total_balance: totalBalance,
          count: data.length
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update ledger balance
  updateLedgerBalance: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      const { balance } = req.body;

      const { data, error } = await supabase
        .from('ledgers')
        .update({ balance })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Ledger not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Ledger balance updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = accountingController;