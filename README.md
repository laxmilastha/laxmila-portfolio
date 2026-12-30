# Laxmila Shrestha, portfolio

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # static site in dist/, ready for any static host

## Editing

All text is in `src/content.ts`. No component needs changing.

- `contact`: fill in `value` and `href`. Empty entries stay hidden.
- `experience`: add optional `when` and `where` to show dates and employers.
- `projects`: case studies. `plate` sets the generated engraving for each note.

Colours and type are variables at the top of `src/styles/base.css`.

## Structure

- `src/sections`: one file per section, plus the case study overlay
- `src/components`: reusable pieces (elastic name, loupe, note plate, magnetic link, preloader)
- `src/gl/universe.ts`: the Three.js field, loaded separately
- `src/lib/field.ts`: what the 3D field does in each section
- `src/lib/guilloche.ts`: the engraved line behind every rosette

## Publishing

    npm run deploy

Builds the site and publishes it to https://laxmilastha.github.io/laxmila-portfolio/
