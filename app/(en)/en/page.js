import { getPortfolio, portfolioMetadata } from "../../../lib/public-portfolio";
import Portfolio from "../../portfolio";

export const revalidate = 30;

export function generateMetadata() {
  return portfolioMetadata("en");
}

export default async function Home() {
  return <Portfolio document={await getPortfolio("en")} language="en" />;
}
