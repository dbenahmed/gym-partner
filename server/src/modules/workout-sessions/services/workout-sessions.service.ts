import * as repo from '@/modules/workout-sessions/repositories/workout-sessions.repository.js';
import verifyPlanCreatedByUser from "@/core/utils/verifyPlanWasCreatedByUser.js";
import Errors from "@/core/errors/errors.js";

export const createWorkoutSessionService = async (userId: number, planId: number | undefined, name: string, note: string | undefined, rating: number | null | undefined, startTime: Date, endTime: Date | undefined, exercisesArray: any[]) => {
    const dateString = startTime.toISOString().split('T')[0];
    const nameExists = await repo.findSessionByNameAndDate(userId, name, dateString);
    
    if (nameExists) {
        throw new Errors.ConflictError("This name already used on that day");
    }

    if (planId) {
        const authorized = await verifyPlanCreatedByUser(planId, userId);
        if (!authorized) {
            throw new Errors.ForbiddenError("You are not authorized to use this plan");
        }
    }

    const sessionData = {
        planId: planId ? planId : null,
        name: name,
        starttime: startTime,
        endtime: endTime ? endTime : null,
        note: note ? note : null,
        rating: rating ?? null,
        createdBy: userId,
    };

    const finished = await repo.createWorkoutSessionTransaction(sessionData, exercisesArray);
    return finished.data;
};

export const getUserWorkoutSessionsByDateService = async (userId: number, startTime: Date) => {
    const year = startTime.getUTCFullYear();
    const month = startTime.getUTCMonth();
    const day = startTime.getUTCDate();
    const dateStringDayStart = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    const dateStringDayEnd = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
    const foundSessions = await repo.findSessionsByDateRange(userId, dateStringDayStart, dateStringDayEnd);
    if (!foundSessions) {
        throw new Errors.InternalServerError("ERROR: SERVER ERROR WHILE GETTING WORKOUT SESSIONS");
    }
    return foundSessions;
};

export const getWorkoutSessionDetailsService = async (sessionId: number, userId: number) => {
    const foundSession = await repo.findSessionByIdAndUserId(sessionId, userId);
    if (!foundSession) {
        throw new Errors.NotFoundError("Session not found");
    }

    const responseSessions = {
        id: foundSession.id,
        name: foundSession.name,
        starttime: foundSession.starttime.toISOString(),
        endtime: foundSession.endtime ? foundSession.endtime.toISOString() : null,
        note: foundSession.note,
        rating: foundSession.rating,
        createdBy: foundSession.createdBy,
    };
    
    const responseExercises = foundSession.setsOfSessionsExercises.map((exercise: any) => ({
        id: exercise.id,
        exerciseId: exercise.exerciseId,
        sessionsId: exercise.sessionId,
        creationDate: exercise.creationdate.toISOString(),
        order: exercise.order,
        weight: exercise.weight,
        unit: exercise.unit,
        reps: exercise.reps,
        exercise: exercise.exercises,
    }));

    return { session: responseSessions, exercises: responseExercises };
};

export const updateWorkoutSessionService = async (sessionId: number, userId: number, newSessionName: string | undefined, newExercises: any[] | undefined) => {
    const updated = await repo.updateSessionTransaction(sessionId, userId, newSessionName, newExercises);
    if (!updated) {
        throw new Errors.NotFoundError("Session not found");
    }
};

export const deleteWorkoutSessionService = async (sessionId: number, userId: number) => {
    const deleted = await repo.deleteSessionTransaction(sessionId, userId);
    if (!deleted) {
        throw new Errors.NotFoundError("Session not found");
    }
};
