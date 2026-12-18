
export const validateRegister = ({ name, email, password, age }) => {
  const errors = {};

  if (!name.trim()) errors.name = "Name is required";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }

  if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    errors.password =
      "Password must have 8 characters, uppercase, lowercase and special character";
  }

  const ageNumber = Number(age);
  if (!Number.isInteger(ageNumber) || ageNumber < 18) {
    errors.age = "Age must be a whole number of at least 18";
  }

  return errors;
};

export const validateLogin = ({ email, password }) => {
  const errors = {};

  if (!email.trim()) errors.email = "Email is required";
  if (!password) errors.password = "Password is required";

  return errors;
};
