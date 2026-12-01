const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.stack);

  // Default error
  let error = { ...err };
  error.message = err.message;

  // Mongoose-like error handling for Supabase
  if (err.code === '23505') {
    const message = 'Duplicate entry found';
    error = { message, status: 400 };
  }

  if (err.code === '23503') {
    const message = 'Foreign key constraint violation';
    error = { message, status: 400 };
  }

  if (err.code === '42703') {
    const message = 'Invalid field in query';
    error = { message, status: 400 };
  }

  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      details: err.details || null
    })
  });
};

const notFound = (req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.status = 404;
  next(error);
};

module.exports = {
  errorHandler,
  notFound
};