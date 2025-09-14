import { Input, Select, Textarea } from "./styles";
import type { FieldSchema, Primitive } from "./types";

interface FieldRendererProps {
  field: FieldSchema;
  value: Primitive;
  onChange: (value: Primitive) => void;
}

const FieldRenderer = ({ field, value, onChange }: FieldRendererProps) => {
  switch (field.type) {
    case "text":
    case "number":
    case "date":
      return (
        <Input
          id={field.name}
          value={String(value)}
          placeholder={field.placeholder}
          onChange={(e) =>
            onChange(
              field.type === "number"
                ? e.target.value === ""
                  ? ""
                  : Number(e.target.value)
                : e.target.value
            )
          }
          type={
            field.type === "date"
              ? "date"
              : field.type === "number"
              ? "number"
              : "text"
          }
          {...field.attributes}
        />
      );
    case "textarea":
      return (
        <Textarea
          id={field.name}
          value={String(value)}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          {...field.attributes}
        />
      );
    case "select":
      return (
        <Select
          id={field.name}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          {...field.attributes}
        >
          <option value="">—</option>
          {field.options?.map((o) => (
            <option key={String(o.value)} value={String(o.value)}>
              {o.label}
            </option>
          ))}
        </Select>
      );
    case "checkbox":
      return (
        <div>
          <input
            id={field.name}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            {...field.attributes}
          />{" "}
          <span>{field.placeholder}</span>
        </div>
      );
    case "radio":
      return (
        <div>
          {field.options?.map((o) => (
            <label key={String(o.value)} style={{ display: "block" }}>
              <input
                type="radio"
                name={field.name}
                value={String(o.value)}
                checked={value === o.value}
                onChange={() => onChange(o.value)}
              />{" "}
              {o.label}
            </label>
          ))}
        </div>
      );
    default:
      return null;
  }
};

export { FieldRenderer };
