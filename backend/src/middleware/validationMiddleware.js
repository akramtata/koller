const { AppError } = require('./errorHandler');

// Validate date range for analytics
exports.validateDateRange = (req, res, next) => {
  const { startDate, endDate } = req.query;

  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return next(new AppError('Invalid date format. Use YYYY-MM-DD format.', 400));
    }

    if (start > end) {
      return next(new AppError('Start date must be before end date.', 400));
    }

    // Limit date range to 1 year
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    if (start < oneYearAgo) {
      return next(new AppError('Date range cannot exceed 1 year.', 400));
    }
  }

  next();
}; 