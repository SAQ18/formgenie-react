// Imports
import { render, screen } from "@testing-library/react";
import { FieldRenderer } from "../FieldRenderer";
import { Primitive } from "../types";

/**
 * @jest-environment jsdom
 */

// Tests
test("Renders Field", async () => {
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
