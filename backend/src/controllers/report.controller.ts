import { Router, Response } from 'express';
import prisma from '../prisma';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { AuthRequest } from '../types';

export const reportRouter = Router();
reportRouter.use(authenticate, authorize(['CENTRAL_ADMIN']));

reportRouter.get('/variance/:auditTaskId', async (req: AuthRequest, res: Response) => {
  const { auditTaskId } = req.params;
  const counts = await prisma.auditCount.findMany({
    where: { auditSnapshot: { auditTaskId } },
    include: { auditSnapshot: true },
  });
  const rows = counts.map((count) => {
    const snapshot = count.auditSnapshot;
    const shrinkageRate = snapshot.snapshotQuantity
      ? Number((((snapshot.snapshotQuantity - count.auditedQuantity) / snapshot.snapshotQuantity) * 100).toFixed(2))
      : 0;
    return {
      auditTaskId: snapshot.auditTaskId,
      warehouseId: snapshot.warehouseId,
      itemSku: snapshot.itemSku,
      itemName: snapshot.itemName,
      shelfLocation: snapshot.shelfLocation,
      snapshotQuantity: snapshot.snapshotQuantity,
      auditedQuantity: count.auditedQuantity,
      shrinkageRate,
    };
  });

  const header = 'Audit_Task_ID,Warehouse_ID,Item_SKU,Item_Name,Shelf_Location,Snapshot_Quantity,Audited_Quantity,Shrinkage_Rate';
  const csv = [header, ...rows.map((row) => `${row.auditTaskId},${row.warehouseId},${row.itemSku},${row.itemName},${row.shelfLocation},${row.snapshotQuantity},${row.auditedQuantity},${row.shrinkageRate}`)].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=variance-${auditTaskId}.csv`);
  res.send(csv);
});
