// This file serves as a reference for the accounting data structures

// Accounts Schema (Revenue & Expenditure)
const AccountsSchema = {
  id: 'uuid',
  account_type: 'string', // revenue, expenditure
  category: 'string', // Salary, Maintenance, Fees, etc.
  amount: 'decimal',
  description: 'text',
  date: 'date',
  reference_no: 'string',
  created_at: 'timestamp'
};

// Fee Collections Schema
const FeeCollectionsSchema = {
  id: 'uuid',
  student_id: 'uuid', // References students table
  fee_type: 'string', // tuition, late, exam, fine, infrastructure
  amount: 'decimal',
  due_date: 'date',
  paid_date: 'date',
  status: 'string', // pending, paid, overdue, cancelled
  payment_method: 'string', // Cash, Bank Transfer, Online, Cheque
  transaction_id: 'string',
  created_at: 'timestamp'
};

// Bills Schema
const BillsSchema = {
  id: 'uuid',
  bill_number: 'string', // BILL001
  bill_type: 'string', // Purchase, Service, Utility, etc.
  amount: 'decimal',
  description: 'text',
  due_date: 'date',
  status: 'string', // pending, paid, overdue, cancelled
  vendor_name: 'string',
  bill_date: 'date',
  created_at: 'timestamp'
};

// Vouchers Schema
const VouchersSchema = {
  id: 'uuid',
  voucher_number: 'string', // VCH001
  type: 'string', // receipt, payment, contra
  amount: 'decimal',
  description: 'text',
  date: 'date',
  account_id: 'uuid', // References accounts table
  created_at: 'timestamp'
};

// Ledgers Schema
const LedgersSchema = {
  id: 'uuid',
  ledger_name: 'string',
  type: 'string', // Asset, Liability, Income, Expense, Equity
  balance: 'decimal',
  parent_ledger_id: 'uuid', // For hierarchical ledgers
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

// Ledger Transactions Schema
const LedgerTransactionsSchema = {
  id: 'uuid',
  ledger_id: 'uuid', // References ledgers table
  transaction_type: 'string', // Debit, Credit
  amount: 'decimal',
  description: 'text',
  transaction_date: 'date',
  reference_id: 'uuid', // References accounts or vouchers
  created_at: 'timestamp'
};

// Fee Structure Schema
const FeeStructureSchema = {
  id: 'uuid',
  class: 'string',
  fee_type: 'string', // tuition, exam, infrastructure, etc.
  amount: 'decimal',
  frequency: 'string', // Monthly, Quarterly, Annually
  academic_year: 'string',
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

module.exports = {
  AccountsSchema,
  FeeCollectionsSchema,
  BillsSchema,
  VouchersSchema,
  LedgersSchema,
  LedgerTransactionsSchema,
  FeeStructureSchema
};