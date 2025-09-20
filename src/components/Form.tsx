import React, { useEffect, useMemo, useReducer } from "react";
import { evaluateBoolean } from "evalexpr";

import FormField from "./FormField";
import { ErrorText, FieldWrap, FormWrap, Label, SubmitBtn } from "./styles";
import type { FormSchema, Primitive, ValidationRule } from "./types";
import { reducer, type FormState } from "./reducer";

interface IFormRendererProps {
  schema: FormSchema;
  initialValues?: Record<string, Primitive>;
  onSubmit: (data: Record<string, Primitive>) => void;
}

const Form = ({ schema, initialValues = {}, onSubmit }: IFormRendererProps) => {
  const initialState: FormState = {
    values: initialValues || {},
    errors: {},
    touched: {},
  };
  const [state, dispatch] = useReducer(reducer, initialState);

  const fieldVisibilityMap = useMemo(() => {
    const visibilityStates: Record<string, boolean> = {};

    for (const fieldDefinition of schema.fields) {
      const fieldName = fieldDefinition.name;
      const visibilityConfig = fieldDefinition.visible;

      if (typeof visibilityConfig === "boolean") {
        // Direct boolean visibility
        visibilityStates[fieldName] = visibilityConfig;
      } else if (visibilityConfig?.expr) {
        // Expression-based visibility evaluation
        try {
          const evaluationResult = evaluateBoolean(visibilityConfig.expr, {
            form: state.values,
            context: schema.context,
          });
          visibilityStates[fieldName] = Boolean(evaluationResult);
        } catch {
          visibilityStates[fieldName] = false; // Default to false on evaluation error
        }
      }
    }

    return visibilityStates;
  }, [schema, state.values]);

  // Effect to validate fields whenever values or visibility change
  useEffect(() => {
    for (const fieldDefinition of schema.fields) {
      const fieldName = fieldDefinition.name;
      const isFieldVisible = fieldVisibilityMap[fieldName];
      const fieldValue = state.values[fieldName];

      // Clear errors for hidden fields
      if (!isFieldVisible) {
        dispatch({ type: "setError", name: fieldName, error: null });
        continue;
      }

      // Validate visible fields
      if (fieldDefinition.validations) {
        let validationPassed = true;
        let errorMessage: string | null = null;

        for (const validationRule of fieldDefinition.validations) {
          const isValidationPassed = validateField(
            fieldValue,
            validationRule,
            state.values,
            schema.context
          );

          if (!isValidationPassed) {
            validationPassed = false;
            errorMessage = validationRule.message || "Invalid";
            break;
          }
        }

        // Set error state based on validation result
        dispatch({
          type: "setError",
          name: fieldName,
          error: validationPassed ? null : errorMessage,
        });
      } else {
        // Clear errors for fields without validation rules
        dispatch({ type: "setError", name: fieldName, error: null });
      }
    }
  }, [state.values, fieldVisibilityMap, schema]);

  // Helper function to validate individual field values
  function validateField(
    fieldValue: any,
    rule: ValidationRule,
    formValues: Record<string, any>,
    context: any
  ): boolean {
    switch (rule.type) {
      case "required":
        return !(
          fieldValue === undefined ||
          fieldValue === null ||
          fieldValue === ""
        );

      case "min":
        return Number(fieldValue) >= Number(rule.value);

      case "max":
        return Number(fieldValue) <= Number(rule.value);

      case "pattern":
        if (rule.value && typeof rule.value === "string") {
          const valueToTest = fieldValue || "";
          return new RegExp(rule.value).test(valueToTest as string);
        }
        return true;

      default:
        // Handle expression-based validation
        if (rule.expr) {
          const evaluationResult = evaluateBoolean(rule.expr, {
            form: formValues,
            context: context,
          });
          return Boolean(evaluationResult);
        }
        return true;
    }
  }

  function handleChange(name: string, value: Primitive) {
    dispatch({ type: "set", name, value });
  }

  function handleFormSubmit(event: React.FormEvent) {
    event.preventDefault();

    // Mark all fields as touched to show validation errors
    schema.fields.forEach((fieldDefinition) =>
      dispatch({ type: "touch", name: fieldDefinition.name })
    );

    // Collect data from visible fields only
    const submissionData: Record<string, Primitive> = {};

    for (const fieldDefinition of schema.fields) {
      const fieldName = fieldDefinition.name;
      const isFieldVisible = fieldVisibilityMap[fieldName];

      if (isFieldVisible) {
        submissionData[fieldName] = state.values[fieldName] ?? null;
      }
    }

    // Check if there are any validation errors
    const hasValidationErrors = Object.values(state.errors).some(
      (errorMessage) => errorMessage
    );

    if (hasValidationErrors) {
      return; // Don't submit if there are errors
    }

    onSubmit(submissionData);
  }

  return (
    <FormWrap onSubmit={handleFormSubmit} noValidate>
      {schema.title && <h2>{schema.title}</h2>}
      {schema.description && <p>{schema.description}</p>}

      {schema.fields.map((fieldDefinition) => {
        const fieldName = fieldDefinition.name;
        const isFieldVisible = fieldVisibilityMap[fieldName];
        const fieldValue = state.values[fieldName] ?? "";
        const fieldError = state.errors[fieldName];

        if (!isFieldVisible) {
          return null;
        }

        return (
          <FieldWrap key={fieldName}>
            {fieldDefinition.label && (
              <Label htmlFor={fieldName}>{fieldDefinition.label}</Label>
            )}

            <FormField
              field={fieldDefinition}
              value={fieldValue}
              onChange={(newValue) => handleChange(fieldName, newValue)}
            />

            {fieldError && <ErrorText>{fieldError}</ErrorText>}
          </FieldWrap>
        );
      })}

      <div style={{ marginTop: 10 }}>
        <SubmitBtn type="submit">Submit</SubmitBtn>
      </div>
    </FormWrap>
  );
};

export default Form;
