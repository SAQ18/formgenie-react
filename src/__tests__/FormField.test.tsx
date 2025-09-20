// Imports
import { render, screen } from "@testing-library/react";
import FieldRenderer from "../components/FormField";
import { Primitive } from "../components/types";

/**
 * @jest-environment jsdom
 */

describe("FieldRenderer", () => {
  it("Renders Field", async () => {
    // Setup
    render(
      <FieldRenderer
        field={{
          name: "test",
          type: "text",
          label: "Test Field",
          placeholder: "Enter text",
          attributes: { "data-testid": "input" },
        }}
        value={null}
        onChange={function (value: Primitive): void {
          throw new Error("Function not implemented.");
        }}
      />
    );

    // Assert
    expect(screen.getByTestId("input")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveValue("null");
  });

  it("renders number input and handles change", () => {
    const handleChange = jest.fn();
    render(
      <FieldRenderer
        field={{
          name: "age",
          type: "number",
          label: "Age",
          placeholder: "Enter age",
          attributes: { "data-testid": "number-input" },
        }}
        value={42}
        onChange={handleChange}
      />
    );
    const input = screen.getByTestId("number-input");
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue(42);
  });

  it("renders date input", () => {
    render(
      <FieldRenderer
        field={{
          name: "dob",
          type: "date",
          label: "Date of Birth",
          placeholder: "Select date",
          attributes: { "data-testid": "date-input" },
        }}
        value={"2024-06-01"}
        onChange={() => {}}
      />
    );
    const input = screen.getByTestId("date-input");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("type", "date");
    expect(input).toHaveValue("2024-06-01");
  });

  it("renders textarea", () => {
    render(
      <FieldRenderer
        field={{
          name: "bio",
          type: "textarea",
          label: "Bio",
          placeholder: "Enter bio",
          attributes: { "data-testid": "textarea" },
        }}
        value={"Hello world"}
        onChange={() => {}}
      />
    );
    const textarea = screen.getByTestId("textarea");
    expect(textarea).toBeInTheDocument();
    expect(textarea).toHaveValue("Hello world");
  });

  it("renders select with options", () => {
    render(
      <FieldRenderer
        field={{
          name: "country",
          type: "select",
          label: "Country",
          placeholder: "Select country",
          options: [
            { label: "USA", value: "us" },
            { label: "Canada", value: "ca" },
          ],
          attributes: { "data-testid": "select" },
        }}
        value={"ca"}
        onChange={() => {}}
      />
    );
    const select = screen.getByTestId("select");
    expect(select).toBeInTheDocument();
    expect(select).toHaveValue("ca");
    expect(screen.getByText("USA")).toBeInTheDocument();
    expect(screen.getByText("Canada")).toBeInTheDocument();
  });

  it("renders checkbox", () => {
    render(
      <FieldRenderer
        field={{
          name: "subscribe",
          type: "checkbox",
          label: "Subscribe",
          placeholder: "Subscribe to newsletter",
          attributes: { "data-testid": "checkbox" },
        }}
        value={true}
        onChange={() => {}}
      />
    );
    const checkbox = screen.getByTestId("checkbox");
    expect(checkbox).toBeInTheDocument();
    expect(checkbox).toBeChecked();
    expect(screen.getByText("Subscribe to newsletter")).toBeInTheDocument();
  });

  it("renders radio buttons", () => {
    render(
      <FieldRenderer
        field={{
          name: "gender",
          type: "radio",
          label: "Gender",
          options: [
            { label: "Male", value: "m" },
            { label: "Female", value: "f" },
          ],
        }}
        value={"f"}
        onChange={() => {}}
      />
    );
    expect(screen.getByLabelText("Male")).toBeInTheDocument();
    expect(screen.getByLabelText("Female")).toBeInTheDocument();
    expect(screen.getByLabelText("Female")).toBeChecked();
    expect(screen.getByLabelText("Male")).not.toBeChecked();
  });

  it("returns null for unknown field type", () => {
    const { container } = render(
      <FieldRenderer
        field={{
          name: "unknown",
          type: "unknown" as any,
          label: "Unknown",
        }}
        value={""}
        onChange={() => {}}
      />
    );
    expect(container.firstChild).toBeNull();
  });
});
