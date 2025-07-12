import { db } from "@/utils/dbConfig";
import { Budgets, Expenses } from "@/utils/schema";
import { eq, getTableColumns, sql } from "drizzle-orm";

export const getCategoryData = async (userEmail) => {
  const result = await db
    .select({
      ...getTableColumns(Budgets),
      spent: sql`sum(${Expenses.amount})`.mapWith(Number),
    })
    .from(Budgets)
    .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
    .where(eq(Budgets.createdBy, userEmail))
    .groupBy(Budgets.id);

  return result.map((row) => ({
    name: row.name,
    budget: Number(row.amount),
    spent: row.spent || 0,
  }));
};
