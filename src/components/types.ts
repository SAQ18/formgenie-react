export type Primitive = string | number | boolean | null;

export interface GenericValue {
  [key: string]:
    | Primitive
    | Array<Primitive>
    | Array<GenericValue>
    | GenericValue;
}

export type FieldType =
  | "text"
  | "number"
  | "checkbox"
  | "select"
  | "radio"
  | "textarea"
  | "date";

export interface FieldSchema {
  name: string;
  label?: string;
  type: FieldType;
  placeholder?: string;
  options?: { label: string; value: Primitive }[];
  validations?: ValidationRule[];
  visible?: boolean | { expr: string };
  attributes?: Record<string, string>;
}

export interface FormSchema {
  id?: string;
  title?: string;
  description?: string;
  context: GenericValue;
  fields: FieldSchema[];
}

export interface ValidationRule {
  expr?: string;
  message?: string;
  type?: "required" | "min" | "max" | "pattern" | string;
  value?: Primitive;
}
