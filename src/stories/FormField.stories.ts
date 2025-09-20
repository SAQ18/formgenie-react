import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import FormField from "../components/FormField";

const meta: Meta<typeof FormField> = {
  title: "Components/FormField",
  component: FormField,
  tags: ["autodocs"],
  argTypes: {
    field: { control: "object" },
    value: { control: "text" },
    onChange: { action: "changed" },
  },
};
export default meta;

type Story = StoryObj<typeof FormField>;

export const Default: Story = {
  args: {
    field: {
      name: "firstName",
      type: "text",
      label: "First Name",
      placeholder: "Enter your first name",
    },
    value: "",
    onChange: fn(),
  },
};

export const WithError: Story = {
  args: {
    field: {
      name: "email",
      type: "text",
      label: "Email",
      placeholder: "Enter your email",
      validations: [{ type: "required", message: "Email is required" }],
    },
    value: "invalid-email",
    onChange: fn(),
  },
};

export const Required: Story = {
  args: {
    field: {
      name: "username",
      type: "text",
      label: "Username",
      placeholder: "Enter your username",
      validations: [{ type: "required", message: "Username is required" }],
    },
    value: "",
    onChange: fn(),
  },
};
