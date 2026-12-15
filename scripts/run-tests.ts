#!/usr/bin/env bun

/**
 * 运行 tests/ 下的全部测试，并在仓库根目录生成 validation.txt。
 *
 * 用法:
 *   bun scripts/run-tests.ts
 *   bun run test
 *
 * validation.txt 已被 .gitignore 忽略，用于本地/CI 留档。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

interface PackageJson {
    name?: string;
    version?: string;
    packageManager?: string;
}

interface JunitCase {
    name: string;
    failed: boolean;
}

interface TestSummary {
    tests: number;
    suites: number;
    pass: number;
    fail: number;
    skipped: number;
    durationMs: number;
    cases: JunitCase[];
}

type ExitSignal = string | null;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const VALIDATION_FILE = path.join(ROOT, 'validation.txt');
const TEST_DIR = path.join(ROOT, 'tests');
const TEST_TIMEOUT_MS = 120000;

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

function readPackageJson(): PackageJson {
    try {
        return JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as PackageJson;
    } catch {
        return {};
    }
}

function getGitHash(): string {
    try {
        return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
            cwd: ROOT,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
    } catch {
        return 'unknown';
    }
}

function stripAnsi(value: string): string {
    return value.replace(/\x1b\[[0-9;]*m/g, '');
}

function decodeXml(value = ''): string {
    return value
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
}

function getXmlAttr(attrs: string, name: string): string | null {
    const match = attrs.match(new RegExp(`\\b${name}="([^"]*)"`));
    return match ? decodeXml(match[1]) : null;
}

function parseJunit(xml: string | null): TestSummary | null {
    if (!xml) return null;

    const rootMatch = xml.match(/<testsuites\b([^>]*)>/);
    const rootAttrs = rootMatch ? rootMatch[1] : '';
    const tests = Number(getXmlAttr(rootAttrs, 'tests') || 0);
    const failures = Number(getXmlAttr(rootAttrs, 'failures') || 0);
    const skipped = Number(getXmlAttr(rootAttrs, 'skipped') || 0);
    const time = Number(getXmlAttr(rootAttrs, 'time') || 0);
    const suites = (xml.match(/<testsuite\b/g) || []).length;
    const cases: JunitCase[] = [];

    const testcaseRegex = /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
    let match: RegExpExecArray | null;
    while ((match = testcaseRegex.exec(xml)) !== null) {
        const body = match[2] || '';
        cases.push({
            name: getXmlAttr(match[1], 'name') || 'unknown',
            failed: /<failure\b/.test(body),
        });
    }

    return {
        tests,
        suites,
        pass: Math.max(0, tests - failures - skipped),
        fail: failures,
        skipped,
        durationMs: time * 1000,
        cases,
    };
}

function writeValidation(
    output: string,
    exitCode: number | null,
    signal: ExitSignal,
    junitXml: string | null
): void {
    const pkg = readPackageJson();
    const gitHash = getGitHash();
    const passed = exitCode === 0;
    const timestamp = new Date().toISOString();
    const bunGlobal = globalThis as typeof globalThis & {
        Bun?: { version?: string };
    };
    const versions = process.versions as Record<string, string | undefined>;
    const bunVersion = bunGlobal.Bun?.version || versions.bun || 'unknown';
    const bunPinned = typeof pkg.packageManager === 'string'
        ? pkg.packageManager.replace(/^bun@/, '').split('+')[0]
        : 'unknown';
    const parsed = parseJunit(junitXml);
    const bunPass = stripAnsi(output).match(/(\d+)\s+pass/);
    const bunFail = stripAnsi(output).match(/(\d+)\s+fail/);
    const summary: TestSummary = parsed || {
        tests: Number(bunPass?.[1] || 0) + Number(bunFail?.[1] || 0),
        suites: 0,
        pass: Number(bunPass?.[1] || 0),
        fail: Number(bunFail?.[1] || 0),
        skipped: 0,
        durationMs: 0,
        cases: [],
    };

    const lines = [
        '# Moe Markdown Viewer — Test Validation',
        '',
        `Generated: ${timestamp}`,
        `Project: ${pkg.name || 'unknown'} v${pkg.version || 'unknown'}`,
        `Git commit: ${gitHash}`,
        `Bun: ${bunVersion}`,
        `Package manager: bun@${bunPinned}`,
        `Command: bun test --timeout=${TEST_TIMEOUT_MS} --max-concurrency=1 --reporter=junit tests`,
        `Result: ${passed ? 'PASS' : 'FAIL'}`,
        `Exit code: ${exitCode === null ? 'null' : exitCode}${signal ? ` (signal: ${signal})` : ''}`,
        '',
        '## Summary',
        '',
        `tests: ${summary.tests}`,
        `suites: ${summary.suites}`,
        `pass: ${summary.pass}`,
        `fail: ${summary.fail}`,
        `cancelled: 0`,
        `skipped: ${summary.skipped}`,
        `todo: 0`,
        `duration_ms: ${Math.round(summary.durationMs)}`,
        '',
        '## Test cases',
        '',
    ];

    if (summary.cases.length > 0) {
        lines.push(...summary.cases.map((item) => `- ${item.name}${item.failed ? ' [FAIL]' : ''}`));
    } else {
        lines.push('- 未能从测试输出中解析出测试用例');
    }

    if (!passed) {
        const tail = stripAnsi(output).trim().split(/\r?\n/).slice(-120);
        lines.push('', '## Output (last 120 lines)', '', '```text', ...tail, '```');
    }

    fs.writeFileSync(VALIDATION_FILE, lines.join('\n') + '\n', 'utf8');
    console.log(`\n📄 测试验证文件已生成: ${path.relative(ROOT, VALIDATION_FILE)}`);
}

function main(): void {
    if (!fs.existsSync(TEST_DIR)) {
        console.error('❌ 未找到 tests/ 目录');
        process.exit(1);
    }

    const junitDir = fs.mkdtempSync(path.join(os.tmpdir(), 'moe-v2-tests-'));
    const junitPath = path.join(junitDir, 'junit.xml');
    const args = [
        'test',
        `--timeout=${TEST_TIMEOUT_MS}`,
        '--max-concurrency=1',
        '--reporter=junit',
        `--reporter-outfile=${junitPath}`,
        'tests',
    ];

    const child = spawn(process.execPath, args, {
        cwd: ROOT,
        stdio: ['inherit', 'pipe', 'pipe'],
    });

    let output = '';
    let finalized = false;

    function finalize(exitCode: number | null, signal: ExitSignal): void {
        if (finalized) return;
        finalized = true;

        let junitXml: string | null = null;
        try {
            if (fs.existsSync(junitPath)) {
                junitXml = fs.readFileSync(junitPath, 'utf8');
            }
        } catch (error) {
            output += `\n[读取 JUnit 输出失败] ${getErrorMessage(error)}\n`;
        }

        try {
            writeValidation(output, exitCode, signal, junitXml);
        } catch (error) {
            console.error(`⚠️ 生成 validation.txt 失败: ${getErrorMessage(error)}`);
        }

        try {
            fs.rmSync(junitDir, { recursive: true, force: true });
        } catch {
            // 清理临时目录失败不影响测试结果
        }

        process.exitCode = exitCode === 0 ? 0 : 1;
    }

    child.stdout?.on('data', (chunk: { toString(): string }) => {
        output += chunk.toString();
        process.stdout.write(chunk.toString());
    });
    child.stderr?.on('data', (chunk: { toString(): string }) => {
        output += chunk.toString();
        process.stderr.write(chunk.toString());
    });

    child.on('close', (code, signal) => finalize(code, signal));
    child.on('error', (error) => {
        output += `\n[无法启动测试进程] ${getErrorMessage(error)}\n`;
        console.error(`❌ 无法启动测试进程: ${getErrorMessage(error)}`);
        finalize(1, null);
    });
}

main();
