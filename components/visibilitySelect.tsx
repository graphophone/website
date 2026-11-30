"use client";

import { Globe, Lock } from "phosphor-react";
import React from "react";
import { NativeSelect, NativeSelectOption } from "./ui/native-select";

const visibilityOptions = [
  { label: "Public", value: "public", icon: <Globe /> },
  { label: "Private", value: "private", icon: <Lock /> },
];

type Props = Omit<React.ComponentProps<typeof NativeSelect>, "icon">;

function VisibilitySelect(props: Props) {
  return (
    <NativeSelect
      {...props}
      icon={visibilityOptions.find(option => option.value === props.value)?.icon}
    >
      {visibilityOptions.map(option => (
        <NativeSelectOption key={option.value} value={option.value}>
          {option.label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

export default VisibilitySelect;
