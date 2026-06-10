// @ts-nocheck
import * as React from 'react'

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className = '', ...props }, ref) => (
    <label
      ref={ref}
      className={`text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 font-medium select-none ${className}`}
      {...props}
    />
  )
)

Label.displayName = 'Label'
