import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormRenderer } from "../FormRenderer";
import type { FormSchema } from "../types";

const basicSchema: FormSchema = {
  title: "Test Form",
  description: "A simple form",
  fields: [
    {
      name: "username",
      label: "Username",
      type: "text",
      validations: [{ type: "required", message: "Required" }],
      visible: true,
    },
    {
      name: "age",
      label: "Age",
      type: "number",
      validations: [
        { type: "min", value: 18, message: "Too young" },
        { type: "max", value: 99, message: "Too old" },
      ],
      visible: true,
    },
    {
      name: "secret",
      label: "Secret",
      type: "text",
      visible: { expr: "$age > 20" },
    },
  ],
  context: {},
};

describe("FormRenderer", () => {
  it("renders form title and description", () => {
    render(<FormRenderer schema={basicSchema} onSubmit={jest.fn()} />);
    expect(screen.getByText("Test Form")).toBeInTheDocument();
    expect(screen.getByText("A simple form")).toBeInTheDocument();
  });

  it("renders all visible fields", () => {
    render(<FormRenderer schema={basicSchema} onSubmit={jest.fn()} />);
    expect(screen.getByLabelText("Username")).toBeInTheDocument();
    expect(screen.getByLabelText("Age")).toBeInTheDocument();
    // "Secret" field should not be visible initially
    expect(screen.queryByLabelText("Secret")).not.toBeInTheDocument();
  });

  it("shows validation error for required field", async () => {
    render(<FormRenderer schema={basicSchema} onSubmit={jest.fn()} />);
    await userEvent.click(screen.getByText("Submit"));
    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  it("shows min/max validation errors", async () => {
    render(<FormRenderer schema={basicSchema} onSubmit={jest.fn()} />);
    await userEvent.type(screen.getByLabelText("Age"), "10", { delay: 1 });
    await userEvent.click(screen.getByText("Submit"));
    expect(screen.getByText("Too young")).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText("Age"));
    await userEvent.type(screen.getByLabelText("Age"), "120", { delay: 1 });
    await userEvent.click(screen.getByText("Submit"));
    expect(screen.getByText("Too old")).toBeInTheDocument();
  });

  it("shows/hides fields based on visibility expression", async () => {
    render(<FormRenderer schema={basicSchema} onSubmit={jest.fn()} />);
    // Initially, "secret" is hidden
    expect(screen.queryByLabelText("Secret")).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Age"), "25", { delay: 1 });
    // Now, "secret" should be visible
    expect(screen.getByLabelText("Secret")).toBeInTheDocument();
  });

  it("calls onSubmit with correct data when valid", async () => {
    const handleSubmit = jest.fn();
    render(<FormRenderer schema={basicSchema} onSubmit={handleSubmit} />);
    await userEvent.type(screen.getByLabelText("Username"), "bob", {
      delay: 1,
    });
    await userEvent.type(screen.getByLabelText("Age"), "30", { delay: 1 });
    await userEvent.click(screen.getByText("Submit"));
    expect(handleSubmit).toHaveBeenCalledWith({
      username: "bob",
      age: 30,
      secret: null, // secret field is visible but not filled
    });
  });

  it("does not submit if there are errors", async () => {
    const handleSubmit = jest.fn();
    render(<FormRenderer schema={basicSchema} onSubmit={handleSubmit} />);
    await userEvent.type(screen.getByLabelText("Age"), "10", { delay: 1 });
    await userEvent.click(screen.getByText("Submit"));
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it("renders custom error message from validation", async () => {
    const schema: FormSchema = {
      ...basicSchema,
      fields: [
        {
          name: "email",
          label: "Email",
          type: "text",
          validations: [
            {
              type: "pattern",
              value: "^[^@]+@[^@]+$",
              message: "Invalid email",
            },
          ],
          visible: true,
        },
      ],
    };
    render(<FormRenderer schema={schema} onSubmit={jest.fn()} />);
    await userEvent.type(screen.getByLabelText("Email"), "bademail", {
      delay: 1,
    });
    await userEvent.click(screen.getByText("Submit"));
    expect(screen.getByText("Invalid email")).toBeInTheDocument();
  });
});
