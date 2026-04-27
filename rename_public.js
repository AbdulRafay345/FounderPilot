const fs = require('fs');
const path = require('path');

function renameInDir(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            renameInDir(fullPath);
        } else {
            let newName = file;
            // Rename from Founder Autopilot to FounderPilot
            newName = newName.replace(/Founder Autopilot/gi, 'FounderPilot');
            newName = newName.replace(/My Lindy/gi, 'FounderPilot');
            newName = newName.replace(/Lindy/gi, 'FounderPilot');
            newName = newName.replace(/v0/gi, 'FounderPilot');
            
            // Replace spaces with hyphens for better URL compatibility
            newName = newName.replace(/\s+/g, '-');
            // Remove multiple hyphens
            newName = newName.replace(/-+/g, '-');
            
            if (newName !== file) {
                const newFullPath = path.join(dir, newName);
                if (!fs.existsSync(newFullPath)) {
                    fs.renameSync(fullPath, newFullPath);
                    console.log(`Renamed: ${file} -> ${newName}`);
                } else if (fullPath !== newFullPath) {
                    // If it already exists, just delete the old one or merge? 
                    // Usually safer to just delete if it's a duplicate name after normalization
                    fs.unlinkSync(fullPath);
                    console.log(`Deleted duplicate: ${file} (normalized to ${newName})`);
                }
            }
        }
    }
}

renameInDir('./public');
console.log('Renaming complete.');
