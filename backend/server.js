const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Enable CORS
app.use(cors());

// Custom MIME types for MSIX packages
express.static.mime.define({
    'application/msix': ['msix'],
    'application/appxbundle': ['msixbundle'],
    'application/appinstaller': ['appinstaller'],
    'application/xml': ['appinstaller']
});

// Serve static files from packages folder
app.use('/packages', express.static(path.join(__dirname, 'packages'), {
    setHeaders: (res, filePath) => {
        if (filePath.endsWith('.msix')) {
            res.setHeader('Content-Type', 'application/msix');
            res.setHeader('Content-Disposition', 'attachment');
        } else if (filePath.endsWith('.appinstaller')) {
            res.setHeader('Content-Type', 'application/appinstaller');
            res.setHeader('Content-Disposition', 'attachment; filename="AppDemo.appinstaller"');
        } else if (filePath.endsWith('.cer')) {
            res.setHeader('Content-Type', 'application/x-x509-ca-cert');
            res.setHeader('Content-Disposition', 'attachment');
        }
    }
}));

// API: Get current version info
app.get('/api/version', (req, res) => {
    const appinstallerPath = path.join(__dirname, 'packages', 'AppDemo.appinstaller');

    try {
        const content = fs.readFileSync(appinstallerPath, 'utf-8');
        const versionMatch = content.match(/Version="([^"]+)"/);
        const version = versionMatch ? versionMatch[1] : 'Unknown';

        res.json({
            name: 'AppDemo',
            version: version,
            downloadUrl: `http://localhost:${PORT}/packages/AppDemo.appinstaller`,
            msixUrl: `http://localhost:${PORT}/packages/AppDemo.msix`
        });
    } catch (error) {
        res.status(500).json({ error: 'Cannot read version info' });
    }
});

// API: List available packages
app.get('/api/packages', (req, res) => {
    const packagesDir = path.join(__dirname, 'packages');

    try {
        if (!fs.existsSync(packagesDir)) {
            fs.mkdirSync(packagesDir);
        }

        const files = fs.readdirSync(packagesDir);
        const packages = files.map(file => ({
            name: file,
            url: `http://localhost:${PORT}/packages/${file}`,
            size: fs.statSync(path.join(packagesDir, file)).size
        }));

        res.json(packages);
    } catch (error) {
        res.json([]);
    }
});

// Home page with download links
app.get('/', (req, res) => {
    // Read version from appinstaller
    let version = 'Unknown';
    try {
        const appinstallerPath = path.join(__dirname, 'packages', 'AppDemo.appinstaller');
        const content = fs.readFileSync(appinstallerPath, 'utf-8');
        const versionMatch = content.match(/Version="([^"]+)"/);
        version = versionMatch ? versionMatch[1] : 'Unknown';
    } catch (e) { }

    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>AppDemo Store</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: 'Segoe UI', Arial, sans-serif; 
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
                }
                .container { 
                    text-align: center;
                    padding: 60px 40px;
                    background: rgba(255,255,255,0.1);
                    backdrop-filter: blur(10px);
                    border-radius: 20px;
                    border: 1px solid rgba(255,255,255,0.2);
                    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
                }
                h1 { 
                    color: white; 
                    font-size: 2.5rem;
                    margin-bottom: 10px;
                }
                .version {
                    color: #a78bfa;
                    font-size: 1.2rem;
                    margin-bottom: 40px;
                }
                .buttons {
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                }
                .btn { 
                    display: block;
                    padding: 18px 50px; 
                    color: white; 
                    text-decoration: none; 
                    border-radius: 12px; 
                    font-size: 1.1rem;
                    font-weight: 600;
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .btn-primary {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                }
                .btn-secondary {
                    background: rgba(255,255,255,0.15);
                    border: 1px solid rgba(255,255,255,0.3);
                }
                .btn:hover { 
                    transform: translateY(-2px);
                    box-shadow: 0 10px 30px rgba(102,126,234,0.4);
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>📦 AppDemo</h1>
                <p class="version">Version ${version}</p>
                <div class="buttons">
                    <a href="/packages/AppDemo.appinstaller" class="btn btn-primary">⬇️ Install App</a>
                    <a href="/packages/AppDemo.cer" class="btn btn-secondary">🔐 Download Certificate</a>
                </div>
            </div>
        </body>
        </html>
    `);
});

// Create packages folder if not exists
const packagesDir = path.join(__dirname, 'packages');
if (!fs.existsSync(packagesDir)) {
    fs.mkdirSync(packagesDir);
}

app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║     AppDemo Distribution Server                            ║
║     Running at: http://localhost:${PORT}                      ║
╠════════════════════════════════════════════════════════════╣
║  Endpoints:                                                ║
║    - /                          Home page                  ║
║    - /packages/AppDemo.appinstaller   Install file         ║
║    - /packages/AppDemo.msix           MSIX package         ║
║    - /api/version                     Version info         ║
╚════════════════════════════════════════════════════════════╝
    `);
});
