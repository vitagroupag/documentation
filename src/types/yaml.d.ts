// YAML files are loaded with yaml-loader, see docusaurus.config.ts.
declare module "*.yml" {
    const content: Record<string, any>;
    export default content;
}
