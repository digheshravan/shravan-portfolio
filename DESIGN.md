---
name: Shravan Dige Portfolio
description: A portfolio arranged as a small museum. One continuous 3D scene follows the scroll, from a blue lacquered sculpture to a road with four project exhibits. Large serif headings, quiet system type, one blue accent.
colors:
  dark:
    bg: "#0c0e14"
    fg: "#f5f5f8"
    muted: "#b3b8c7"
    blue: "#94b4ff"
    line: "#ffffff26"
  light:
    bg: "#f4f2ed"
    fg: "#1b1b21"
    muted: "#585963"
    blue: "#213fc5"
    line: "#29293233"
typography:
  display: "'Times New Roman', serif"
  cardTitle: "Georgia, serif"
  body: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"
  label: "Menlo, monospace"
spacing:
  gutter: "5vw"
---

# Design System: Shravan Dige Portfolio

> Describes the museum design in `src/museum/`. Where this file and the code
> disagree, the code wins. Fix this file.

## Overview

- **Idea:** the portfolio is a place you travel through. Scrolling is the only
  way forward, and it moves a camera, not a stack of slides.
- **Signature:** the project grounds. A red car drives a road past four
  exhibits as the visitor scrolls, and the project card changes at each stop.
- **Bright elements:** the 3D objects carry the colour and material. The
  interface around them stays quiet.
- **Order:** Home, About, Skills, Projects, Experience, Recognition, Education,
  Contact.

## Colour

Colours are custom properties on `body`; `body.night` switches to dark, which is
the default. The visitor can change theme from the header or the reader.

| Role | Dark | Contrast | Light | Contrast |
|---|---|---|---|---|
| Background `--bg` | `#0c0e14` | | `#f4f2ed` | |
| Text `--fg` | `#f5f5f8` | 17.7:1 | `#1b1b21` | 15.3:1 |
| Secondary `--muted` | `#b3b8c7` | 9.7:1 | `#585963` | 6.2:1 |
| Accent `--blue` | `#94b4ff` | 9.4:1 | `#213fc5` | 7.3:1 |
| Hairline `--line` | `#ffffff26` | | `#29293233` | |

- **Blue is the one interface accent.** It marks labels, links, the current
  section, the active exhibit and progress.
- **The car is the one red object.** Don't use red in the interface.
- The exhibit reader sets its own versions of these properties on `#os`, over a
  painted blue wallpaper.

## Typography

| Role | Family | Size |
|---|---|---|
| Name (`h1`) | Times New Roman | `min(12.45vw, 19svh)` |
| Section headings | Times New Roman | about 46–145px, by section and width |
| Project card title | Georgia | `clamp(37px, 4.1vw, 63px)` |
| Body | System sans | 16–23px, fluid |
| Labels, dates, stacks | Menlo | 11–12px |

- Everything is a system font. Headings render slightly differently on Windows
  and Android, where Menlo and the Apple faces are missing.
- Display type has tight tracking (about −0.06em). Small text doesn't.
- Sentence case. Nothing below 11px.

## Layout

- Text sits on the left, about 43vw wide, with the 3D object on the right.
- At 780px and below, or in portrait, text moves to the top and the object below
  it. A soft fade behind the text keeps it readable over the scene.
- The project grounds are sticky for the length of the drive. The card stays in
  one place, and its size is set by the tallest project so the button never
  moves.
- The header holds five links, the theme button and Index. At 720px and below,
  the links move into Index.
- The footer holds progress, the rotation pause and the next stop.

## The scene

| Section | Object |
|---|---|
| Home | Lacquered blue trefoil knot on a stepped plinth |
| About | Desk with a silver 16-inch MacBook Pro that opens on the way down and shuts on the way back up |
| Skills | Four stacked slabs, one per skill group |
| Projects | Road, car and four exhibits: pages, bars, a medical cross, a steering wheel |
| Experience | Internship pass on a ribbon |
| Recognition | Medal |
| Education | Four stacked books |
| Contact | Twisted wire orbit |

- Fine twisted ribbons link one section's object to the next during travel.
- The camera follows the car's real position on the road, moving closer and
  lower near each exhibit. On wide screens the board fades out before it reaches
  the project card.
- **The car** is an original two-door coupe, modelled in code with no badges. Its
  body is one smooth surface, and the lights, vents and panel gaps are cut from
  it. Keep it unbranded.
- The two front exhibits are lower, with their pins in front, so they never hide
  the car on the far straight.
- Privacy: the internship pass shows the company, role, city and dates only.

## Motion

- **Rotation:** the home sculpture turns once every 44 seconds. It stops while
  dragged, paused, or with a dialog open.
- **Card change:** old copy leaves in 145ms, new copy arrives in 225ms, each
  moving 12px in the direction of travel.
- **Driving:** the car squats as it pulls away, dips and brightens its brake
  lights as it slows, and leans in the bend. Scrolling back up reverses it, with
  its reversing lights on.
- **Section copy** fades and rises as its section arrives, driven by the scroll.
  Browsers without scroll-driven animations show it in place.
- **Slow devices:** the 3D drops resolution first, then moving shadows and the
  car's lacquer. Text stays sharp, because it is never part of the 3D. The soft
  contact shadows stay, so objects still sit on the ground.
- **Hover:** colour, plus a 4px shift in Index rows and a 5px lift in the
  reader's dock.
- **Reduced motion:** no rotation, travel or transitions. Each section shows
  its object still. Styles are gated on `html.reduced-motion`, not the media
  query, so the `?motion=` override works.

## Shapes

- Main actions and Index are pills. The project card is 23px, dialogs 18–24px,
  the reader window 17px and controls inside it 8–12px.
- Shadows are soft and neutral, and only used on surfaces that float over the
  scene.

## Do

- Keep the scene's colour in the objects and the interface quiet.
- Keep controls off the road and the exhibits.
- Label example data as sample data, and planned work as in development.
- Check both themes, 375px width and `?motion=reduced` after any visual change.

## Don't

- Add a second interface accent.
- Add looping motion without a way to stop it.
- Put text over a busy part of the scene without the fade behind it.
- Add internship project details to the pass or anywhere else.
