import { Router } from 'express';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import { deleteExercise, updateExercise } from '@/modules/exercise-management/controllers/exercise-management.controller.js';

const router: Router = Router();

// Update an exercise
router.put('/explore/exercises/:exerciseId', authMiddleware, updateExercise);

// Delete an exercise
router.delete('/explore/exercises/:exerciseId', authMiddleware, deleteExercise);

export default router;
