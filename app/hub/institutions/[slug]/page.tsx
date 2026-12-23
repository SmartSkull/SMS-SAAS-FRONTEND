import { notFound } from 'next/navigation';
import { INSTITUTIONS } from '@/lib/hubInstitutions';
import { InstitutionProfile } from '@/components/hub/InstitutionProfile';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return INSTITUTIONS.map(inst => ({ slug: inst.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const inst = INSTITUTIONS.find(i => i.slug === slug);
  return { title: inst ? `${inst.name} — Student Hub` : 'Institution — Student Hub' };
}

export default async function InstitutionPage({ params }: Props) {
  const { slug } = await params;
  const inst = INSTITUTIONS.find(i => i.slug === slug);
  if (!inst) notFound();

  return (
    <div className="bg-[#fbfbfb]">
      <InstitutionProfile institution={inst} />
    </div>
  );
}
