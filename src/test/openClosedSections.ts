// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent } from '@testing-library/react'

/** Test helper: opens every closed section on the page (the board keeps most of its content in them). */
export function openClosedSections(root: ParentNode = document) {
  for (const section of Array.from(root.querySelectorAll('[data-closed-section]'))) {
    if (section.getAttribute('data-open') === 'true') continue
    const button = section.querySelector('button[aria-expanded]')
    if (button) fireEvent.click(button)
  }
}
