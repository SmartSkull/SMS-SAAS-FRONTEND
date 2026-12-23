import type { Metadata } from 'next';
import { HubNavbar } from '@/components/hub/HubNavbar';
import { HubFooter } from '@/components/hub/HubFooter';

export const metadata: Metadata = {
  title: 'Smart Campus Student Hub',
  description: 'Exam updates, past questions, CBT practice and institution discovery for Nigerian secondary school students.',
};

export default function HubLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#19171c]">
      <HubNavbar />
      <main className="flex-1">{children}</main>
      <HubFooter />
    </div>
  );
}
