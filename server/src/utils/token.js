import jwt from 'jsonwebtoken';

/** Sign a JWT carrying the user's id. */
export const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/** Verify a JWT and return its decoded payload (throws if invalid/expired). */
export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
