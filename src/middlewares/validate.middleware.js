import { validationResult } from 'express-validator';

/**
 * Reads the results collected by express-validator chains and, if there are
 * errors, responds with 422 Unprocessable Entity before the request reaches
 * the controller. Place this after the validator arrays in any route definition.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const fields = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      error: { fields },
    });
  }

  next();
};

export default validate;
