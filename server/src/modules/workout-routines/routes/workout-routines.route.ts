import { Router } from 'express';
import { z } from 'zod';
const router: Router = Router();
import {
    getUserWorkoutCollections,
    createWorkoutCollection,
    updateWorkoutCollection,
    deleteWorkoutCollection,
    getWorkoutRoutinesForCollection,
    createWorkoutRoutine,
    getWorkoutRoutineDetails,
    updateWorkoutRoutine,
    deleteWorkoutRoutine,
    addExerciseToRoutine,
    updateExerciseInRoutine,
    removeExerciseFromRoutine,
    getExercisesForRoutine
} from '@/modules/workout-routines/controllers/workout-routines.controller.js'
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import validate, { positiveInt, positiveIntParam } from '@/core/middlewares/validate.middleware.js';

const collectionIdParamSchema = z.object({
    collectionId: positiveIntParam,
});

const planIdParamSchema = z.object({
    planId: positiveIntParam,
});

const planExerciseParamsSchema = z.object({
    planId: positiveIntParam,
    exerciseId: positiveIntParam,
});

const createCollectionBodySchema = z.object({
    title: z.string().trim().min(1, 'Title is required').max(100),
    description: z.string().max(500).optional(),
});

const updateCollectionBodySchema = z
    .object({
        title: z.string().trim().min(1, 'Title cannot be empty').max(100).optional(),
        description: z.string().max(500).optional(),
    })
    .refine((d) => d.title !== undefined || d.description !== undefined, {
        message: 'At least title or description is required to update',
    });

const createPlanBodySchema = z.object({
    collectionId: positiveInt,
    title: z.string().trim().min(1, 'Title is required').max(100),
});

const updatePlanBodySchema = z.object({
    title: z.string().trim().min(1, 'Title cannot be empty').max(100),
});

const addExercisesBodySchema = z.object({
    exercisesIds: z.array(positiveInt).min(1, 'At least one exerciseId is required'),
});

// ! > done
// Get a list of all workout collections for the user
router.get('/workout/collections', authMiddleware, getUserWorkoutCollections);

// Create a new workout collection
router.post('/workout/collections', authMiddleware, validate({ body: createCollectionBodySchema }), createWorkoutCollection);

// Update a collection's name
router.put('/workout/collections/:collectionId', authMiddleware, validate({ params: collectionIdParamSchema, body: updateCollectionBodySchema }), updateWorkoutCollection);

// Delete a collection
router.delete('/workout/collections/:collectionId', authMiddleware, validate({ params: collectionIdParamSchema }), deleteWorkoutCollection);

// Get a list of all workout plans inside a collection (canonical + legacy alias for mobile compatibility)
router.get('/workout/collections/:collectionId/plans', authMiddleware, validate({ params: collectionIdParamSchema }), getWorkoutRoutinesForCollection);
router.get('/workout/plans/:collectionId', authMiddleware, validate({ params: collectionIdParamSchema }), getWorkoutRoutinesForCollection);

// Create a new workout plan inside a collection
router.post('/workout/plans', authMiddleware, validate({ body: createPlanBodySchema }), createWorkoutRoutine);
// ! < done

// ! done >
// Update a workout plan's name or collection
router.put('/workout/plans/:planId', authMiddleware, validate({ params: planIdParamSchema, body: updatePlanBodySchema }), updateWorkoutRoutine);

// Delete a workout plan
router.delete('/workout/plans/:planId', authMiddleware, validate({ params: planIdParamSchema }), deleteWorkoutRoutine);

// Add an exercise to a workout plan
router.post('/workout/plans/:planId/exercises', authMiddleware, validate({ params: planIdParamSchema, body: addExercisesBodySchema }), addExerciseToRoutine);

// Update an exercise in a workout plan
// ! CANCELLED - مانحتاجوهاش حاليا
// FOR UPDATING THE ORDER OF THE EXERCISES INSIDE A PLAN
router.put('/workout/plans/:planId/exercises/:exerciseId', authMiddleware, validate({ params: planExerciseParamsSchema }), updateExerciseInRoutine);

// Remove an exercise from a workout plan
router.delete('/workout/plans/:planId/exercises/:exerciseId', authMiddleware, validate({ params: planExerciseParamsSchema }), removeExerciseFromRoutine);
// ! < done


router.get('/workout/plans/:planId/exercises', authMiddleware, validate({ params: planIdParamSchema }), getExercisesForRoutine);

export default router;
