import React, { useEffect, useMemo, useReducer } from "react";
import { evaluateBoolean } from "evalexpr";

import { FieldRenderer } from "./FieldRenderer";
import { ErrorText, FieldWrap, FormWrap, Label, SubmitBtn } from "./styles";
import type { FormSchema, Primitive } from "./types";
import { reducer, type FormState } from "./reducer";

export function FormRenderer({
  schema,
  initialValues = {},
  onSubmit,
}: {
  schema: FormSchema;
  initialValues?: Record<string, Primitive>;
  onSubmit: (data: Record<string, Primitive>) => void;
}) {
  const initialState: FormState = {
    values: initialValues || {},
    errors: {},
    touched: {},
  };
  const [state, dispatch] = useReducer(reducer, initialState);

  const visibleMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const field of schema.fields) {
      if (typeof field.visible === "boolean") {
        map[field.name] = field.visible;
      } else if (field.visible && field.visible.expr) {
        const res = evaluateBoolean(field.visible.expr, {
          form: state.values,
          context: schema.context,
        });
        map[field.name] = Boolean(res);
      }
    }
    return map;
  }, [schema, state.values]);

  useEffect(() => {
    for (const f of schema.fields) {
      if (!visibleMap[f.name]) {
        dispatch({ type: "setError", name: f.name, error: null });
        continue;
      }
      if (f.validations) {
        for (const rule of f.validations) {
          let ok = true;
          if (rule.type === "required") {
            const val = state.values[f.name];
            ok = !(val === undefined || val === null || val === "");
          } else if (rule.type === "min") {
            ok = Number(state.values[f.name]) >= Number(rule.value);
          } else if (rule.type === "max") {
            ok = Number(state.values[f.name]) <= Number(rule.value);
          } else if (
            rule.type === "pattern" &&
            rule.value &&
            typeof rule.value === "string"
          ) {
            const v = state.values[f.name] || "";
            ok = new RegExp(rule.value).test(v as string);
          } else if (rule.expr) {
            const r = evaluateBoolean(rule.expr, {
              form: state.values,
              context: schema.context,
            });
            ok = Boolean(r);
          }
          if (!ok) {
            dispatch({
              type: "setError",
              name: f.name,
              error: rule.message || "Invalid",
            });
            break;
          } else {
            dispatch({ type: "setError", name: f.name, error: null });
          }
        }
      } else {
        dispatch({ type: "setError", name: f.name, error: null });
      }
    }
  }, [state.values, visibleMap, schema]);

  function handleChange(name: string, value: Primitive) {
    dispatch({ type: "set", name, value });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    schema.fields.forEach((f) => dispatch({ type: "touch", name: f.name }));
    const data: Record<string, Primitive> = {};
    for (const f of schema.fields) {
      if (visibleMap[f.name]) data[f.name] = state.values[f.name] ?? null;
    }
    const hasError = Object.values(state.errors).some((v) => v);
    if (hasError) return;
    onSubmit(data);
  }

  return (
    <FormWrap onSubmit={handleSubmit} noValidate>
      {schema.title && <h2>{schema.title}</h2>}
      {schema.description && <p>{schema.description}</p>}
      {schema.fields.map((f) =>
        visibleMap[f.name] ? (
          <FieldWrap key={f.name}>
            {f.label && <Label htmlFor={f.name}>{f.label}</Label>}
            <FieldRenderer
              field={f}
              value={state.values[f.name] ?? ""}
              onChange={(v) => handleChange(f.name, v)}
            />
            {state.errors[f.name] && (
              <ErrorText>{state.errors[f.name]}</ErrorText>
            )}
          </FieldWrap>
        ) : null
      )}
      <div style={{ marginTop: 10 }}>
        <SubmitBtn type="submit">Submit</SubmitBtn>
      </div>
    </FormWrap>
  );
}
