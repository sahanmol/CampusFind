import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes - requires valid JWT
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'campus_find_super_secret_jwt_key_2026_xyz'
      );

      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        res.status(401);
        throw new Error('User associated with this token no longer exists.');
      }

      next();
    } catch (error) {
      res.status(401);
      next(new Error('Not authorized, token failed or expired.'));
    }
  } else {
    res.status(401);
    next(new Error('Not authorized, no token provided.'));
  }
};

// Optional auth - attaches user if token is present, continues if not
export const optionalAuth = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'campus_find_super_secret_jwt_key_2026_xyz'
      );
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // Token invalid or expired, continue as guest
      req.user = null;
    }
  }
  next();
};
