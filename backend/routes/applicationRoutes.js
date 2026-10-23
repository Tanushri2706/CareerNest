import express from 'express';
import {
  applyForJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateApplication } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect); // All application routes protected

router.post('/', validateApplication, applyForJob);
router.get('/my', getMyApplications);
router.get('/job/:jobId', authorize('employer', 'admin'), getJobApplications);
router.put('/:id/status', authorize('employer', 'admin'), updateApplicationStatus);

export default router;
