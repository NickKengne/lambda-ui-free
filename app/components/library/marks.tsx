import type { ReactNode, SVGProps } from "react";

/** Companies that do not exist, so no real one is shown as a customer. */
const MARKS: Record<string, [color: string, shape: ReactNode]> = {
  Northwind: ["#3f63c9", <path key="a" d="M10 1.5 13 10l-3 8.5L7 10zM1.5 10 6 8.6v2.8zM18.5 10 14 8.6v2.8z" />],
  "Halcyon Labs": ["#7a5bbd", <path key="a" fillRule="evenodd" d="M10 2a8 8 0 1 0 8 8h-4a4 4 0 1 1-4-4zM12 2.3A8 8 0 0 1 17.7 8H12z" />],
  Fernhill: ["#2f8f6b", <path key="a" d="M9 18.5V11C4.500 11 2 8.500 2 4c4.200 0 6.300 1.600 7 4.600C9.700 4.600 12 2 18 1.500 18 8 15.500 11 11 11v7.500z" />],
  Brightside: ["#d98a1f", <path key="a" d="M2 12a8 8 0 0 1 16 0zM2 14h16v1.800H2zM5 17.200h10V19H5z" />],
  Osprey: ["#c2503b", <path key="a" d="M1 5c4 0 7 1.500 9 5 2-3.500 5-5 9-5-1 6-4 10-9 10S2 11 1 5z" />],
  Tidewater: ["#1f8aa6", <path key="a" d="M2 7c2.700-3 5.300-3 8 0s5.300 3 8 0v3.200c-2.700 3-5.300 3-8 0s-5.300-3-8 0zm0 6c2.700-3 5.300-3 8 0s5.300 3 8 0v3.200c-2.700 3-5.300 3-8 0s-5.300-3-8 0z" />],
  Quarry: ["#6b7280", <path key="a" d="M10 1.500 18 6v3.200L10 5 2 9.200V6zM10 7.500l8 4.200V14l-8 4.500L2 14v-2.300z" />],
  Lumen: ["#b8476f", <path key="a" d="M10 1a9 9 0 0 0 0 18zM12 3.500a6.500 6.500 0 0 1 0 13z" />],
};

export const COMPANIES = Object.keys(MARKS);

export function Mark({ name, mono, ...props }: { name: string; mono?: boolean } & SVGProps<SVGSVGElement>) {
  const [color, shape] = MARKS[name];
  return <svg aria-hidden viewBox="0 0 20 20" width={16} height={16} fill={mono ? "currentColor" : color} {...props}>{shape}</svg>;
}
