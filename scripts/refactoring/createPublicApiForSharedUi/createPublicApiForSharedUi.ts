import { Project } from "ts-morph";
import path from "path";
const project = new Project();

const isAbsolutePath = (p: string) => {
    return layers.some((layer) => p.startsWith(layer));
}

project.addSourceFilesAtPaths('src/**/*.ts');
project.addSourceFilesAtPaths('src/**/*.tsx');
const layers = ['app', 'pages', 'features', 'widgets', 'entities', 'shared'];


const files = project.getSourceFiles();

const uiPath = path.resolve(__dirname, '..', '..', '..', 'src', 'shared', 'ui')
const sharedUiDir = project.getDirectory(uiPath);
const sharedComponentDirs = sharedUiDir?.getDirectories();

console.log('\x1b[32m%s\x1b[0m', 'Generating Public API`s\n');

sharedComponentDirs?.forEach((directory) => {
    const directoryPath = directory.getPath();
    const indexFilePath = `${directoryPath}/index.ts`;
    const indexFile = directory.getSourceFile(indexFilePath);

    if (indexFile) {
        console.log(`${directoryPath}: index.ts already exists, skip`)
    } else if (!indexFile) {
        const sourceCode = `export * from "./${directory.getBaseName()}";\n`;
        const file = directory.createSourceFile(indexFilePath, sourceCode, { overwrite: true });

        file.save();
        console.log(`${directoryPath}: index.ts was missing, created new`)
    }
})

console.log('\x1b[32m%s\x1b[0m', '\nUpdating existing import`s\n');

const updatedList: Record<string, number> = {};

files.forEach((sourceFile) => {
    const importDeclarations = sourceFile.getImportDeclarations();

    importDeclarations.forEach((importDeclaration) => {
        const value = importDeclaration.getModuleSpecifierValue();
        const valueWithoutAlias = value.replace('@/', '');

        const segments = valueWithoutAlias.split('/');
        const isSharedLayer = segments?.[0] === 'shared';
        const isUiSlice = segments?.[1] === 'ui';

        if (isAbsolutePath(valueWithoutAlias) && isSharedLayer && isUiSlice && segments.length > 3) {
            const updatedImport = valueWithoutAlias.split('/').slice(0, 3).join('/');

            if (!updatedList[updatedImport]) {
                updatedList[updatedImport] = 1;
            } else {
                updatedList[updatedImport] += 1;
            }
            importDeclaration.setModuleSpecifier(`@/${updatedImport}`);
        }
    })
})

project.save();

console.log('\nUpdated imports list: \n');
console.log(updatedList);

