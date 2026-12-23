import { useId, type ComponentProps } from 'react'
import { fieldClassName } from './fieldStyles'

interface SelectFieldProps extends Omit<ComponentProps<'select'>, 'id' | 'className' | 'children'> {
  label: string
  /** Shown while nothing is chosen. */
  placeholder: string
  options: { value: string; label: string }[]
}

export function SelectField({ label, placeholder, options, ...props }: SelectFieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <select id={id} className={fieldClassName} {...props}>
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
