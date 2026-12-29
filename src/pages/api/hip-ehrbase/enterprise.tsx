import type {ReactNode} from "react";
import ApiReference from "@site/src/components/ApiReference";
import spec from "@site/api/hip-ehrbase-enterprise.yml";

export default function EnterpriseApi(): ReactNode {
    return <ApiReference spec={spec} />;
}
