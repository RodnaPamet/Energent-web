const swc = [
    '@swc/jest',
    {
        jsc: {
            parser: { syntax: 'typescript', tsx: true },
            transform: { react: { runtime: 'automatic' } },
            target: 'es2022',
        },
        module: { type: 'commonjs' },
        sourceMaps: 'inline',
    },
];
const swcPlain = [
    '@swc/jest',
    { jsc: { parser: { syntax: 'ecmascript', jsx: true }, target: 'es2022' }, module: { type: 'commonjs' }, sourceMaps: 'inline' },
];

const shared = {
    rootDir: '.',
    transform: { '^.+\\.m?tsx?$': swc, '^.+\\.m?jsx?$': swcPlain },
    transformIgnorePatterns: ['node_modules/'],
    moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
    clearMocks: true,
    modulePathIgnorePatterns: ['<rootDir>/.next/'],
};

const config = {
    projects: [
        {
            ...shared,
            displayName: 'node',
            testEnvironment: 'node',
            testMatch: ['<rootDir>/tests/unit/**/*.test.ts', '<rootDir>/tests/guards/**/*.test.ts'],
        },
        {
            ...shared,
            displayName: 'jsdom',
            testEnvironment: 'jsdom',
            testMatch: ['<rootDir>/tests/rendered/**/*.test.tsx'],
            setupFilesAfterEnv: ['<rootDir>/tests/rendered/setup.ts'],
        },
        {
            ...shared,
            displayName: 'integration',
            testEnvironment: 'node',
            testMatch: ['<rootDir>/tests/integration/**/*.test.ts'],
        },
    ],
};

export default config;
