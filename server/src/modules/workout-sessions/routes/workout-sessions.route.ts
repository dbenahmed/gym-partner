import { Router } from 'express';
import { z } from 'zod';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import validate, { positiveInt, positiveIntParam, validDateString } from '@/core/middlewares/validate.middleware.js';
const router: Router = Router();
import { createWorkoutSession, getUserWorkoutSessionsByDate, getWorkoutSessionDetails, saveExerciseToSession, logSetForExercise, updateWorkoutSession, deleteWorkoutSession } from '@/modules/workout-sessions/controllers/workout-sessions.controller.js';

const sessionIdParamSchema = z.object({
    sessionId: positiveIntParam,
});

const getSessionsQuerySchema = z.object({
    date: validDateString,
});

const createSessionBodySchema = z.object({
    planId: positiveInt.optional().nullable(),
    name: z.string().trim().min(1, 'Name is required').max(100),
    note: z.string().max(1000).optional().nullable(),
    rating: z.number().int().min(0).max(5).optional().nullable(),
    startTime: z.string().refine((val) => !isNaN(Date.parse(val)), 'Start Time is invalid'),
    endTime: z.string().refine((val) => !isNaN(Date.parse(val)), 'End Time is invalid').optional().nullable(),
    exercisesArray: z.array(z.any()),
});

const updateSessionBodySchema = z
    .object({
        newSessionName: z.string().trim().min(1, 'Session name cannot be empty').max(100).optional(),
        newExercises: z.array(z.any()).optional(),
    })
    .refine((d) => d.newSessionName !== undefined || d.newExercises !== undefined, {
        message: 'newSessionName or newExercises is required to update the session',
    });

// Start a new workout session
router.post('/workout/sessions', authMiddleware, validate({ body: createSessionBodySchema }), createWorkoutSession);

// todo later  low priority: - Get a list of past workout sessions for the user
router.get('/workout/sessions', authMiddleware, validate({ query: getSessionsQuerySchema }), getUserWorkoutSessionsByDate);

// IGNORED - Get details of a specific session
router.get('/workout/sessions/:sessionId', authMiddleware, validate({ params: sessionIdParamSchema }), getWorkoutSessionDetails);

// Add an exercise to an active session including its sets and reps ( user add an exercise in his client interface not in the database when he logs all of his sets he taps a button to save this exercise to this session )
router.post('/workout/sessions/:sessionId/exercises', authMiddleware, validate({ params: sessionIdParamSchema }), saveExerciseToSession);

// IGNORED - Log a set for an exercise
router.post('/workout/sessions/:sessionId/sets', authMiddleware, validate({ params: sessionIdParamSchema }), logSetForExercise);

// Update session details
router.put('/workout/sessions/:sessionId', authMiddleware, validate({ params: sessionIdParamSchema, body: updateSessionBodySchema }), updateWorkoutSession);

// Delete a session
router.delete('/workout/sessions/:sessionId', authMiddleware, validate({ params: sessionIdParamSchema }), deleteWorkoutSession);

export default router;
