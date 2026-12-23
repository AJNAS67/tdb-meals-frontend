import type { ComponentProps } from 'react'
import { Field, type FieldProps } from './Field'

interface SelectFieldProps
  extends FieldProps, Omit<ComponentProps<'select'>, 'id' | 'className' | 'children'> {
  /** Shown while nothing is chosen. */
  placeholder: string
  options: { value: string; label: string }[]
}

export function SelectField(props: SelectFieldProps) {
  const { label, hint, error, placeholder, options, ...selectProps } = props
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <select {...selectProps} {...control}>
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
