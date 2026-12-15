// server.ts - Moe Style Static HTTP Server with 404 Page Support
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== Configuration =====
const DIST_DIR = path.join(__dirname, 'dist', 'server');
const PORT: number = Number(process.env.PORT) || 8080;

// ===== Check if dist folder exists =====
if (!fs.existsSync(DIST_DIR)) {
    console.error('\x1b[31m%s\x1b[0m', '❌ Error: dist/server folder does not exist! Run bun run build first.');
    process.exit(1);
}

// ===== Terminal Colors & Emoji (Moe Style) =====
const c = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    fg: {
        red: '\x1b[31m',
        green: '\x1b[32m',
        yellow: '\x1b[33m',
        blue: '\x1b[34m',
        magenta: '\x1b[35m',
        cyan: '\x1b[36m',
    }
} as const;

// ===== MIME Types =====
const mimeTypes: Record<string, string> = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain',
    '.xml': 'application/xml',
};

function getMimeType(ext: string): string {
    return mimeTypes[ext] || 'application/octet-stream';
}

// ===== Logging (Moe Style) =====
function logRequest(req: http.IncomingMessage, status: number, size: number, time: number): void {
    const method = req.method;
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    const timestamp = new Date().toISOString();

    const statusColor = status >= 400 ? c.fg.red : c.fg.green;
    const statusStr = `${statusColor}${status}${c.reset}`;
    const methodStr = `${c.fg.cyan}${method}${c.reset}`;
    const pathStr = `${c.fg.yellow}${pathname}${c.reset}`;
    const sizeStr = size ? `${c.fg.magenta}${size}${c.reset}` : '';
    const timeStr = time ? `${c.fg.blue}${time}ms${c.reset}` : '';

    let emoji = '✨';
    if (status >= 500) emoji = '💥';
    else if (status >= 400) emoji = '😱';
    else if (status >= 300) emoji = '🔀';
    else emoji = '✅';

    console.log(
        `${c.dim}[${timestamp}]${c.reset} ${emoji} ${methodStr} ${pathStr} ${statusStr} ${sizeStr} ${timeStr}`
    );
}

// ===== HTTP Server =====
const server = http.createServer((req, res) => {
    const startTime = Date.now();
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    let pathname = parsedUrl.pathname;

    // Security: prevent directory traversal
    if (pathname.includes('..')) {
        res.statusCode = 403;
        res.end('Forbidden');
        logRequest(req, 403, 0, Date.now() - startTime);
        return;
    }

    // Default to index.html
    if (pathname === '/') {
        pathname = '/index.html';
    }

    const filePath = path.join(DIST_DIR, pathname);

    // Check file existence
    fs.stat(filePath, (err, stats) => {
        if (err) {
            // File not found → serve 404.html if exists
            const notFoundPath = path.join(DIST_DIR, '404.html');
            fs.readFile(notFoundPath, (err404, data) => {
                if (err404) {
                    // Fallback plain 404
                    res.statusCode = 404;
                    res.setHeader('Content-Type', 'text/plain');
                    res.end('404 Not Found');
                    logRequest(req, 404, 0, Date.now() - startTime);
                } else {
                    res.statusCode = 404;
                    res.setHeader('Content-Type', 'text/html');
                    res.end(data);
                    logRequest(req, 404, data.length, Date.now() - startTime);
                }
            });
            return;
        }

        // If it's a directory, try index.html
        if (stats.isDirectory()) {
            const indexFile = path.join(filePath, 'index.html');
            fs.readFile(indexFile, (errIndex, data) => {
                if (errIndex) {
                    // No index → serve 404.html
                    const notFoundPath = path.join(DIST_DIR, '404.html');
                    fs.readFile(notFoundPath, (err404, data404) => {
                        if (err404) {
                            res.statusCode = 404;
                            res.setHeader('Content-Type', 'text/plain');
                            res.end('404 Not Found');
                            logRequest(req, 404, 0, Date.now() - startTime);
                        } else {
                            res.statusCode = 404;
                            res.setHeader('Content-Type', 'text/html');
                            res.end(data404);
                            logRequest(req, 404, data404.length, Date.now() - startTime);
                        }
                    });
                    return;
                }
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/html');
                res.end(data);
                logRequest(req, 200, data.length, Date.now() - startTime);
            });
            return;
        }

        // Regular file
        const ext = path.extname(filePath);
        const mimeType = getMimeType(ext);
        fs.readFile(filePath, (errRead, data) => {
            if (errRead) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'text/plain');
                res.end('Internal Server Error');
                logRequest(req, 500, 0, Date.now() - startTime);
                return;
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', mimeType);
            res.end(data);
            logRequest(req, 200, data.length, Date.now() - startTime);
        });
    });
});

// ===== Start Server =====
server.listen(PORT, () => {
    const msg = `
    ✨ Moe Server ✨
    📁 Serving: ${DIST_DIR}
    🌐 Listening: http://localhost:${PORT}
    `;
    console.log(c.fg.magenta + c.bright + msg + c.reset);
});

// ===== Graceful Shutdown =====
process.on('SIGINT', () => {
    console.log('\n' + c.fg.yellow + '👋 Bye bye! Server shutting down.' + c.reset);
    process.exit(0);
});
