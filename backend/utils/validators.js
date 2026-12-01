const validators = {
  // Check if string is valid name
  isValidName: (name) => {
    return /^[a-zA-Z\s]{2,100}$/.test(name);
  },

  // Check if string is valid class
  isValidClass: (className) => {
    return /^[1-9]|1[0-2]$/.test(className);
  },

  // Check if date is not in future
  isValidDate: (date) => {
    const d = new Date(date);
    return d <= new Date();
  },

  // Check if date is within range
  isDateInRange: (date, start, end) => {
    const d = new Date(date);
    return d >= new Date(start) && d <= new Date(end);
  },

  // Validate roll number format
  isValidRollNo: (rollNo) => {
    return /^[1-9]|1[0-2]-\d{3}$/.test(rollNo);
  },

  // Validate teacher ID format
  isValidTeacherId: (id) => {
    return /^TCH\d{3}$/.test(id);
  },

  // Validate student ID format
  isValidStudentId: (id) => {
    return /^STU\d{3}$/.test(id);
  },

  // Validate parent ID format
  isValidParentId: (id) => {
    return /^PAR\d{3}$/.test(id);
  },

  // Validate bill number format
  isValidBillNumber: (number) => {
    return /^BILL\d{3}$/.test(number);
  },

  // Validate voucher number format
  isValidVoucherNumber: (number) => {
    return /^VCH\d{3}$/.test(number);
  },

  // Validate amount
  isValidAmount: (amount) => {
    return typeof amount === 'number' && amount >= 0;
  },

  // Validate percentage
  isValidPercentage: (value) => {
    return typeof value === 'number' && value >= 0 && value <= 100;
  },

  // Validate status
  isValidStatus: (status, validStatuses) => {
    return validStatuses.includes(status);
  },

  // Validate fee type
  isValidFeeType: (type) => {
    const validTypes = ['tuition', 'late', 'exam', 'fine', 'infrastructure'];
    return validTypes.includes(type);
  },

  // Validate account type
  isValidAccountType: (type) => {
    const validTypes = ['revenue', 'expenditure'];
    return validTypes.includes(type);
  },

  // Validate working status
  isValidWorkingStatus: (status) => {
    const validStatuses = ['working', 'non-working'];
    return validStatuses.includes(status);
  },

  // Validate school section
  isValidSchoolSection: (section) => {
    const validSections = ['Primary', 'Middle', 'High', 'Senior Secondary'];
    return validSections.includes(section);
  }
};

module.exports = validators;