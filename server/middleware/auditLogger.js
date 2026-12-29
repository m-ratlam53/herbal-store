import AuditLog from '../models/AuditLog.js';
import logger from '../utils/logger.js';

export const audit = async (adminUser, action, entityType, entityId, previousValue, newValue) => {
  try {
    await AuditLog.create({
      adminId:       adminUser._id,
      adminEmail:    adminUser.email,
      action,
      entityType,
      entityId,
      previousValue: previousValue ?? null,
      newValue:      newValue      ?? null,
    });
  } catch (err) {
    logger.error(`Audit log write failed [${action}/${entityType}/${entityId}]: ${err.message}`);
  }
};
