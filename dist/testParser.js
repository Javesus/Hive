"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestParser = void 0;
exports.parseTestText = parseTestText;
exports.parseTestFile = parseTestFile;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
// Generic JSONL parser with handler registration for different test types
class TestParser {
    constructor() {
        this.handlers = new Map();
    }
    registerHandler(kind, fn) {
        this.handlers.set(kind, fn);
    }
    async parseFile(filePath) {
        const fp = filePath !== null && filePath !== void 0 ? filePath : path_1.default.resolve(process.cwd(), 'tests.txt');
        const raw = await fs_1.promises.readFile(fp, 'utf8');
        return this.parseText(raw);
    }
    parseText(raw) {
        const lines = raw.split(/\r?\n/);
        const out = [];
        for (const line of lines) {
            const t = line.trim();
            if (!t)
                continue;
            if (t.startsWith('#') || t.startsWith('//'))
                continue;
            try {
                const obj = JSON.parse(t);
                const kind = obj.kind || 'default';
                let tc;
                if (this.handlers.has(kind)) {
                    tc = this.handlers.get(kind)(obj);
                }
                else {
                    tc = {
                        description: obj.description,
                        nodes: Array.isArray(obj.nodes) ? obj.nodes : [],
                        method: obj.method,
                        action: obj.action,
                        args: Array.isArray(obj.args) ? obj.args : [],
                        expected: obj.expected,
                        project: obj.project
                    };
                }
                out.push(tc);
            }
            catch (err) {
                // eslint-disable-next-line no-console
                console.warn(`Skipping malformed test line: ${t.slice(0, 120)}${t.length > 120 ? '...' : ''}`);
            }
        }
        return out;
    }
}
exports.TestParser = TestParser;
// convenience default parser matching existing behavior
function parseTestText(raw) {
    const p = new TestParser();
    return p.parseText(raw);
}
async function parseTestFile(filePath) {
    const p = new TestParser();
    return p.parseFile(filePath);
}
