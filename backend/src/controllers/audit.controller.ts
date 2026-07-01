import { Router, Request, Response } from 'express';
import prisma from '../prisma';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { AuthRequest } from '../types';

export const auditRouter = Router();

auditRouter.post('/', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { name, description, warehouseId, targetLocations = [], targetCategories = [] } = req.body;
  const taskKey = `AUDIT-${Date.now()}`;
  const auditTask = await prisma.auditTask.create({
    data: {
      taskKey,
      warehouseId,
      name,
      description,
      targetLocations,
      targetCategories,
      createdById: req.user!.id,
    },
  });
  res.json(auditTask);
});

auditRouter.post('/:auditTaskId/snapshot', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { auditTaskId } = req.params;
  const auditTask = await prisma.auditTask.findUnique({ where: { id: auditTaskId }, include: { warehouse: true } });
  if (!auditTask) {
    return res.status(404).json({ message: 'Audit task not found' });
  }
  if (auditTask.snapshotCreated) {
    return res.status(400).json({ message: 'Snapshot already created' });
  }
  const inventories = await prisma.inventory.findMany({ where: { warehouseId: auditTask.warehouseId } });
  const snapshotCreates = inventories.map((inventory) => ({
    auditTaskId,
    warehouseId: inventory.warehouseId,
    inventoryId: inventory.id,
    itemSku: inventory.sku,
    itemName: inventory.name,
    shelfLocation: inventory.shelfLocation,
    snapshotQuantity: inventory.quantity,
  }));
  await prisma.auditSnapshot.createMany({ data: snapshotCreates });
  const updatedTask = await prisma.auditTask.update({
    where: { id: auditTaskId },
    data: { snapshotCreated: true, snapshotAt: new Date(), status: 'ACTIVE' },
  });
  res.json({ auditTask: updatedTask, snapshotCount: snapshotCreates.length });
});

auditRouter.get('/', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const audits = await prisma.auditTask.findMany({
    include: { warehouse: true, createdBy: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(audits.map((audit) => ({
    id: audit.id,
    taskKey: audit.taskKey,
    name: audit.name,
    status: audit.status,
    warehouseId: audit.warehouseId,
    warehouseName: audit.warehouse.name,
    snapshotCreated: audit.snapshotCreated,
    snapshotAt: audit.snapshotAt,
    createdBy: audit.createdBy.name,
    createdAt: audit.createdAt,
  })));
});

auditRouter.get('/assigned', authenticate, authorize(['HUB_AUDITOR']), async (req: AuthRequest, res: Response) => {
  const auditorWarehouses = await prisma.auditorWarehouse.findMany({ where: { userId: req.user!.id } });
  const warehouseIds = auditorWarehouses.map((assignment) => assignment.warehouseId);
  const audits = await prisma.auditTask.findMany({
    where: { warehouseId: { in: warehouseIds }, status: 'ACTIVE' },
  });
  res.json(audits);
});

auditRouter.get('/:auditTaskId/snapshots', authenticate, authorize(['CENTRAL_ADMIN']), async (req: AuthRequest, res: Response) => {
  const { auditTaskId } = req.params;
  const snapshots = await prisma.auditSnapshot.findMany({
    where: { auditTaskId },
    include: { warehouse: true, inventory: true },
  });

  res.json(snapshots.map((snapshot) => ({
    id: snapshot.id,
    auditTaskId: snapshot.auditTaskId,
    warehouseId: snapshot.warehouseId,
    warehouseName: snapshot.warehouse.name,
    inventoryId: snapshot.inventoryId,
    itemSku: snapshot.itemSku,
    itemName: snapshot.itemName,
    shelfLocation: snapshot.shelfLocation,
    snapshotQuantity: snapshot.snapshotQuantity,
    createdAt: snapshot.createdAt,
  })));
});

auditRouter.post('/:auditTaskId/start', authenticate, authorize(['HUB_AUDITOR']), async (req: AuthRequest, res: Response) => {
  const { auditTaskId } = req.params;
  const { warehouseId } = req.body;
  const assigned = await prisma.auditorWarehouse.findUnique({ where: { userId_warehouseId: { userId: req.user!.id, warehouseId } } });
  if (!assigned) {
    return res.status(403).json({ message: 'Auditor not assigned to this warehouse' });
  }
  const snapshots = await prisma.auditSnapshot.findMany({ where: { auditTaskId, warehouseId } });
  res.json({ auditTaskId, warehouseId, snapshotCount: snapshots.length });
});

auditRouter.get('/:auditTaskId/locations', authenticate, authorize(['HUB_AUDITOR']), async (req: AuthRequest, res: Response) => {
  const { auditTaskId } = req.params;
  const warehouseId = String(req.query.warehouseId || '').trim();
  if (!warehouseId) {
    return res.status(400).json({ message: 'warehouseId is required' });
  }

  const assigned = await prisma.auditorWarehouse.findUnique({ where: { userId_warehouseId: { userId: req.user!.id, warehouseId } } });
  if (!assigned) {
    return res.status(403).json({ message: 'Auditor not assigned to this warehouse' });
  }

  const auditTask = await prisma.auditTask.findUnique({ where: { id: auditTaskId } });
  if (!auditTask) {
    return res.status(404).json({ message: 'Audit task not found' });
  }
  if (auditTask.status !== 'ACTIVE') {
    return res.status(400).json({ message: 'Audit is not active. No further changes are allowed.' });
  }

  const snapshots = await prisma.auditSnapshot.findMany({
    where: { auditTaskId, warehouseId },
    select: { shelfLocation: true },
  });

  const shelfLocations = Array.from(new Set(snapshots.map((snapshot) => snapshot.shelfLocation)));
  res.json({ shelfLocations });
});

auditRouter.post('/:auditTaskId/scan-location', authenticate, authorize(['HUB_AUDITOR']), async (req: AuthRequest, res: Response) => {
  const { auditTaskId } = req.params;
  const { shelfLocation, warehouseId } = req.body;
  const normalizedShelfLocation = String(shelfLocation || '').trim();

  const auditTask = await prisma.auditTask.findUnique({ where: { id: auditTaskId } });
  if (!auditTask) {
    return res.status(404).json({ message: 'Audit task not found' });
  }
  if (auditTask.status !== 'ACTIVE') {
    return res.status(400).json({ message: 'Audit is not active. No further changes are allowed.' });
  }

  const snapshots = await prisma.auditSnapshot.findMany({
    where: {
      auditTaskId,
      warehouseId,
      shelfLocation: { equals: normalizedShelfLocation, mode: 'insensitive' },
    },
  });

  if (!snapshots.length) {
    return res.status(404).json({ message: 'Shelf location not found in audit snapshot' });
  }
  await prisma.auditLog.create({
    data: {
      auditTaskId,
      userId: req.user!.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: normalizedShelfLocation },
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'] || null,
    },
  });
  res.json({ shelfLocation: normalizedShelfLocation, items: snapshots.map((snapshot) => ({ itemSku: snapshot.itemSku, itemName: snapshot.itemName })) });
});

auditRouter.post('/:auditTaskId/scan-sku', authenticate, authorize(['HUB_AUDITOR']), async (req: AuthRequest, res: Response) => {
  const { auditTaskId } = req.params;
  const { itemSku, shelfLocation, warehouseId } = req.body;
  const normalizedShelfLocation = String(shelfLocation || '').trim();
  const normalizedItemSku = String(itemSku || '').trim();

  const auditTask = await prisma.auditTask.findUnique({ where: { id: auditTaskId } });
  if (!auditTask) {
    return res.status(404).json({ message: 'Audit task not found' });
  }
  if (auditTask.status !== 'ACTIVE') {
    return res.status(400).json({ message: 'Audit is not active. No further changes are allowed.' });
  }

  const snapshot = await prisma.auditSnapshot.findFirst({
    where: {
      auditTaskId,
      warehouseId,
      shelfLocation: { equals: normalizedShelfLocation, mode: 'insensitive' },
      itemSku: { equals: normalizedItemSku, mode: 'insensitive' },
    },
  });
  if (!snapshot) {
    return res.status(404).json({ message: 'SKU not found for this location' });
  }
  await prisma.auditLog.create({
    data: {
      auditTaskId,
      userId: req.user!.id,
      action: 'SKU_SCAN',
      metadata: { itemSku, shelfLocation },
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'] || null,
    },
  });
  res.json({ itemSku, itemName: snapshot.itemName, auditSnapshotId: snapshot.id });
});

auditRouter.post('/:auditTaskId/submit-count', authenticate, authorize(['HUB_AUDITOR']), async (req: AuthRequest, res: Response) => {
  const { auditTaskId } = req.params;
  const { auditSnapshotId, auditedQuantity } = req.body;
  const snapshot = await prisma.auditSnapshot.findUnique({
    where: { id: auditSnapshotId },
    include: { auditTask: true, counts: true },
  });

  if (!snapshot || snapshot.auditTaskId !== auditTaskId) {
    return res.status(404).json({ message: 'Snapshot record not found' });
  }

  if (snapshot.auditTask.status !== 'ACTIVE') {
    return res.status(400).json({ message: 'Audit is not active. A completed audit cannot be modified.' });
  }

  const assigned = await prisma.auditorWarehouse.findUnique({
    where: { userId_warehouseId: { userId: req.user!.id, warehouseId: snapshot.warehouseId } },
  });
  if (!assigned) {
    return res.status(403).json({ message: 'Auditor not assigned to this warehouse' });
  }

  if (snapshot.counts.length > 0) {
    return res.status(400).json({ message: 'A count has already been submitted for this snapshot' });
  }

  const count = await prisma.auditCount.create({
    data: {
      auditSnapshotId,
      auditorId: req.user!.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity,
      immutable: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      auditTaskId,
      userId: req.user!.id,
      action: 'COUNT_SUBMIT',
      metadata: { auditSnapshotId, auditedQuantity },
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'] || null,
    },
  });

  const snapshotCount = await prisma.auditSnapshot.count({ where: { auditTaskId } });
  const completedCount = await prisma.auditCount.count({ where: { auditSnapshot: { auditTaskId } } });
  if (completedCount >= snapshotCount) {
    await prisma.auditTask.update({
      where: { id: auditTaskId },
      data: { status: 'COMPLETED' },
    });
  }

  res.json(count);
});
