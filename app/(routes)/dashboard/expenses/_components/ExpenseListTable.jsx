import { db } from "@/utils/dbConfig";
import { Expenses } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { Trash } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

function ExpenseListTable({ expensesList, refreshData }) {
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7) // Default format: "YYYY-MM"
  );

  const deleteExpense = async (expense) => {
    const result = await db
      .delete(Expenses)
      .where(eq(Expenses.id, expense.id))
      .returning();

    if (result) {
      toast("Expense Deleted!");
      refreshData();
    }
  };

  // ✅ Filter expenses based on selected month and date format dd/mm/yyyy
  const filteredExpenses = expensesList.filter((expense) => {
    try {
      if (!expense.createdAt || !expense.createdAt.includes("/")) return false;

      const [day, month, year] = expense.createdAt.split("/");
      const isoDateString = `${year}-${month}-${day}`;
      const expenseDate = new Date(isoDateString);
      if (isNaN(expenseDate)) return false;

      const expenseMonth = expenseDate.getMonth() + 1;
      const expenseYear = expenseDate.getFullYear();

      const selectedDate = new Date(selectedMonth);
      const selectedMonthNum = selectedDate.getMonth() + 1;
      const selectedYear = selectedDate.getFullYear();

      return expenseMonth === selectedMonthNum && expenseYear === selectedYear;
    } catch {
      return false;
    }
  });

  return (
    <div className="mt-3">
      <h2 className="font-bold text-lg">Latest Expenses</h2>

      {/* Month filter input */}
      <div className="my-3">
        <label className="text-sm font-medium mr-2">Filter by Month:</label>
        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="border rounded p-2"
        />
      </div>

      {/* Table header */}
      <div className="grid grid-cols-4 rounded-tl-xl rounded-tr-xl bg-slate-200 p-2 mt-3">
        <h2 className="font-bold">Name</h2>
        <h2 className="font-bold">Amount</h2>
        <h2 className="font-bold">Date</h2>
        <h2 className="font-bold">Action</h2>
      </div>

      {/* Expenses List */}
      {filteredExpenses.length > 0 ? (
        filteredExpenses.map((expenses, index) => (
          <div
            key={index}
            className="grid grid-cols-4 bg-slate-50 border-b p-2"
          >
            <h2>{expenses.name}</h2>
            <h2>{expenses.amount}</h2>
            <h2>{expenses.createdAt}</h2>
            <h2
              onClick={() => deleteExpense(expenses)}
              className="text-red-500 cursor-pointer"
            >
              Delete
            </h2>
          </div>
        ))
      ) : (
        <p className="text-sm text-gray-500 mt-3">
          No expenses found for this month.
        </p>
      )}
    </div>
  );
}

export default ExpenseListTable;
