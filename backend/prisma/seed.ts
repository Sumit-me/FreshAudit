import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const auditorPassword = await bcrypt.hash('Auditor123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@freshaudit.local' },
    update: {
      name: 'Central Admin',
      password: adminPassword,
      role: 'CENTRAL_ADMIN',
    },
    create: {
      email: 'admin@freshaudit.local',
      name: 'Central Admin',
      password: adminPassword,
      role: 'CENTRAL_ADMIN',
    },
  });

  const auditor = await prisma.user.upsert({
    where: { email: 'auditor@freshaudit.local' },
    update: {
      name: 'Hub Auditor',
      password: auditorPassword,
      role: 'HUB_AUDITOR',
    },
    create: {
      email: 'auditor@freshaudit.local',
      name: 'Hub Auditor',
      password: auditorPassword,
      role: 'HUB_AUDITOR',
    },
  });

  const warehouse = await prisma.warehouse.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {
      name: 'Central Warehouse',
      location: 'Cold Room 1',
      createdById: admin.id,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Central Warehouse',
      location: 'Cold Room 1',
      createdById: admin.id,
    },
  });

  await prisma.auditorWarehouse.upsert({
    where: {
      userId_warehouseId: {
        userId: auditor.id,
        warehouseId: warehouse.id,
      },
    },
    update: {
      assignedAt: new Date(),
    },
    create: {
      userId: auditor.id,
      warehouseId: warehouse.id,
    },
  });

  const inventory1 = await prisma.inventory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {
      sku: 'SKU-1001',
      name: 'Fresh Apples',
      quantity: 320,
      shelfLocation: 'Aisle_A-Bay_05-Shelf_02',
      warehouseId: warehouse.id,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      sku: 'SKU-1001',
      name: 'Fresh Apples',
      quantity: 320,
      shelfLocation: 'Aisle_A-Bay_05-Shelf_02',
      warehouseId: warehouse.id,
    },
  });

  const inventory2 = await prisma.inventory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000003' },
    update: {
      sku: 'SKU-1002',
      name: 'Organic Milk',
      quantity: 240,
      shelfLocation: 'Aisle_B-Bay_03-Shelf_01',
      warehouseId: warehouse.id,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000003',
      sku: 'SKU-1002',
      name: 'Organic Milk',
      quantity: 240,
      shelfLocation: 'Aisle_B-Bay_03-Shelf_01',
      warehouseId: warehouse.id,
    },
  });

  const auditTaskA = await prisma.auditTask.upsert({
    where: { taskKey: 'AUDIT-001' },
    update: {
      name: 'Produce Blind Count',
      description: 'Count all produce items in aisle A and B',
      targetLocations: ['Aisle_A', 'Aisle_B'],
      targetCategories: ['Produce', 'Dairy'],
      status: 'ACTIVE',
      snapshotCreated: true,
      snapshotAt: new Date(),
      createdById: admin.id,
      warehouseId: warehouse.id,
    },
    create: {
      taskKey: 'AUDIT-001',
      warehouseId: warehouse.id,
      name: 'Produce Blind Count',
      description: 'Count all produce items in aisle A and B',
      targetLocations: ['Aisle_A', 'Aisle_B'],
      targetCategories: ['Produce', 'Dairy'],
      status: 'ACTIVE',
      snapshotCreated: true,
      snapshotAt: new Date(),
      createdById: admin.id,
    },
  });

  const auditTaskB = await prisma.auditTask.upsert({
    where: { taskKey: 'AUDIT-002' },
    update: {
      name: 'Cold Room Cycle Count',
      description: 'Count cold room items and verify shelf locations',
      targetLocations: ['Cold_Room_1'],
      targetCategories: ['Dairy'],
      status: 'PENDING',
      createdById: admin.id,
      warehouseId: warehouse.id,
    },
    create: {
      taskKey: 'AUDIT-002',
      warehouseId: warehouse.id,
      name: 'Cold Room Cycle Count',
      description: 'Count cold room items and verify shelf locations',
      targetLocations: ['Cold_Room_1'],
      targetCategories: ['Dairy'],
      status: 'PENDING',
      createdById: admin.id,
    },
  });

  const rahul = await prisma.user.upsert({
    where: { email: 'rahul@freshaudit.local' },
    update: {
      name: 'Rahul Auditor',
      password: auditorPassword,
      role: 'HUB_AUDITOR',
    },
    create: {
      email: 'rahul@freshaudit.local',
      name: 'Rahul Auditor',
      password: auditorPassword,
      role: 'HUB_AUDITOR',
    },
  });

  const northHub = await prisma.warehouse.upsert({
    where: { id: '00000000-0000-0000-0000-000000000010' },
    update: {
      name: 'North Hub',
      location: 'North Drive',
      createdById: admin.id,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000010',
      name: 'North Hub',
      location: 'North Drive',
      createdById: admin.id,
    },
  });

  await prisma.auditorWarehouse.upsert({
    where: {
      userId_warehouseId: {
        userId: rahul.id,
        warehouseId: northHub.id,
      },
    },
    update: {
      assignedAt: new Date(),
    },
    create: {
      userId: rahul.id,
      warehouseId: northHub.id,
    },
  });

  const northInventory1 = await prisma.inventory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000011' },
    update: {
      sku: 'SKU-2001',
      name: 'A1-B3 Spare Crates',
      quantity: 120,
      shelfLocation: 'A1-B3-S02',
      warehouseId: northHub.id,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000011',
      sku: 'SKU-2001',
      name: 'A1-B3 Spare Crates',
      quantity: 120,
      shelfLocation: 'A1-B3-S02',
      warehouseId: northHub.id,
    },
  });

  const northInventory2 = await prisma.inventory.upsert({
    where: { id: '00000000-0000-0000-0000-000000000012' },
    update: {
      sku: 'SKU-2002',
      name: 'North Hub Fasteners',
      quantity: 90,
      shelfLocation: 'A1-B3-S03',
      warehouseId: northHub.id,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000012',
      sku: 'SKU-2002',
      name: 'North Hub Fasteners',
      quantity: 90,
      shelfLocation: 'A1-B3-S03',
      warehouseId: northHub.id,
    },
  });

  const julyAuditTask = await prisma.auditTask.upsert({
    where: { taskKey: 'AUDIT-003' },
    update: {
      name: 'July Inventory Audit',
      description: 'North Hub July inventory audit with shelf location scan',
      targetLocations: ['A1', 'B3'],
      targetCategories: ['Hardware', 'SpareParts'],
      status: 'ACTIVE',
      snapshotCreated: true,
      snapshotAt: new Date(),
      createdById: admin.id,
      warehouseId: northHub.id,
    },
    create: {
      taskKey: 'AUDIT-003',
      warehouseId: northHub.id,
      name: 'July Inventory Audit',
      description: 'North Hub July inventory audit with shelf location scan',
      targetLocations: ['A1', 'B3'],
      targetCategories: ['Hardware', 'SpareParts'],
      status: 'ACTIVE',
      snapshotCreated: true,
      snapshotAt: new Date(),
      createdById: admin.id,
    },
  });

  const julySnapshot1 = await prisma.auditSnapshot.upsert({
    where: { id: '00000000-0000-0000-0000-000000000013' },
    update: {
      auditTaskId: julyAuditTask.id,
      warehouseId: northHub.id,
      inventoryId: northInventory1.id,
      itemSku: northInventory1.sku,
      itemName: northInventory1.name,
      shelfLocation: northInventory1.shelfLocation,
      snapshotQuantity: northInventory1.quantity,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000013',
      auditTaskId: julyAuditTask.id,
      warehouseId: northHub.id,
      inventoryId: northInventory1.id,
      itemSku: northInventory1.sku,
      itemName: northInventory1.name,
      shelfLocation: northInventory1.shelfLocation,
      snapshotQuantity: northInventory1.quantity,
    },
  });

  const julySnapshot2 = await prisma.auditSnapshot.upsert({
    where: { id: '00000000-0000-0000-0000-000000000014' },
    update: {
      auditTaskId: julyAuditTask.id,
      warehouseId: northHub.id,
      inventoryId: northInventory2.id,
      itemSku: northInventory2.sku,
      itemName: northInventory2.name,
      shelfLocation: northInventory2.shelfLocation,
      snapshotQuantity: northInventory2.quantity,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000014',
      auditTaskId: julyAuditTask.id,
      warehouseId: northHub.id,
      inventoryId: northInventory2.id,
      itemSku: northInventory2.sku,
      itemName: northInventory2.name,
      shelfLocation: northInventory2.shelfLocation,
      snapshotQuantity: northInventory2.quantity,
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000015' },
    update: {
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000015',
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000016' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000016',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000017' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000017',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000018' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000018',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000019' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000019',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000020' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000020',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000021' },
    update: {
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000021',
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000022' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000022',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000023' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000023',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000024' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000024',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000025' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000025',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000026' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000026',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000027' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000027',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000028' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000028',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000029' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000029',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000030' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000030',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000031' },
    update: {
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000031',
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000032' },
    update: {
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000032',
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000033' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000033',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000034' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000034',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000035' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000035',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000036' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000036',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000037' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000037',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000038' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000038',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000039' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000039',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000040' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000040',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000041' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000041',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000042' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000042',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000043' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000043',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000044' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000044',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000045' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000045',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000046' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000046',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000047' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000047',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000048' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000048',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000049' },
    update: {
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000049',
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000050' },
    update: {
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000050',
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000051' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000051',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000052' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000052',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000053' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000053',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000054' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000054',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000055' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000055',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000056' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000056',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000057' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000057',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000058' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000058',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000059' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000059',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000060' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000060',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000061' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000061',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000062' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000062',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000063' },
    update: {
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000063',
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000064' },
    update: {
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000064',
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000065' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000065',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000066' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000066',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000067' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000067',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000068' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000068',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000069' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000069',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000070' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000070',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000071' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000071',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000072' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000072',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000073' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000073',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000074' },
    update: {
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000074',
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000075' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000075',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000076' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000076',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000077' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000077',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000078' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000078',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000079' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000079',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000080' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000080',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000081' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000081',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000082' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000082',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000083' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000083',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000084' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000084',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000085' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000085',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000086' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000086',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000087' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000087',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000088' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000088',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000089' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000089',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000090' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000090',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000091' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000091',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000092' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000092',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000093' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000093',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000094' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000094',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000095' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000095',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000096' },
    update: {
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000096',
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000097' },
    update: {
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000097',
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000098' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000098',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000099' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000099',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000100' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000100',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000101' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000101',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000102' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000102',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000103' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000103',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000104' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000104',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000105' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000105',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000106' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000106',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000107' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000107',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000108' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000108',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000109' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000109',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000110' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000110',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000111' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000111',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000112' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000112',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000113' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000113',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000114' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000114',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000115' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000115',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000116' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000116',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000117' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000117',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000118' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000118',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000119' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000119',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000120' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000120',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000121' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000121',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000122' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000122',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000123' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000123',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000124' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000124',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000125' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000125',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000126' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000126',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000127' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000127',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000128' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000128',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000129' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000129',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000130' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000130',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000131' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000131',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000132' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000132',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000133' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000133',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000134' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000134',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000135' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000135',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000136' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000136',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000137' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000137',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000138' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000138',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000139' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000139',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000140' },
    update: {
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000140',
      auditSnapshotId: julySnapshot1.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 120,
      immutable: true,
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000141' },
    update: {
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000141',
      auditSnapshotId: julySnapshot2.id,
      auditorId: rahul.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 90,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000142' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000142',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000143' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000143',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000144' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000144',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000145' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000145',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000146' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000146',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000147' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000147',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000148' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000148',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000149' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000149',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000150' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000150',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000151' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000151',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, auditedQuantity: 90 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000152' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000152',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot1.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000153' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000153',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot2.shelfLocation, itemSku: julySnapshot2.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000154' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000154',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, auditedQuantity: 120 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000155' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000155',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'LOCATION_UNLOCK',
      metadata: { shelfLocation: julySnapshot2.shelfLocation },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000156' },
    update: {
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000156',
      auditTaskId: julyAuditTask.id,
      userId: rahul.id,
      action: 'SKU_SCAN',
      metadata: { shelfLocation: julySnapshot1.shelfLocation, itemSku: julySnapshot1.itemSku },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  // End inserted North Hub / July Inventory Audit dummy data

  await prisma.auditSnapshot.upsert({
    where: { id: '00000000-0000-0000-0000-000000000004' },
    update: {
      auditTaskId: auditTaskA.id,
      warehouseId: warehouse.id,
      inventoryId: inventory1.id,
      itemSku: inventory1.sku,
      itemName: inventory1.name,
      shelfLocation: inventory1.shelfLocation,
      snapshotQuantity: inventory1.quantity,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000004',
      auditTaskId: auditTaskA.id,
      warehouseId: warehouse.id,
      inventoryId: inventory1.id,
      itemSku: inventory1.sku,
      itemName: inventory1.name,
      shelfLocation: inventory1.shelfLocation,
      snapshotQuantity: inventory1.quantity,
    },
  });

  const snapshot1 = await prisma.auditSnapshot.upsert({
    where: { id: '00000000-0000-0000-0000-000000000004' },
    update: {
      auditTaskId: auditTaskA.id,
      warehouseId: warehouse.id,
      inventoryId: inventory1.id,
      itemSku: inventory1.sku,
      itemName: inventory1.name,
      shelfLocation: inventory1.shelfLocation,
      snapshotQuantity: inventory1.quantity,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000004',
      auditTaskId: auditTaskA.id,
      warehouseId: warehouse.id,
      inventoryId: inventory1.id,
      itemSku: inventory1.sku,
      itemName: inventory1.name,
      shelfLocation: inventory1.shelfLocation,
      snapshotQuantity: inventory1.quantity,
    },
  });

  const snapshot2 = await prisma.auditSnapshot.upsert({
    where: { id: '00000000-0000-0000-0000-000000000005' },
    update: {
      auditTaskId: auditTaskA.id,
      warehouseId: warehouse.id,
      inventoryId: inventory2.id,
      itemSku: inventory2.sku,
      itemName: inventory2.name,
      shelfLocation: inventory2.shelfLocation,
      snapshotQuantity: inventory2.quantity,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000005',
      auditTaskId: auditTaskA.id,
      warehouseId: warehouse.id,
      inventoryId: inventory2.id,
      itemSku: inventory2.sku,
      itemName: inventory2.name,
      shelfLocation: inventory2.shelfLocation,
      snapshotQuantity: inventory2.quantity,
    },
  });

  await prisma.auditCount.upsert({
    where: { id: '00000000-0000-0000-0000-000000000006' },
    update: {
      auditSnapshotId: snapshot1.id,
      auditorId: auditor.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 310,
      immutable: true,
    },
    create: {
      id: '00000000-0000-0000-0000-000000000006',
      auditSnapshotId: snapshot1.id,
      auditorId: auditor.id,
      locationScanned: true,
      skuScanned: true,
      auditedQuantity: 310,
      immutable: true,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-0000-0000-000000000007' },
    update: {
      auditTaskId: auditTaskA.id,
      userId: auditor.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: snapshot1.shelfLocation, auditedQuantity: 310 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
    create: {
      id: '00000000-0000-0000-0000-000000000007',
      auditTaskId: auditTaskA.id,
      userId: auditor.id,
      action: 'COUNT_SUBMIT',
      metadata: { shelfLocation: snapshot1.shelfLocation, auditedQuantity: 310 },
      ipAddress: '127.0.0.1',
      deviceInfo: 'Seed Script',
    },
  });

  console.log('Seed complete.');
  console.log('Central Admin login: admin@freshaudit.local / Admin123!');
  console.log('Hub Auditor login: auditor@freshaudit.local / Auditor123!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
