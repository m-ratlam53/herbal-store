export const requireXhrHeader = (req, res, next) => {
  if (req.headers['x-requested-with'] !== 'XMLHttpRequest') {
    res.status(403);
    throw new Error('Missing required request header');
  }
  next();
};
