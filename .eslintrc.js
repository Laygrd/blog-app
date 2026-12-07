module.exports = {
    env: {
        browser: true,
        es2021: true,
        jest: true,
    },
    extends: [
        'plugin:react/recommended',
    ],
    parser: '@typescript-eslint/parser',
    parserOptions: {
        ecmaFeatures: {
            jsx: true,
        },
        ecmaVersion: 'latest',
        sourceType: 'module',
    },
    plugins: [
        'react',
        '@typescript-eslint',
        'react-hooks',
        'i18next',
        'laygrd-plugin',
        'unused-imports'
    ],
    rules: {
        'react/jsx-indent': [2, 4],
        'react/jsx-indent-props': [2, 4],
        indent: [2, 4],
        'react/jsx-filename-extension': [
            2, { extensions: ['.js', '.jsx', '.tsx'] },
        ],
        'import/no-unresolved': 'off',
        'import/prefer-default-export': 'off',
        'no-unused-vars': 'off',
        'react/require-default-props': 'off',
        'react/react-in-jsx-scope': 'off',
        'react/jsx-props-no-spreading': 'off',
        'react/function-component-definition': 'off',
        'no-shadow': 'off',
        'import/extensions': 'off',
        'import/no-extraneous-dependencies': 'off',
        'no-underscore-dangle': 'off',
        'object-shorthand': 'off',
        'arrow-body-style': 'off',
        'no-use-before-define': 'off',
        'import/newline-after-import': 'off',
        'max-len': ['error', { code: 130, ignoreComments: true }],
        'jsx-a11y/click-events-have-key-events': 'off',
        'jsx-a11y/no-static-element-interactions': 'off',
        'react-hooks/rules-of-hooks': 'error', // Checks rules of Hooks
        'react-hooks/exhaustive-deps': 'error', // Checks effect dependencies
        'no-param-reassign': 'off',
        'i18next/no-literal-string': [
            'error', 
            {
                markupOnly: true, 
                ignoreAttribute: [
                    'data-testid', 'to', 'target',
                    'justify', 'align', 'direction', 'gap',
                    'role', 'ContainerTag', 'as', 'border',
                ]
            }
        ],
        'react/display-name': 'off',
        'no-undef': 'off',
        'laygrd-plugin/fsd-relative-path': ['error', { alias: '@' }],
        'laygrd-plugin/public-api-imports': ['error',
            { alias: '@', testFilesPatterns: ['**/*.test.*', '**/*.stories.*', '**/StoreDecorator.tsx'] }
        ],
        'laygrd-plugin/layer-imports': ['error',
            { alias: '@', ignoreImportPatterns: ['**/StoreProvider', '**/testing'] }
        ],
        'unused-imports/no-unused-imports': 'error'
    },
    globals: {
        __IS_DEV__: true,
    },
    overrides : [
        {
            files: ['**/src/**/*.test.{ts,tsx}'],
            rules: {
                "i18next/no-literal-string": "off"
            }
        },
        {
            files: ['**/src/**/*.stories.{ts,tsx}'],
            rules: {
                "max-len": "off"
            }
        },
        {
            files: './build/**/*.js',
            rules: {
                "max-len": "off"
            }
        }
    ]
};