// SPDX-License-Identifier: AGPL-3.0-only

/** RSA modulus bits for a menu choice such as "RSA-4096"; 3072 for anything else. */
export function rsaBitsFromChoice(choice: string): 2048 | 3072 | 4096 {
  const bits = parseInt(choice.split('-')[1] ?? '', 10)
  return bits === 2048 || bits === 4096 ? bits : 3072
}
