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
| All the texts, links, certificates, books, quiz questions and road signs | `src/lib/journey/content.js` |
| Skills and what they say when poked | `src/lib/journey/skills.js` |
| The text and buttons of one stop | `src/lib/journey/stops/` |
| The 3D scene of one stop | `src/lib/journey/sets/` |
| The road itself, how the camera rides on it, and in which order everything comes | `src/lib/journey/road.js`, `ride.js`, `trail.js` |
| The gates over the road and the signs next to it | `src/lib/journey/gates.js`, `roadside.js` |
| The colors of every stop, its card and its buttons | `src/lib/journey/palettes.js` |
| The logos of the tools in 3D | `src/lib/journey/logos/` |
| The logos between two stops (what they say is in `content.js`) | `src/lib/journey/wayside/` |
| Building the scene piece by piece, and every frame | `src/lib/journey/machine.js`, `start.js` |
| Air, light, glow, quality levels | `src/lib/journey/air.js`, `screen.js` |
| The Redis engine and its terminal | `src/lib/journey/redis.js`, `Terminal.svelte` |
| Project pages: facts | `src/routes/projects/[slug]/+page.server.js` |
| Project pages: titles, layout, galleries | `src/lib/project/` |
| Project pages: the 3D worlds and the camera in them | `src/lib/journey/worlds/`, `flight.js` |
| Cards, buttons, logo | `src/lib/Card.svelte`, `site.css` and `press.js`, `Logo.svelte` |
| Pictures for shared links, one per page, 1200 x 630 | `static/imgs/share/` |

A stop works without its 3D scene: the component holds the logic and only tells the scene what to play.

Slow devices lose sharpness and glow one level at a time. Browsers without WebGL get a recording of the same ride
(`Film.svelte`, which has to be filmed again when the road changes), and phones without WebGL a plain page. Visitors who ask for less motion get a camera that cuts instead of flying.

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
