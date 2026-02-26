import {
  getReports,
  getReportById,
  validateReport,
  resolveReport,
} from '../services/reports.service.js';
import { ValidationError } from '../utils/errors.js';

const getReportsHandler = async (req, res) => {
  const { type, status, reporter } = req.query;
  const reports = await getReports(req.user, {
    type,
    status,
    reporterId: reporter ? Number(reporter) : undefined,
  });

  res.status(200).json({ reports, total: reports.length });
};

const getReportByIdHandler = async (req, res) => {
  const reportId = Number(req.params.id);
  if (!Number.isFinite(reportId) || reportId <= 0) {
    throw new ValidationError('ID de signalement invalide');
  }
  const { type } = req.query;
  const report = await getReportById(reportId, type);
  res.status(200).json(report);
};

const validateReportHandler = async (req, res) => {
  const reportId = Number(req.params.id);
  if (!Number.isFinite(reportId) || reportId <= 0) {
    throw new ValidationError('ID de signalement invalide');
  }
  const { type } = req.query;
  // TODO: moderatorComment for audit trail
  const { action } = req.body;
  await validateReport(reportId, type, action, req.user.user_id);
  res.status(200).json({ message: 'Signalement traité' });
};

const resolveReportHandler = async (req, res) => {
  const reportId = Number(req.params.id);
  if (!Number.isFinite(reportId) || reportId <= 0) {
    throw new ValidationError('ID de signalement invalide');
  }
  const { type } = req.query;
  const { action } = req.body;
  // TODO: adminComment for audit trail
  await resolveReport(reportId, type, action, req.user.user_id);
  res.status(200).json({ message: 'Signalement résolu' });
};

export { getReportsHandler, getReportByIdHandler, validateReportHandler, resolveReportHandler };
