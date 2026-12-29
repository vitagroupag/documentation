import type {ReactNode} from "react";
import ApiReference from "@site/src/components/ApiReference";
import spec from "@site/api/ehrbase-tags-experimental.json";

export default function ItemTagApi(): ReactNode {
    return <ApiReference spec={spec} />;
}
