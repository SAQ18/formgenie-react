import type { FormSchema } from "./types";

export const exampleSchema: FormSchema = {
  id: "example",
  title: "User registration",
  description: "A small form with inter-field validation and visibility",
  context: { country: "uk" },
  fields: [
    {
      name: "firstName",
      label: "First name",
      type: "text",
      visible: true,
      validations: [{ type: "required", message: "Required" }],
    },
    { name: "lastName", label: "Last name", type: "text" },
    {
      name: "age",
      label: "Age",
      type: "number",
      visible: true,
      validations: [
        { expr: "$age >= 0 && $age <= 120", message: "Invalid age" },
      ],
    },
    { name: "isStudent", label: "Student", type: "checkbox", visible: true },
    {
      name: "schoolName",
      label: "School name",
      type: "text",
      visible: { expr: "$isStudent == true" },
      validations: [
        { type: "required", message: "School required when student" },
      ],
    },
    {
      name: "countrySpecific",
      label: "Only UK",
      type: "text",
      visible: { expr: "@country == 'uk'" },
    },
  ],
};
