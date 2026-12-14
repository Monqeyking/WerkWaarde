import type { Metadata } from "next";
import JsonLd from "../components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "../../lib/seo";
import CalculatorApp from "../CalculatorApp";

export const metadata: Metadata = pageMetadata({
  path: "/mobiliteit",
  title: "Mobiliteitsbudget bruto naar netto berekenen",
  description: "Bereken hoeveel je per maand overhoudt van je mobiliteitsbudget na belasting en reiskosten. Vergelijk de uitkomst met een leaseauto of kilometervergoeding.",
});

export default function MobilityPage() {
  return <><JsonLd data={breadcrumbJsonLd([["Leaseauto of mobiliteitsbudget", "/mobiliteit"]])} /><CalculatorApp initialView="mobility" /></>;
}
