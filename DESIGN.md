---
version: alpha
name: RiftWii
description: A menu for finding games, setting up a console and playing together.
colors:
  ground: "#02051c"
  panel: "#081633"
  ink: "#f5faff"
  body: "#d5e5fa"
  action: "#8feaff"
  focus: "#ffdc84"
typography:
  display:
    fontFamily: Rounded
    fontSize: "clamp(1.9rem, 3.6vw, 2.75rem)"
    fontWeight: 400
  body:
    fontFamily: Rounded
    fontSize: "1rem"
    lineHeight: 1.6
rounded:
  control: "12px"
  panel: "18px"
spacing:
  small: "12px"
  medium: "24px"
  large: "36px"
---

# RiftWii

Show the actual menu at its original aspect ratio. On Home, pair each screen with
the things a player can do there. On Features, let players switch between the
RiftPlay screens. Keep images still until the player makes a choice.

## Reading and navigation

Use the local Rounded face for headings, controls and short descriptions. Keep
system sans for long guide and tutorial instructions and monospace for paths
and codes. Use the title and section sizes in header.css. Keep the same header
and footer across pages.

Use the full 1200px width for browsing. Narrow the text column for reading.
Put long text on a dark blue panel. Within it, separate rows with space or a
rule. Save filled tiles for selectable items such as apps. Allow titles to
wrap on phones. Avoid repeated labels above headings and shadows on every row.

## Controls

Reserve solid ice blue with dark ink for the main action. Use outlines for
other buttons and underline links in prose. Keep controls at least 44px tall
where space allows. Keyboard focus uses a 3px gold outline with a 3px gap.
The light guide switches to dark blue links and a darker amber outline.
Keep warning, success and room status colors tied to their meanings.

## Preserve

Keep the gradient wordmark, animated title, moving sky, short page transition
and motion preferences. Do not extend the logo gradients to panels or controls.
Use the local menu screenshots and fonts. Keep the guide's light background
and its review notes.
