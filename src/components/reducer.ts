import type { Primitive } from "./types";

export type FormState = {
  values: Record<string, Primitive>;
  errors: Record<string, string | null>;
  touched: Record<string, boolean>;
};

export type Action =
  | { type: "set"; name: string; value: Primitive }
  | { type: "setValues"; values: Record<string, Primitive> }
  | { type: "touch"; name: string }
  | { type: "setError"; name: string; error: string | null };

export function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case "set":
      return {
        ...state,
        values: { ...state.values, [action.name]: action.value },
      };
    case "setValues":
      return { ...state, values: { ...state.values, ...action.values } };
    case "touch":
      return { ...state, touched: { ...state.touched, [action.name]: true } };
    case "setError":
      return {
        ...state,
        errors: { ...state.errors, [action.name]: action.error },
      };
    default:
      return state;
  }
}
