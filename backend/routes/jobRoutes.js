import express from 'express';
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateJob } from '../middleware/validationMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getJobs)
  .post(protect, authorize('employer', 'admin'), validateJob, createJob);

router
  .route('/:id')
  .get(getJobById)
  .put(protect, authorize('employer', 'admin'), updateJob)
  .delete(protect, authorize('employer', 'admin'), deleteJob);

export default router;
