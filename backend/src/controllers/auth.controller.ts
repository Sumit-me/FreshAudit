import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../prisma';
import { signToken } from '../utils/token';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { AuthRequest } from '../types';

export const authRouter = Router();

authRouter.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const token = signToken({ userId: user.id, role: user.role });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

authRouter.post('/create-auditor', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Email, password, and name are required' });
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(400).json({ message: 'Auditor email already exists' });
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, password: hashed, name, role: 'HUB_AUDITOR' } });
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

authRouter.get('/auditors', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const auditors = await prisma.user.findMany({ where: { role: 'HUB_AUDITOR' } });
  res.json(auditors.map((auditor) => ({ id: auditor.id, email: auditor.email, name: auditor.name })));
});

authRouter.delete('/auditors/:auditorId', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { auditorId } = req.params;
  const auditor = await prisma.user.findUnique({ where: { id: auditorId } });
  if (!auditor || auditor.role !== 'HUB_AUDITOR') {
    return res.status(404).json({ message: 'Auditor not found' });
  }

  await prisma.$transaction([
    prisma.auditCount.deleteMany({ where: { auditorId } }),
    prisma.auditLog.deleteMany({ where: { userId: auditorId } }),
    prisma.auditorWarehouse.deleteMany({ where: { userId: auditorId } }),
    prisma.user.delete({ where: { id: auditorId } }),
  ]);

  res.json({ message: 'Auditor deleted successfully' });
});

authRouter.post('/seed-admin', async (req: Request, res: Response) => {
  const { email, password, name } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, password: hashed, name, role: 'CENTRAL_ADMIN' } });
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});
