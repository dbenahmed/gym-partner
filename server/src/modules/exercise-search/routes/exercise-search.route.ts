import { Router } from 'express';
import { z } from 'zod';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import validate, { positiveIntParam } from '@/core/middlewares/validate.middleware.js';
import { searchExercisesByQueries, getExerciseDetails, getLatestExerciseStats } from '@/modules/exercise-search/controllers/exercise-search.controller.js';

const router: Router = Router();

const searchExercisesQuerySchema = z.object({
    name: z.string().max(200).optional(),
    force: z.string().max(100).optional(),
    level: z.string().max(100).optional(),
    mechanic: z.string().max(100).optional(),
    equipment: z.string().max(100).optional(),
    primarymuscle: z.union([z.string(), z.array(z.string())]).optional(),
    secondarymuscle: z.union([z.string(), z.array(z.string())]).optional(),
    category: z.string().max(100).optional(),
    sets: z.string().optional(),
    page: z.coerce.number().int().min(0, 'page must be >= 0').default(0),
    limit: z.coerce.number().int().min(1, 'limit must be between 1 and 100').max(100, 'limit must be between 1 and 100').default(10),
});

const exerciseIdParamSchema = z.object({
    exerciseId: positiveIntParam,
});

// Get a list of all available exercises
router.get('/explore/exercises', authMiddleware, validate({ query: searchExercisesQuerySchema }), searchExercisesByQueries);

// Get details for a specific exercise
router.get('/explore/exercises/:exerciseId', authMiddleware, validate({ params: exerciseIdParamSchema }), getExerciseDetails);

// Get latest data of an exercise ( latest reps sets weights sessions ...)
router.get('/exercise/statistics/:exerciseId', authMiddleware, validate({ params: exerciseIdParamSchema }), getLatestExerciseStats);

export default router;
