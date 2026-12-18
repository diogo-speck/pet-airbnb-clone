import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  SERVICE_IDS,
  SERVICE_META,
  SERVICE_PAGES,
  type ServiceId,
} from "@/app/components/pet/data";

import ServiceLanding from "./ServiceLanding";

interface ServicePageProps {
  params: Promise<{ service: string }>;
}

/** Pre-render one landing page per service. */
export function generateStaticParams() {
  return SERVICE_IDS.map((service) => ({ service }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { service } = await params;

  if (!SERVICE_IDS.includes(service as ServiceId)) {
    return { title: "Serviço | HospedaPet" };
  }

  const meta = SERVICE_META[service as ServiceId];
  const page = SERVICE_PAGES[service as ServiceId];

  return {
    title: `${meta.label} | HospedaPet`,
    description: page.intro,
  };
}

const ServicePage = async ({ params }: ServicePageProps) => {
  const { service } = await params;

  if (!SERVICE_IDS.includes(service as ServiceId)) {
    notFound();
  }

  return <ServiceLanding service={service as ServiceId} />;
};

export default ServicePage;
