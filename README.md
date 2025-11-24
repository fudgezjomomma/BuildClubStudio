# 🧱 LEGO 3D Instructions Viewer

A modern web application for viewing LEGO building instructions in 3D. Upload `.mpd` or `.ldr` files and navigate through building steps with an interactive 3D viewer.

## Features

- 📂 **File Upload**: Support for LDraw `.mpd` and `.ldr` file formats
- 🎯 **Step-by-Step Navigation**: Navigate through building instructions step by step
- 🔄 **3D Viewer**: Interactive 3D visualization with orbit controls
- 🎨 **Color Support**: Accurate LEGO color rendering
- 📱 **Responsive Design**: Works on desktop and mobile devices
- ⚡ **Fast Performance**: Built with Vite for optimal speed

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd BuildClubStudio
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

1. **Upload a File**: Click the upload area or drag and drop an `.mpd` or `.ldr` file
2. **Navigate Steps**: Use the Previous/Next buttons to move through building steps
3. **Interact with 3D View**:
   - Left click + drag to rotate
   - Right click + drag to pan
   - Scroll to zoom in/out
4. **Load New File**: Click "Load New File" to upload a different model

## File Format Support

This viewer supports the LDraw file format:

- **`.mpd`** (Multi-Part Document): Contains multiple models in a single file
- **`.ldr`** (LDraw Model): Single model file

### Where to Get LEGO Files

- [LDraw Official Parts Library](https://www.ldraw.org/)
- [Rebrickable](https://rebrickable.com/) - Community-created models
- Create your own using [LeoCAD](https://www.leocad.org/) or [Bricklink Studio](https://www.bricklink.com/v3/studio/download.page)

## Technical Stack

- **React 18**: UI framework
- **TypeScript**: Type-safe development
- **Three.js**: 3D rendering engine
- **React Three Fiber**: React renderer for Three.js
- **@react-three/drei**: Useful helpers for Three.js
- **Vite**: Build tool and dev server

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready to deploy to any static hosting service.

## Project Structure

```
src/
├── components/
│   └── LegoViewer.tsx      # 3D viewer component
├── parser/
│   └── ldrawParser.ts      # LDraw/MPD file parser
├── App.tsx                 # Main application component
├── App.css                 # Application styles
├── main.tsx               # Entry point
└── index.css              # Global styles
```

## How It Works

1. **File Parsing**: The parser reads `.mpd`/`.ldr` files and extracts:
   - Part placements (type 1 commands)
   - Building steps (marked by `0 STEP` commands)
   - Colors and transformations

2. **3D Rendering**: Each part is rendered as a 3D box with:
   - Correct position and rotation from the LDraw file
   - Approximate dimensions based on common LEGO parts
   - Accurate LEGO colors

3. **Step Navigation**: The viewer accumulates parts from each step, showing the progressive building process

## Limitations & Future Improvements

Current limitations:
- Parts are rendered as simple boxes (not exact geometries)
- Limited part library (common bricks/plates)
- No texture support

Potential improvements:
- Load actual LDraw part geometries (.dat files)
- Support for all LDraw commands (lines, triangles, quads)
- Part caching for better performance
- Animation between steps
- Search and highlight specific parts
- Export to other 3D formats

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT License - feel free to use this project for any purpose.

## Acknowledgments

- [LDraw](https://www.ldraw.org/) - The standard for LEGO CAD
- [Three.js](https://threejs.org/) - 3D graphics library
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber/) - React renderer for Three.js

## Support

For questions or issues, please open an issue on GitHub.

Happy building! 🧱
