import type { ComponentProps } from 'react'
import { Field, type FieldProps } from './Field'

type TextFieldProps = FieldProps & Omit<ComponentProps<'input'>, 'id' | 'className'>

export function TextField({ label, hint, error, ...props }: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <input {...props} {...control} />}
    </Field>
  )
}
