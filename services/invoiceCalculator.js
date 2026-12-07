
const roundMoney = (value) => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

const calculateInvoice = ({
  items,
  discountType = "percentage",
  discountValue = 0,
  taxRate = 0,
}) => {
  // Validate items
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("At least one invoice item is required.");
  }

  // Validate discount type
  if (!["percentage", "fixed"].includes(discountType)) {
    throw new Error("Invalid discount type.");
  }

  const parsedDiscount = Number(discountValue);
  const parsedTaxRate = Number(taxRate);

  if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
    throw new Error("Invalid discount value.");
  }

  if (!Number.isFinite(parsedTaxRate) || parsedTaxRate < 0 || parsedTaxRate > 100) {
    throw new Error("Tax rate must be between 0 and 100.");
  }

  if (discountType === "percentage" && parsedDiscount > 100) {
    throw new Error("Percentage discount cannot exceed 100%.");
  }

  // Calculate individual item amounts
  const calculatedItems = items.map((item) => {
    const description = String(item.description || "").trim();
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);

    if (!description) {
      throw new Error("Every item must have a description.");
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new Error("Item quantity must be greater than zero.");
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error("Item price cannot be negative.");
    }

    const amount = roundMoney(quantity * unitPrice);

    return {
      description,
      quantity,
      unitPrice: roundMoney(unitPrice),
      amount,
    };
  });

  // Calculate subtotal
  const subtotal = roundMoney(
    calculatedItems.reduce((sum, item) => sum + item.amount, 0)
  );

  // Calculate discount
  let discountAmount = 0;

  if (discountType === "percentage") {
    discountAmount = roundMoney(
      (subtotal * parsedDiscount) / 100
    );
  } else {
    discountAmount = roundMoney(
      Math.min(parsedDiscount, subtotal)
    );
  }

  // Calculate taxable amount
  const taxableAmount = roundMoney(
    subtotal - discountAmount
  );

  // Calculate tax
  const taxAmount = roundMoney(
    (taxableAmount * parsedTaxRate) / 100
  );

  // Calculate final total
  const total = roundMoney(
    taxableAmount + taxAmount
  );

  return {
    items: calculatedItems,
    subtotal,
    discountType,
    discountValue: parsedDiscount,
    discountAmount,
    taxRate: parsedTaxRate,
    taxAmount,
    total,
  };
};

module.exports = calculateInvoice;

