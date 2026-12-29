import {useMemo, type ReactNode} from "react";
import Layout from "@theme/Layout";
import useBrokenLinks from "@docusaurus/useBrokenLinks";
import {useColorMode} from "@docusaurus/theme-common";
import {ApiReferenceReact, type AnyApiReferenceConfiguration} from "@scalar/api-reference-react";

import "./styles.css";

type Operation = {operationId?: string; tags?: string[]};

type OpenApiDocument = {
    info?: {title?: string};
    paths?: Record<string, Record<string, Operation>>;
    tags?: {name: string}[];
};

const HTTP_METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"];

// The anchors of the API references have the form "#tag/ADL-1.4-TEMPLATE" and "#tag/EHR/operation/createEhr".
// The documentation pages and external sites link to them, so they do not follow the defaults of Scalar.
const tagSlug = (name = ""): string => name.trim().replace(/[^\w.]+/g, "-");

const operationSlug = (operation: {operationId?: string; method: string; path: string}): string =>
    operation.operationId ? `operation/${operation.operationId}` : `${operation.method}${operation.path}`;

const baseConfiguration = {
    generateTagSlug: (tag) => tagSlug(tag.name),
    generateOperationSlug: operationSlug,
    hideClientButton: true,
    hideDarkModeToggle: true,
    hideTestRequestButton: true,
    showDeveloperTools: "never",
    // Nothing is loaded from or sent to third parties.
    agent: {disabled: true},
    mcp: {disabled: true},
    telemetry: false,
    withDefaultFonts: false,
    // Clients that are not offered for the request examples.
    hiddenClients: {
        c: ["libcurl"],
        clojure: ["clj_http"],
        csharp: ["httpclient", "restsharp"],
        dart: ["http"],
        fsharp: ["httpclient"],
        http: ["http1.1"],
        node: ["axios", "fetch", "ofetch", "undici"],
        objc: ["nsurlsession"],
        ocaml: ["cohttp"],
        php: ["curl", "guzzle"],
        powershell: ["restmethod", "webrequest"],
        ruby: ["native"],
        rust: ["reqwest"],
        shell: ["httpie", "wget"],
        swift: ["nsurlsession"],
    },
} satisfies AnyApiReferenceConfiguration;

/**
 * Scalar renders the reference in the browser only. The anchors are therefore registered here, so that the
 * broken link checker of Docusaurus knows them.
 */
function useApiReferenceAnchors(spec: OpenApiDocument): void {
    const brokenLinks = useBrokenLinks();

    for (const tag of spec.tags ?? []) {
        brokenLinks.collectAnchor(`tag/${tagSlug(tag.name)}`);
    }
    for (const [path, pathItem] of Object.entries(spec.paths ?? {})) {
        for (const [method, operation] of Object.entries(pathItem)) {
            if (!HTTP_METHODS.includes(method)) {
                continue;
            }
            for (const tag of operation.tags ?? []) {
                const tagAnchor = `tag/${tagSlug(tag)}`;
                brokenLinks.collectAnchor(tagAnchor);
                brokenLinks.collectAnchor(
                    `${tagAnchor}/${operationSlug({
                        operationId: operation.operationId,
                        method: method.toUpperCase(),
                        path,
                    })}`,
                );
            }
        }
    }
}

function Reference({spec}: {spec: OpenApiDocument}): ReactNode {
    const {colorMode} = useColorMode();
    useApiReferenceAnchors(spec);

    const configuration = useMemo(
        () => ({...baseConfiguration, content: spec, forceDarkModeState: colorMode}),
        [spec, colorMode],
    );

    return <ApiReferenceReact configuration={configuration} />;
}

/** A page with the API reference of an OpenAPI document. */
export default function ApiReference({spec}: {spec: OpenApiDocument}): ReactNode {
    return (
        <Layout title={spec.info?.title}>
            <Reference spec={spec} />
        </Layout>
    );
}
