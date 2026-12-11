const calculateAllocations = (incomeAmountKobo, rules) => {
  if (
    !Number.isSafeInteger(incomeAmountKobo) ||
    incomeAmountKobo <= 0
  ) {
    throw new Error("Income must be a positive integer in kobo");
  }

  const activeRules = rules
    .filter((rule) => rule.isActive)
    .sort(
      (a, b) =>
        a.priority - b.priority ||
        new Date(a.createdAt) - new Date(b.createdAt)
    );

  const percentageTotal = activeRules
    .filter((rule) => rule.allocationType === "percentage")
    .reduce((total, rule) => total + rule.value, 0);

  if (percentageTotal > 100) {
    throw new Error("Total percentage allocations cannot exceed 100%");
  }

  const allocations = activeRules.map((rule) => {
    let amountKobo;

    if (rule.allocationType === "percentage") {
      const calculatedAmount =
  (BigInt(incomeAmountKobo) * BigInt(rule.value)) / 100n;

amountKobo = Number(calculatedAmount);
    } else if (rule.allocationType === "fixed") {
      amountKobo = rule.value;
    } else {
      throw new Error("Invalid allocation type");
    }

    return {
      ruleId: rule._id,
      name: rule.name,
      destinationType: rule.destinationType,
      beneficiary: rule.beneficiary || null,
      allocationType: rule.allocationType,
      amountKobo,
      priority: rule.priority,
    };
  });

  const totalAllocatedKobo = allocations.reduce(
    (total, allocation) => total + allocation.amountKobo,
    0
  );

  if (totalAllocatedKobo > incomeAmountKobo) {
    throw new Error("Allocations exceed available income");
  }

  return {
    incomeAmountKobo,
    totalAllocatedKobo,
    remainingBalanceKobo: incomeAmountKobo - totalAllocatedKobo,
    allocations,
  };
};

module.exports = { calculateAllocations };
