import { memo } from "react";

const clean = (raw) =>
  raw
    .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 1776)
    .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632)
    .replace(/٫/g, ".")
    .replace(/[^\d.]/g, "")
    .replace(/(\..*)\./g, "$1");

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  suffix,
  className = "",
}) {
  return (
    <label className={`block min-w-0 ${className}`}>
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-[#5a6284] dark:text-[#a3abcd]">
          {label}
        </span>
      )}
      <span className="flex h-12 items-center rounded-xl border border-[#dde1ee] bg-[#f7f8fc] dark:border-[#2b3254] dark:bg-[#0e1224] dark:focus-within:border-[#6d7dff] dark:focus-within:bg-[#0e1224] px-4 transition focus-within:border-[#3b4fe0] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#3b4fe0]/10">
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-label={label || name}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(name, clean(e.target.value))}
          className="w-full min-w-0 bg-transparent text-base font-semibold tabular-nums outline-none placeholder:font-normal placeholder:text-[#a6abc2] dark:placeholder:text-[#555d80]"
        />
        {suffix && (
          <span className="ml-2 shrink-0 text-sm text-[#8b91ad]">{suffix}</span>
        )}
      </span>
    </label>
  );
}

export default memo(Field);
