import * as jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const jwtSecret = process.env.JWT_SECRET || 'change-me';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '8h';

export function signToken(payload: object) {
  return jwt.sign(payload, jwtSecret as jwt.Secret, { expiresIn: jwtExpiresIn as jwt.SignOptions['expiresIn'] });
}

export function verifyToken(token: string) {
  return jwt.verify(token, jwtSecret as jwt.Secret);
}
