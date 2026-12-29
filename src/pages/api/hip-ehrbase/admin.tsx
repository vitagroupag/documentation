import type {ReactNode} from "react";
import ApiReference from "@site/src/components/ApiReference";
import spec from "@site/api/ehrbase-admin.json";

export default function AdminApi(): ReactNode {
    return <ApiReference spec={spec} />;
}
