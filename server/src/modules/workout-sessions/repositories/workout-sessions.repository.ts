import { and, between, eq, inArray, sql } from "drizzle-orm";
import db from "@/db/index.js";
import { exercises, sessions, setsOfSessionsExercises } from "@/db/schemas/schema.js";
import Errors from "@/core/errors/errors.js";

export const findSessionByNameAndDate = async (userId: number, name: string, dateString: string) => {
    return db.query.sessions.findFirst({
        where: and(
            eq(sessions.createdBy, userId),
            eq(sessions.name, name),
            sql`DATE(${sessions.starttime}) = ${dateString}`
        ),
    });
};

export const findSessionsByDateRange = async (userId: number, startOfDay: Date, endOfDay: Date) => {
    return db.select().from(sessions).where(
        and(
            eq(sessions.createdBy, userId),
            between(sessions.starttime, startOfDay, endOfDay)
        )
    );
};

export const findSessionByIdAndUserId = async (sessionId: number, userId: number) => {
    return db.query.sessions.findFirst({
        where: and(
            eq(sessions.createdBy, userId),
            eq(sessions.id, sessionId)
        ),
        with: {
            setsOfSessionsExercises: {
                with: {
                    exercises: true,
                },
            },
        },
    });
};

export const findSessionById = async (sessionId: number) => {
    return db.select().from(sessions).where(eq(sessions.id, sessionId));
};

export const findExerciseById = async (exerciseId: number) => {
    return db.query.exercises.findFirst({
        where: eq(exercises.id, exerciseId),
    });
};

export const updateSessionTransaction = async (
    sessionId: number,
    userId: number,
    newSessionName: string | undefined,
    newExercises: any[] | undefined
) => {
    return db.transaction(async (tx) => {
        const matched = newSessionName
            ? await tx
                .update(sessions)
                .set({ name: newSessionName })
                .where(and(eq(sessions.id, sessionId), eq(sessions.createdBy, userId)))
                .returning({ id: sessions.id })
            : await tx
                .select({ id: sessions.id })
                .from(sessions)
                .where(and(eq(sessions.id, sessionId), eq(sessions.createdBy, userId)));

        if (matched.length === 0) {
            return false;
        }

        if (newExercises) {
            await tx.delete(setsOfSessionsExercises).where(eq(setsOfSessionsExercises.sessionId, sessionId));
            if (newExercises.length > 0) {
                await tx.insert(setsOfSessionsExercises).values(
                    newExercises.map((ele) => ({
                        sessionId,
                        exerciseId: ele.exerciseId,
                        creationdate: ele.creationdate,
                        order: ele.order,
                        weight: ele.weight,
                        reps: ele.reps,
                        unit: ele.unit || [],
                    }))
                );
            }
        }

        return true;
    });
};

export const createWorkoutSessionTransaction = async (sessionData: any, exercisesArray: any[]) => {
    const validatedExercises = exercisesArray.map((exo) => {
        if (!exo || typeof exo.id !== "number" || !Array.isArray(exo.sets)) {
            throw new Errors.BadRequestError("Each exercise must include a valid id and sets array");
        }

        const weights = exo.sets.map((set: any) => set.weight);
        const units = exo.sets.map((set: any) => set.unit);
        const reps = exo.sets.map((set: any) => set.reps);

        if (weights.length !== units.length || weights.length !== reps.length) {
            throw new Errors.BadRequestError("The number of weights, units and reps are not the same");
        }

        return {
            id: exo.id,
            weights,
            units,
            reps,
            order: exo.order,
        };
    });

    return db.transaction(async (tx) => {
        if (validatedExercises.length > 0) {
            const uniqueIds = [...new Set(validatedExercises.map((exo) => exo.id))];
            const foundExercises = await tx
                .select({ id: exercises.id })
                .from(exercises)
                .where(inArray(exercises.id, uniqueIds));

            if (foundExercises.length !== uniqueIds.length) {
                throw new Errors.NotFoundError("Exercise not found");
            }
        }

        const createdSessions = await tx
            .insert(sessions)
            .values(sessionData)
            .returning({ id: sessions.id });

        const createdSession = createdSessions[0].id;

        if (validatedExercises.length === 0) {
            return {
                success: true,
                message: "Session created successfully",
                statusCode: 201,
                data: [],
            };
        }

        const objects = validatedExercises.map((exo) => ({
            exerciseId: exo.id,
            sessionId: createdSession,
            weight: exo.weights,
            unit: exo.units,
            reps: exo.reps,
            order: exo.order,
        }));

        const insertedExo = await tx.insert(setsOfSessionsExercises).values(objects).returning();

        return {
            success: true,
            message: "Exercises created successfully",
            statusCode: 200,
            data: insertedExo,
        };
    });
};

export const deleteSessionTransaction = async (sessionId: number, userId: number) => {
    return db.transaction(async (tx) => {
        const deleted = await tx
            .delete(sessions)
            .where(and(eq(sessions.id, sessionId), eq(sessions.createdBy, userId)))
            .returning({ id: sessions.id });

        if (deleted.length === 0) {
            return false;
        }

        await tx.delete(setsOfSessionsExercises).where(eq(setsOfSessionsExercises.sessionId, sessionId));
        return true;
    });
};
