// SPDX-License-Identifier: AGPL-3.0-only

/** Option sets a lesson exercise (or ?vpnPreset=) can open the VPN workshop with. */
export const VPN_PRESETS = ['ml-dsa', 'slh-dsa', 'composite', 'ppk', 'rekey', 'cnsa2'] as const
export type VpnPreset = (typeof VPN_PRESETS)[number]
