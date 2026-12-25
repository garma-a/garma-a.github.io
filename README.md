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
| Camera, rail, light, quality levels | `src/lib/journey/machine.js` |
| The Redis engine and its terminal | `src/lib/journey/redis.js`, `Terminal.svelte` |
| Project pages | `src/routes/projects/[slug]/`, opened by `src/lib/journey/Opening.svelte` |

A stop works without its 3D scene: the component holds the logic and only tells the scene what to play.

Slow devices lose sharpness and glow one level at a time. Browsers without WebGL get a recording of the same flight
(`Film.svelte`), and phones without WebGL a plain page. Visitors who ask for less motion get a camera that cuts instead of flying.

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
  --bg-color: #07080a;
  --text-color: #94a3b8;
  --white: #ffffff;
  --primary: #ff5a1f;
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
