import { nuiAction } from '../../lib/nuiAction'

export const calculatorActions = {
  press: (value: string) => nuiAction('phone:calculator:press', { value }),
  calculate: (expression: string, result: string) => nuiAction('phone:calculator:calculate', { expression, result }),
  clear: () => nuiAction('phone:calculator:clear', {}),
}
