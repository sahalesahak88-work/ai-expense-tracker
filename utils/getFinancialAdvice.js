const getFinancialAdvice = async (
  totalBudget,
  totalIncome,
  totalSpend,
  categories = [],
  userQuestion = "" // 🆕 Optional: custom question
) => {
  console.log("Budget:", totalBudget, "Income:", totalIncome, "Spend:", totalSpend);

  const categorySummary = categories.length
    ? categories.map(
        (cat) => `- ${cat.name}: Spent ${cat.spent} AED out of ${cat.budget} AED`
      ).join("\n")
    : "No category-level data available.";

  // 🧠 Construct prompt with financial summary + user question
  const prompt = `
You are a financial assistant. Use the data below to answer the user's question clearly and helpfully.

User's Financial Summary:
- Total Income: ${totalIncome} AED
- Total Budget: ${totalBudget} AED
- Total Spend: ${totalSpend} AED

Category Breakdown:
${categorySummary}

User Question: "${userQuestion || "Give general budget advice."}"

Answer based only on the provided data. Do not make up information.
`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama3-70b-8192",
        messages: [
          {
            role: "user",
            content: prompt.trim(),
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", data);
      return "Sorry, I couldn't fetch advice. Please try again later.";
    }

    const advice = data.choices?.[0]?.message?.content;
    return advice || "No advice received.";
  } catch (error) {
    console.error("Advice Error:", error);
    return "Sorry, something went wrong.";
  }
};

export default getFinancialAdvice;
