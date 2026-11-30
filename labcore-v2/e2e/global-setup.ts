import { execSync } from 'node:child_process';

/** Resets the development database to the documented demo data before the suite starts. */
export default function globalSetup(): void {
  resetDemoData();
}

export function resetDemoData(): void {
  execSync('npm run seed:reset -w @labcore/api', { stdio: 'pipe', cwd: process.cwd() });
}
