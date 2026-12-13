import { and, eq } from "drizzle-orm";
import db from "@/db/index.js";
import { plans, collections } from "@/db/schemas/schema.ts";

export default async function verifyPlanCreatedByUser(planId, userId) {
    const match = await db
        .select({ id: plans.id })
        .from(plans)
        .innerJoin(collections, eq(plans.collectionId, collections.id))
        .where(and(eq(plans.id, planId), eq(collections.userId, userId)))
        .limit(1);

    return match.length > 0;
}