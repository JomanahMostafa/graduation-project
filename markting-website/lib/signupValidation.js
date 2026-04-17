import * as yup from "yup";

export const step1Schema = yup.object({
  hotelName: yup
    .string()
    .trim()
    .min(2, "Hotel name must be at least 2 characters")
    .max(100, "Hotel name is too long")
    .required("Hotel name is required"),
  city: yup
    .string()
    .trim()
    .min(2, "City is required")
    .required("City is required"),
  country: yup.string().required("Country is required"),
  rooms: yup
    .number()
    .typeError("Number of rooms must be a number")
    .integer("Rooms must be a whole number")
    .min(1, "At least 1 room is required")
    .max(9999, "Maximum 9999 rooms")
    .required("Number of rooms is required"),
});

export const step2Schema = yup.object({
  firstName: yup
    .string()
    .trim()
    .min(1, "First name is required")
    .required("First name is required"),
  lastName: yup
    .string()
    .trim()
    .min(1, "Last name is required")
    .required("Last name is required"),
  email: yup
    .string()
    .trim()
    .email("Please enter a valid email address")
    .required("Email is required"),
  phone: yup
    .string()
    .trim()
    .matches(/^\+?[0-9\s\-().]{7,20}$/, "Please enter a valid phone number")
    .required("Phone number is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    .matches(/[0-9]/, "Password must contain at least one number")
    .required("Password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
});

export const step3Schema = yup.object({
  planId: yup.string().oneOf(["basic", "pro", "enterprise"]).required(),
  billing: yup.string().oneOf(["monthly", "annual"]).required(),
});

/**
 * Validate a single step's fields and return a flat error map.
 * Returns {} on success. Does NOT throw.
 */
export async function validateStep(stepNumber, fields) {
  const schemas = { 1: step1Schema, 2: step2Schema, 3: step3Schema };
  const schema = schemas[stepNumber];
  if (!schema) return {};

  try {
    await schema.validate(fields, { abortEarly: false, stripUnknown: true });
    return {};
  } catch (err) {
    if (!err.inner) return {};
    return err.inner.reduce((acc, e) => {
      acc[e.path] = e.message;
      return acc;
    }, {});
  }
}
