import { Router, Request, Response } from 'express';
import prisma from '../prisma';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { AuthRequest } from '../types';

export const warehouseRouter = Router();

warehouseRouter.post('/', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { name, location } = req.body;
  const warehouse = await prisma.warehouse.create({
    data: { name, location, createdById: req.user!.id },
  });
  res.json(warehouse);
});

warehouseRouter.post('/:warehouseId/assign-auditor', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { warehouseId } = req.params;
  const { auditorId } = req.body;
  const existing = await prisma.auditorWarehouse.findUnique({
    where: { userId_warehouseId: { userId: auditorId, warehouseId } },
  });
  if (existing) {
    return res.status(400).json({ message: 'Auditor already assigned to warehouse' });
  }
  const record = await prisma.auditorWarehouse.create({
    data: { userId: auditorId, warehouseId },
  });
  res.json(record);
});

warehouseRouter.get('/assigned', authenticate, authorize(['HUB_AUDITOR']), async (req: AuthRequest, res: Response) => {
  const auditorWarehouses = await prisma.auditorWarehouse.findMany({
    where: { userId: req.user!.id },
    include: { warehouse: true },
  });
  res.json(auditorWarehouses.map((assignment) => assignment.warehouse));
});

warehouseRouter.get('/', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const warehouses = await prisma.warehouse.findMany({
    include: {
      inventories: true,
      auditors: { include: { user: true } },
    },
  });
  res.json(warehouses);
});

warehouseRouter.get('/:warehouseId/inventory', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { warehouseId } = req.params;
  const inventory = await prisma.inventory.findMany({ where: { warehouseId } });
  res.json(inventory);
});

warehouseRouter.get('/:warehouseId/targets', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { warehouseId } = req.params;
  const inventories = await prisma.inventory.findMany({ where: { warehouseId } });
  const locations = Array.from(new Set(inventories.map((inventory) => inventory.shelfLocation).filter(Boolean)));
  const categories = Array.from(new Set(inventories.map((inventory) => (inventory as any).category || inventory.name).filter(Boolean)));
  res.json({ locations, categories });
});

warehouseRouter.post('/:warehouseId/inventory', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { warehouseId } = req.params;
  const { sku, name, quantity, shelfLocation } = req.body;
  const inventory = await prisma.inventory.create({
    data: { sku, name, quantity, shelfLocation, warehouseId },
  });
  res.json(inventory);
});

warehouseRouter.post('/:warehouseId/inventory/:inventoryId/approve-adjustment', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { warehouseId, inventoryId } = req.params;
  const { approvedQuantity, reason, auditTaskId } = req.body;
  if (approvedQuantity == null || !auditTaskId) {
    return res.status(400).json({ message: 'approvedQuantity and auditTaskId are required' });
  }
  const inventory = await prisma.inventory.findUnique({ where: { id: inventoryId } });
  if (!inventory || inventory.warehouseId !== warehouseId) {
    return res.status(404).json({ message: 'Inventory item not found for this warehouse' });
  }
  const task = await prisma.auditTask.findUnique({ where: { id: auditTaskId } });
  if (!task) {
    return res.status(404).json({ message: 'Audit task not found for adjustment log' });
  }
  const updated = await prisma.inventory.update({
    where: { id: inventoryId },
    data: { quantity: approvedQuantity },
  });
  await prisma.auditLog.create({
    data: {
      auditTaskId,
      userId: req.user!.id,
      action: 'INVENTORY_ADJUSTMENT_APPROVED',
      metadata: { inventoryId, approvedQuantity, reason },
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'] || null,
    },
  });
  res.json(updated);
});

warehouseRouter.delete('/:warehouseId', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { warehouseId } = req.params;
  const warehouse = await prisma.warehouse.findUnique({ where: { id: warehouseId } });
  if (!warehouse) {
    return res.status(404).json({ message: 'Warehouse not found' });
  }

  await prisma.$transaction([
    prisma.auditCount.deleteMany({ where: { auditSnapshot: { warehouseId } } }),
    prisma.auditLog.deleteMany({ where: { auditTask: { warehouseId } } }),
    prisma.auditSnapshot.deleteMany({ where: { warehouseId } }),
    prisma.auditTask.deleteMany({ where: { warehouseId } }),
    prisma.inventory.deleteMany({ where: { warehouseId } }),
    prisma.auditorWarehouse.deleteMany({ where: { warehouseId } }),
    prisma.warehouse.delete({ where: { id: warehouseId } }),
  ]);

  res.json({ message: 'Warehouse deleted successfully' });
});

warehouseRouter.delete('/:warehouseId/inventory/:inventoryId', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { warehouseId, inventoryId } = req.params;
  const inventory = await prisma.inventory.findUnique({ where: { id: inventoryId } });
  if (!inventory || inventory.warehouseId !== warehouseId) {
    return res.status(404).json({ message: 'Inventory item not found for this warehouse' });
  }

  await prisma.$transaction([
    prisma.auditCount.deleteMany({ where: { auditSnapshot: { inventoryId } } }),
    prisma.auditSnapshot.deleteMany({ where: { inventoryId } }),
    prisma.inventory.delete({ where: { id: inventoryId } }),
  ]);

  res.json({ message: 'Inventory item deleted successfully' });
});
