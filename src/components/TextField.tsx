import { useId, type ComponentProps } from 'react'
import { fieldClassName } from './fieldStyles'

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'id' | 'className'> {
  label: string
}

export function TextField({ label, ...props }: TextFieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input id={id} className={fieldClassName} {...props} />
    </div>
  )
}
