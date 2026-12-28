# Portfolio Library

A beautiful, customizable Svelte component library for creating professional portfolio websites. This library was converted from a traditional HTML/CSS/JS portfolio website into reusable Svelte components.

## Features

- 🎨 **Modern Design** - Clean, professional portfolio layout
- 📱 **Responsive** - Works perfectly on desktop and mobile devices
- 🔧 **Customizable** - Easy to customize with props
- 🚀 **Framework Agnostic** - Can be used in any Svelte project
- 💻 **TypeScript Support** - Full TypeScript declarations included
- ⚡ **Lightweight** - Minimal dependencies

## Components

### Main Component
- **Portfolio** - Complete portfolio layout with all sections

### Individual Components
- **Header** - Navigation header with mobile menu
- **Journey** - Every section as one scroll-driven 3D story. See [Where things are](#where-things-are).

## Where things are

| What | File |
|------|------|
| All the texts, numbers, links and screenshots of the road | `src/lib/journey/content.js` |
| The cards. `Steps.svelte` is the one with tabs: experience, tech stack and every project | `src/lib/journey/stops/` |
| The 3D scenes of the road | `src/lib/journey/sets/` |
| What the scenes are made of: screens, signs, people, furniture, system diagrams, bars | `src/lib/journey/sets/parts/` |
| The road itself, how the camera rides on it, and in which order everything comes | `src/lib/journey/road.js`, `ride.js`, `trail.js` |
| The entrances over the road | `src/lib/journey/gates.js` |
| The Cairo streets next to the road: houses, shops, street life, the people who walk there (`walkers.js`) | `src/lib/journey/worlds/city/` |
| The surroundings of the projects, and the props in them | `src/lib/journey/worlds/`, `worlds/things/` |
| How a prop is made, and what it is made of: wood, brick, cloth, metal | `src/lib/journey/worlds/mold.js`, `paint.js` |
| The colors of every stop, its card and its buttons | `src/lib/journey/palettes.js` |
| The logos of the tools in 3D | `src/lib/journey/logos/` |
| Building the scene piece by piece, and every frame | `src/lib/journey/machine.js`, `start.js` |
| Air, light, glow, quality levels | `src/lib/journey/air.js`, `screen.js` |
| The Redis engine and its terminal | `src/lib/journey/redis.js`, `Terminal.svelte` |
| Project pages: facts | `src/routes/projects/[slug]/+page.server.js` |
| Project pages: titles, layout, galleries | `src/lib/project/` |
| Project pages: the camera in their worlds | `src/lib/journey/flight.js` |
| Cards, buttons, logo | `src/lib/Card.svelte`, `site.css` and `press.js`, `Logo.svelte` |
| Pictures for shared links, one per page, 1200 x 630 | `static/imgs/share/` |

A stop works without its 3D scene: the component holds the logic and only tells the scene what to play.

Slow devices lose sharpness and glow one level at a time. Browsers without WebGL get a recording of the same ride
(`Film.svelte`, which has to be filmed again when the road changes), and phones without WebGL a plain page. Visitors who ask for less motion get a camera that cuts instead of flying.

## Working on the 3D props

There is a workbench that shows one prop, one person or one street at a time, with the light of the site:

```bash
npx vite --config tools/vite.config.js        # then open localhost:4180/tools/bench.html?show=people
node tools/shoot.cjs out.jpg 1400x800 "show=people&one=0&far=1.3&high=1.75&at=1.6"
```

Every file in `tools/shows/` is a show. `show=prop&of=park&prop=bench` shows any single prop. `turn`, `high`, `far` and `at` place the camera, `phone=1` builds the light version.

Animals, vehicles and a few soft things are sculpted in code (`tools/sculpt/models/`) and baked into `static/models/`.
After a change, bake them again and raise `EDITION` in `src/lib/journey/worlds/clay.js`, or visitors keep the old file:

```bash
node tools/sculpt/bake.mjs animals   # or things, vehicles
```

People are made in `tools/people/` from free MakeHuman data, see the README there.
Houses, trees, lamps, plants and more in `static/scans/` are photographed ones from Poly Haven, see `tools/scans/`.

Trees grow in `src/lib/journey/worlds/things/trees.js`, leaf by leaf, for the park and the city.

Nothing beside the road may stand in anything else. `shop.spread(group, list, road)` sees to that: small props step aside
or stay away, and a spot with `firm: true` (a landmark) keeps its place.

`node tools/speed.cjs 1440x810 /` rides the page on the graphics card of your own machine and prints the frame times.

## Installation

```bash
npm install portfolio-lib
```

## Usage

### Basic Usage

```svelte
<script>
  import { Portfolio } from 'portfolio-lib';
</script>

<Portfolio />
```

### Customized Usage

```svelte
<script>
  import { Portfolio } from 'portfolio-lib';
</script>

<Portfolio 
  name="Your Name"
  title="Your Title"
  motto="Your Motto"
  resumeUrl="https://your-resume-url.com"
  linkedinUrl="https://linkedin.com/in/your-profile"
  githubUrl="https://github.com/your-username"
/>
```

## Customization Props

### Portfolio Component

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `string` | `'Girgis Emad'` | Your name displayed in the hero section |
| `title` | `string` | `'Backend Software Engineer'` | Your professional title |
| `motto` | `string` | `'THE ONLY WAY IS UP'` | Your personal motto or tagline |
| `resumeUrl` | `string` | `'#'` | Link to your resume |
| `linkedinUrl` | `string` | `'#'` | Link to your LinkedIn profile |
| `githubUrl` | `string` | `'#'` | Link to your GitHub profile |

## Styling

The library uses CSS custom properties (CSS variables) for theming. You can override the default theme by setting these variables:

```css
:root {
  --night: #0d0718;
  --ink: #f3eefc;
  --soft: #bdb0d6;
  --hot: #a855ff;
}
```

## Dependencies

- **3D**: three.js, loaded after the text
- **External**: none. Fonts and icons ship with the site
- **Peer Dependencies**: Svelte ^5.0.0

## Development

This library was created using SvelteKit's library template. To contribute:

1. Clone the repository
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
4. Build the library: `npm run build`

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Credits

Original design inspiration from the HTML/CSS/JS portfolio by Girgis Emad (GARMA-A).
