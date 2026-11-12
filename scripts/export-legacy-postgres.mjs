import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const sourceRoot = process.env.KWINGS_LEGACY_ROOT || 'C:/projects/kwings';
const sourceEnvPath = path.join(sourceRoot, '.env');
const outputPath = process.argv[2] || 'C:/projects/kwings-php/storage/app/private/legacy-postgres-export.json';

function loadEnv(filePath) {
    const values = {};

    for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
        const match = line.match(/^\s*([^#=][^=]*)=(.*)$/);

        if (!match) {
            continue;
        }

        values[match[1].trim()] = match[2].trim().replace(/^"|"$/g, '');
    }

    return values;
}

const sourceEnv = loadEnv(sourceEnvPath);
const connectionString = sourceEnv.POSTGRES_URL_NON_POOLING || sourceEnv.DATABASE_URL;

if (!connectionString) {
    throw new Error(`No PostgreSQL connection string found in ${sourceEnvPath}`);
}

const requireFromSource = createRequire(path.join(sourceRoot, 'package.json'));
const { Client } = requireFromSource('pg');
const client = new Client({ connectionString });

const tables = [
    ['authors', 'Author'],
    ['tags', 'Tag'],
    ['posts', 'Post'],
    ['post_tag', '_PostToTag'],
    ['projects', 'Project'],
    ['enquiries', 'Enquiry'],
    ['replies', 'Reply'],
    ['services', 'Service'],
    ['teams', 'Team'],
    ['page_visits', 'PageVisit'],
    ['testimonials', 'Testimonial'],
    ['users', 'User'],
    ['partners', 'Partner'],
    ['settings', 'Setting'],
    ['job_posts', 'JobPost'],
    ['job_applications', 'JobApplication'],
    ['diaspora_projects', 'DiasporaProject'],
    ['diaspora_updates', 'DiasporaUpdate'],
    ['diaspora_comments', 'DiasporaComment'],
];

await client.connect();

try {
    const exported = {
        exported_at: new Date().toISOString(),
        source: {
            provider: 'postgresql',
            database: new URL(connectionString).pathname.replace(/^\//, ''),
        },
        tables: {},
    };

    for (const [targetTable, sourceTable] of tables) {
        const result = await client.query(`SELECT * FROM "${sourceTable}" ORDER BY 1`);
        exported.tables[targetTable] = result.rows;
        console.log(`${sourceTable}: ${result.rows.length}`);
    }

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(exported, null, 2), 'utf8');
    console.log(`Export written to ${outputPath}`);
} finally {
    await client.end();
}
