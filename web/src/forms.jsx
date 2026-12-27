import React from "react";
import { roles } from "./content";
export function Select({ label, options, value, set }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export function Role(props) {
  return <Select label="Target role" options={Object.keys(roles)} {...props} />;
}
