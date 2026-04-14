/**
 * Run all European country scraping scripts sequentially
 * Usage: node src/runAllEurope.js
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCRAPER_PATH = join(__dirname, 'scraper.js');

// European countries with both male and female
const EUROPEAN_COUNTRIES = [
  { code: 'AD', name: 'Andorra' },
  { code: 'AL', name: 'Albania' },
  { code: 'AT', name: 'Austria' },
  { code: 'BA', name: 'Bosnia and Herzegovina' },
  { code: 'BE', name: 'Belgium' },
  { code: 'BG', name: 'Bulgaria' },
  { code: 'BY', name: 'Belarus' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'CY', name: 'Cyprus' },
  { code: 'CZ', name: 'Czech Republic' },
  { code: 'DE', name: 'Germany' },
  { code: 'DK', name: 'Denmark' },
  { code: 'EE', name: 'Estonia' },
  { code: 'ES', name: 'Spain' },
  { code: 'FI', name: 'Finland' },
  { code: 'FR', name: 'France' },
  { code: 'GB', name: 'Great Britain' },
  { code: 'GR', name: 'Greece' },
  { code: 'HR', name: 'Croatia' },
  { code: 'HU', name: 'Hungary' },
  { code: 'IE', name: 'Ireland' },
  { code: 'IS', name: 'Iceland' },
  { code: 'IT', name: 'Italy' },
  { code: 'LI', name: 'Liechtenstein' },
  { code: 'LT', name: 'Lithuania' },
  { code: 'LU', name: 'Luxembourg' },
  { code: 'LV', name: 'Latvia' },
  { code: 'MC', name: 'Monaco' },
  { code: 'MD', name: 'Moldova' },
  { code: 'ME', name: 'Montenegro' },
  { code: 'MT', name: 'Malta' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'NO', name: 'Norway' },
  { code: 'PL', name: 'Poland' },
  { code: 'PT', name: 'Portugal' },
  { code: 'RO', name: 'Romania' },
  { code: 'RS', name: 'Serbia' },
  { code: 'SE', name: 'Sweden' },
  { code: 'SI', name: 'Slovenia' },
  { code: 'SK', name: 'Slovakia' },
  { code: 'UK', name: 'United Kingdom' },
];

const GENDERS = ['male', 'female'];

function runScraper(country, gender) {
  return new Promise((resolve, reject) => {
    const child = spawn('node', [SCRAPER_PATH, country, gender], {
      stdio: 'inherit',
      shell: false,
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Process exited with code ${code}`));
      }
    });

    child.on('error', (err) => {
      reject(err);
    });
  });
}

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const total = EUROPEAN_COUNTRIES.length * GENDERS.length;
  let current = 0;
  const startTime = Date.now();

  console.log(`\n=== Starting European Scraping ===`);
  console.log(`Total tasks: ${total} (${EUROPEAN_COUNTRIES.length} countries × 2 genders)\n`);

  for (const country of EUROPEAN_COUNTRIES) {
    for (const gender of GENDERS) {
      current++;
      const taskName = `${country.code} ${gender}`;
      const progress = `[${current}/${total}]`;

      console.log(`\n${progress} Starting: ${country.name} (${taskName})`);
      console.log('─'.repeat(60));

      try {
        await runScraper(country.code, gender);
        const elapsed = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
        console.log(`\n✓ Completed: ${taskName} (${elapsed} min elapsed)`);
      } catch (err) {
        console.error(`\n✗ Failed: ${taskName} - ${err.message}`);
        // Continue with next task even if one fails
      }

      // Small delay between tasks to avoid overwhelming the server
      if (current < total) {
        await delay(2000);
      }
    }
  }

  const totalTime = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
  console.log(`\n\n=== All European Scraping Complete ===`);
  console.log(`Total time: ${totalTime} minutes`);
  console.log(`Completed: ${current}/${total} tasks\n`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
