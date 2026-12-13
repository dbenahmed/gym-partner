import { Router } from 'express';
import { z } from 'zod';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import validate, { positiveIntParam } from '@/core/middlewares/validate.middleware.js';
import WeightController from '@/modules/body-weight-tracking/controllers/body-weight-tracking.controller.js';

const router: Router = Router();
const { getWeightLogs, logWeightEntry, updateWeightEntry, deleteWeightEntry } = new WeightController();

const entryIdParamSchema = z.object({
    entryId: positiveIntParam,
});

const weightBodySchema = z.object({
    weight: z.coerce.number().gt(0, 'Weight must be greater than 0').lte(300, 'Weight must be at most 300'),
    unit: z.enum(['kg', 'lbs'], { message: 'Unit must be kg or lbs' }),
});

// Get a history of the user's weight logs
router.get('/weight', authMiddleware, getWeightLogs);

// Log a new weight entry
router.post('/weight', authMiddleware, validate({ body: weightBodySchema }), logWeightEntry);

// Update a specific weight entry
router.put('/weight/:entryId', authMiddleware, validate({ params: entryIdParamSchema, body: weightBodySchema }), updateWeightEntry);

// Delete a specific weight entry
router.delete('/weight/:entryId', authMiddleware, validate({ params: entryIdParamSchema }), deleteWeightEntry);

export default router;
