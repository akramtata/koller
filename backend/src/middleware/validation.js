const { validationResult } = require('express-validator');
const { AppError } = require('./errorHandler');

const validate = (rules) => {
  return async (req, res, next) => {
    // Apply validation rules
    for (const [field, ruleString] of Object.entries(rules)) {
      const ruleParts = ruleString.split('|');
      for (const rule of ruleParts) {
        if (rule === 'required' && !req.body[field]) {
          return next(new AppError(`${field} is required`, 400));
        }
        if (rule.startsWith('min:') && req.body[field]) {
          const min = parseInt(rule.split(':')[1]);
          if (typeof req.body[field] === 'string' && req.body[field].length < min) {
            return next(new AppError(`${field} must be at least ${min} characters`, 400));
          }
          if (typeof req.body[field] === 'number' && req.body[field] < min) {
            return next(new AppError(`${field} must be at least ${min}`, 400));
          }
        }
        if (rule.startsWith('max:') && req.body[field]) {
          const max = parseInt(rule.split(':')[1]);
          if (typeof req.body[field] === 'string' && req.body[field].length > max) {
            return next(new AppError(`${field} must not exceed ${max} characters`, 400));
          }
        }
        if (rule.startsWith('enum:') && req.body[field]) {
          const validValues = rule.split(':')[1].split(',');
          if (!validValues.includes(req.body[field])) {
            return next(new AppError(`${field} must be one of: ${validValues.join(', ')}`, 400));
          }
        }
        if (rule === 'integer' && req.body[field] && !Number.isInteger(Number(req.body[field]))) {
          return next(new AppError(`${field} must be an integer`, 400));
        }
        if (rule === 'string' && req.body[field] && typeof req.body[field] !== 'string') {
          return next(new AppError(`${field} must be a string`, 400));
        }
        if (rule === 'array' && req.body[field] && !Array.isArray(req.body[field])) {
          return next(new AppError(`${field} must be an array`, 400));
        }
        if (rule === 'object' && req.body[field] && typeof req.body[field] !== 'object') {
          return next(new AppError(`${field} must be an object`, 400));
        }
        if (rule === 'date' && req.body[field] && isNaN(Date.parse(req.body[field]))) {
          return next(new AppError(`${field} must be a valid date`, 400));
        }
      }
    }
    next();
  };
};

module.exports = { validate }; 