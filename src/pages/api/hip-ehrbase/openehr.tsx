import type {ReactNode} from "react";
import ApiReference from "@site/src/components/ApiReference";
import spec from "@site/api/ehrbase-openehr.json";

export default function OpenEhrApi(): ReactNode {
    return <ApiReference spec={spec} />;
}
