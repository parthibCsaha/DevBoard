import ApiError from "../utils/ApiError.js";

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body:   req.body,
    params: req.params,
    query:  req.query,
  });

  if (!result.success) {
    const errors = result.error.errors.map((e) => ({
      field:   e.path.slice(1).join("."), 
      message: e.message,
    }));
    return next(new ApiError(422, "Validation failed", errors));
  }

  req.body = result.data.body ?? req.body;
  next();
};

export default validate;