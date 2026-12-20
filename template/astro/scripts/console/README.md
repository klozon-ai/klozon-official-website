# Publication console

The shuttle carries one revision from a shared store to review, publication and a scheduled check. Only the approval step changes the three client clocks. The console is a simulation for the Flora example. Nothing connects to the site API.

## Fabrication plan

- Chassis · four rubber feet, four mounting shoes, bottom pan, insulating seam, chamfered deck, four corner bolts, two cooling banks, front service hatch and ID plate.
- Server · plinth, case, lid, six heat sink fins, front panel, draft display, two drive caddies with individual catches and lights, power switch, air intake.
- Web monitor · foot, swivel pedestal, post, collar, support, back shell, glass, bezel, camera, indicator, vent slots.
- App and mini program · two dock beds with twin guide jaws, charging pads and contacts, two device shells, edge bands, glass, cameras, receivers, side buttons and bottom bars.
- Transport · two rails with a calibrated strip, two end stops with paired bolts, four index windows, carriage with four skids, carrier plate, latch blocks, socket, processor and four rows of contacts.
- Controls · recessed encoder with bezel and knurled cap, three function keys with sockets and four inspection lamps.

The build uses the MIT-licensed Anatomy kit (see LICENSE). Set ANATOMY_KIT to its kit directory if needed. Run `node scripts/console/build.mjs --audit` in template/astro. The checked-in SVG runs without the kit, including during SSR. The full X travel is divided into uniform audit samples. All moving parts ride the same pair of continuous straight rails. The SVG uses the same projected travel as the audit.

## Local verification

- The generated console contains 94 solids. The depth and clearance audit sampled 61 positions including both endpoints. The line test checked all four resting stages in both themes. The mobile and desktop screenshots are in docs/verification/screenshots at the site root.
- The browser suite checks the public clocks, draft display, approval, three-client check and keyboard navigation. Manual switching stops the tour. With reduced motion all stage changes are immediate. The animation uses simulated hours and no product permissions.
