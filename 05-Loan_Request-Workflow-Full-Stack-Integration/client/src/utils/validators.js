export const LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];

export const validateRequestForm = ({ loanType, amount, tenureMonths, purpose }) => {
  const errors = [];

  if (!loanType || !LOAN_TYPES.includes(loanType)) {
    errors.push("Loan type must be HOME, PERSONAL, EDUCATION, or VEHICLE.");
  }

  const numAmount = Number(amount);
  if (amount === "" || amount === null || amount === undefined || Number.isNaN(numAmount)) {
    errors.push("Amount is required.");
  } else if (numAmount < 10000 || numAmount > 10000000) {
    errors.push("Amount must be between 10,000 and 10,000,000.");
  }

  const numTenure = Number(tenureMonths);
  if (
    tenureMonths === "" ||
    tenureMonths === null ||
    tenureMonths === undefined ||
    Number.isNaN(numTenure)
  ) {
    errors.push("Tenure in months is required.");
  } else if (!Number.isInteger(numTenure) || numTenure < 6 || numTenure > 360) {
    errors.push("Tenure must be a whole number between 6 and 360 months.");
  }

  const trimmedPurpose = typeof purpose === "string" ? purpose.trim() : "";
  if (!trimmedPurpose) {
    errors.push("Purpose is required.");
  } else if (trimmedPurpose.length < 10 || trimmedPurpose.length > 200) {
    errors.push("Purpose must be between 10 and 200 characters.");
  }

  return errors;
};

export const validateRemarks = (remarks, required = false) => {
  const trimmed = typeof remarks === "string" ? remarks.trim() : "";
  if (required && !trimmed) {
    return "Remarks are required when rejecting a request";
  }
  if (trimmed.length > 300) {
    return "Remarks cannot exceed 300 characters.";
  }
  return null;
};

export const extractApiError = (err) => {
  if (!err.response) {
    return {
      message: err.friendlyMessage || "Cannot reach the server. Please try again.",
      errors: [],
    };
  }
  return {
    message: err.response.data?.message || "Something went wrong",
    errors: err.response.data?.errors || [],
  };
};