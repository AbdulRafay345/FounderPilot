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
            newName = newName.replace(/My Lindy/gi, 'Founder Autopilot');
            newName = newName.replace(/Lindy/gi, 'Founder Autopilot');
            newName = newName.replace(/v0/gi, 'Founder Autopilot');
            
            if (newName !== file) {
                const newFullPath = path.join(dir, newName);
                fs.renameSync(fullPath, newFullPath);
            }
        }
    }
}

renameInDir('./public');
console.log('Renaming complete.');
