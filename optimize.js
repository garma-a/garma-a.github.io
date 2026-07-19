import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const staticDir = path.join(__dirname, 'static');
const srcDir = path.join(__dirname, 'src');

async function processDirectory(dir, isStatic = false) {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            await processDirectory(fullPath, isStatic);
        } else if (entry.isFile()) {
            if (isStatic && /\.(png|jpg|jpeg)$/i.test(entry.name)) {
                await compressImage(fullPath);
            } else if (!isStatic && /\.(svelte|js|ts|css)$/i.test(entry.name)) {
                await updateSourceFile(fullPath);
            }
        }
    }
}

async function compressImage(filePath) {
    try {
        const ext = path.extname(filePath);
        const newPath = filePath.slice(0, -ext.length) + '.webp';
        
        console.log(`Compressing ${filePath} -> ${newPath}`);
        
        await sharp(filePath)
            .webp({ quality: 80, effort: 6 })
            .toFile(newPath);
            
        await fs.unlink(filePath); // Delete old file
        console.log(`Deleted original ${filePath}`);
    } catch (err) {
        console.error(`Error processing image ${filePath}:`, err);
    }
}

async function updateSourceFile(filePath) {
    try {
        let content = await fs.readFile(filePath, 'utf8');
        let modified = false;

        // Replace image extensions
        const extRegex = /\.((png|jpg|jpeg))/gi;
        if (extRegex.test(content)) {
            content = content.replace(extRegex, '.webp');
            modified = true;
        }

        // Replace transition: all
        const transitionRegex = /transition\s*:\s*all\s+([^;]+);/g;
        if (transitionRegex.test(content)) {
            content = content.replace(transitionRegex, (match, timing) => {
                // Ensure we don't duplicate properties if the user had some other format
                return `transition: transform ${timing}, opacity ${timing}, background-color ${timing}, color ${timing}, border-color ${timing}, box-shadow ${timing};`;
            });
            modified = true;
        }

        // Add will-change to keyframes if they are heavy? 
        // Actually, let's keep it simple with transition: all replacement.

        if (modified) {
            await fs.writeFile(filePath, content, 'utf8');
            console.log(`Updated ${filePath}`);
        }
    } catch (err) {
        console.error(`Error updating file ${filePath}:`, err);
    }
}

async function main() {
    console.log('Starting optimization process...');
    
    // First, process all static images
    console.log('--- Processing Images ---');
    await processDirectory(staticDir, true);
    
    // Then, process all source files to update extensions and CSS
    console.log('--- Updating Source Files ---');
    await processDirectory(srcDir, false);
    
    console.log('Optimization complete!');
}

main().catch(console.error);
