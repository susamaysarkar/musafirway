import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useSiteConfig } from '../../hooks/useQueries';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';

type DocType = 'privacy-policy' | 'terms-and-conditions' | 'cancellation-policy';

export const LegalPage: React.FC = () => {
  const { docType } = useParams<{ docType: DocType }>();
  const { data: siteConfig } = useSiteConfig();

  const brand = siteConfig?.brandName || 'MusafirWay';
  const legalEntity =
    siteConfig?.legalEntityPlaceholder ||
    '[COMPANY LEGAL ENTITY NAME & REGISTRATION NUMBER PLACEHOLDER]';
  const jurisdiction =
    siteConfig?.jurisdictionPlaceholder ||
    '[APPLICABLE GOVERNING LAW & COURT JURISDICTION PLACEHOLDER]';
  const email = siteConfig?.contactEmail || 'concierge@musafirway.com';

  const activeDoc: DocType =
    docType === 'terms-and-conditions' || docType === 'cancellation-policy'
      ? docType
      : 'privacy-policy';

  const contentMap: Record<
    DocType,
    {
      title: string;
      subtitle: string;
      sections: { heading: string; body: string }[];
    }
  > = {
    'privacy-policy': {
      title: 'Privacy Policy',
      subtitle: 'Template structure with editable company legal placeholders.',
      sections: [
        {
          heading: '1. Data Controller Placeholder',
          body: `This Privacy Policy governs inquiries submitted to ${brand}, operated by ${legalEntity}, with principal office at ${siteConfig?.officeAddressPlaceholder}. Replace this placeholder block with counsel-approved controller details prior to commercial launch.`,
        },
        {
          heading: '2. Information Collected Upon Inquiry',
          body: `When you submit a Contact form, Journey Inquiry, or Custom Trip Planner brief, we collect only the contact details and travel preferences you voluntarily enter (such as name, email, telephone number, desired travel dates, and party size). Sensitive customer information is never stored in browser localStorage.`,
        },
        {
          heading: '3. Purpose of Processing & Third-Party Suppliers',
          body: `Submitted information is used solely to prepare tailored travel proposals and coordinate requested ground arrangements. [INSERT JURISDICTION-SPECIFIC GDPR / CCPA / DPDP ACT LEGAL BASIS & DATA RETENTION PERIOD PLACEHOLDER].`,
        },
        {
          heading: '4. Privacy Contact',
          body: `For data access, correction, or deletion requests, contact: ${email} or [INSERT DESIGNATED DATA PROTECTION OFFICER PLACEHOLDER].`,
        },
      ],
    },
    'terms-and-conditions': {
      title: 'Terms & Conditions',
      subtitle: 'Editable commercial booking terms scaffold—do not publish without legal review.',
      sections: [
        {
          heading: '1. Contracting Entity & Scope',
          body: `All travel planning services described on this website are offered subject to a written booking agreement executed with ${legalEntity}. Website pricing is indicative and subject to seasonal hotel, rail, and charter availability at the time of written proposal.`,
        },
        {
          heading: '2. Proposals, Deposits & Confirmations',
          body: `Submitting an online inquiry or custom trip brief does not create a binding reservation or charge your card. Reservations are confirmed only upon written itinerary sign-off and receipt of the agreed deposit under [INSERT ESCROW / CLIENT TRUST ACCOUNT / BONDING PLACEHOLDER].`,
        },
        {
          heading: '3. Travel Insurance & Health Responsibilities',
          body: `Travelers are strongly advised to obtain comprehensive travel, medical evacuation, and cancellation insurance at the time of deposit, and remain responsible for valid passports, visas, and medical fitness (including high-altitude consultation where applicable).`,
        },
        {
          heading: '4. Governing Law Placeholder',
          body: `These terms shall be governed by and construed in accordance with ${jurisdiction}.`,
        },
      ],
    },
    'cancellation-policy': {
      title: 'Cancellation & Refund Policy',
      subtitle: 'Editable milestone schedule placeholder for bespoke travel arrangements.',
      sections: [
        {
          heading: '1. Written Proposal Milestones',
          body: `Because boutique heritage stays, private boat charters, and timed museum permits carry individual supplier terms, every formal proposal issued by ${brand} includes a clear, itemized date-by-date cancellation schedule prior to deposit.`,
        },
        {
          heading: '2. Illustrative Milestone Placeholder (Edit to Match Company Policy)',
          body: `[EDITABLE PLACEHOLDER: e.g., 60+ days prior to departure: deposit less non-refundable supplier permits; 31–59 days prior: X% of land arrangement cost; 0–30 days prior: 100% of committed supplier costs. Verify exact percentages with legal counsel.]`,
        },
        {
          heading: '3. Date Deferrals & Supplier Force Majeure',
          body: `[EDITABLE PLACEHOLDER: Insert company policy regarding itinerary postponement, airline schedule changes, and supplier credit notes.]`,
        },
      ],
    },
  };

  const doc = contentMap[activeDoc];

  return (
    <>
      <SEOHead
        title={`${doc.title} — ${brand}`}
        description={doc.subtitle}
        canonicalPath={`/legal/${activeDoc}`}
      />

      <section className="border-b border-ivory-border bg-ivory-paper py-14 sm:py-16">
        <div className="container-editorial max-w-4xl">
          <Breadcrumbs items={[{ label: 'Legal' }, { label: doc.title }]} />
          <h1 className="font-serif text-4xl font-semibold text-forest sm:text-5xl">{doc.title}</h1>
          <p className="mt-2 text-sm text-charcoal-muted">{doc.subtitle}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/legal/privacy-policy"
              className={`rounded-sm px-3.5 py-1.5 text-xs font-medium ${
                activeDoc === 'privacy-policy'
                  ? 'bg-forest text-ivory'
                  : 'border border-ivory-border bg-ivory text-charcoal'
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              to="/legal/terms-and-conditions"
              className={`rounded-sm px-3.5 py-1.5 text-xs font-medium ${
                activeDoc === 'terms-and-conditions'
                  ? 'bg-forest text-ivory'
                  : 'border border-ivory-border bg-ivory text-charcoal'
              }`}
            >
              Terms &amp; Conditions
            </Link>
            <Link
              to="/legal/cancellation-policy"
              className={`rounded-sm px-3.5 py-1.5 text-xs font-medium ${
                activeDoc === 'cancellation-policy'
                  ? 'bg-forest text-ivory'
                  : 'border border-ivory-border bg-ivory text-charcoal'
              }`}
            >
              Cancellation &amp; Refund Policy
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="container-editorial max-w-4xl space-y-8">
          <div className="flex items-start gap-3 rounded-sm border border-clay/40 bg-clay-light/60 p-5 text-xs leading-relaxed text-charcoal">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-clay" />
            <div>
              <strong className="block font-semibold text-forest">
                Editable Legal Placeholder Notice
              </strong>
              Bracketed clauses below are clearly marked placeholders—no statutory licensing,
              bonding numbers, or legal claims have been fabricated. Update your legal entity name
              and jurisdiction in{' '}
              <Link to="/admin" className="font-semibold text-forest underline">
                Studio CMS (/admin)
              </Link>{' '}
              and review with qualified counsel before production use.
            </div>
          </div>

          {((activeDoc === 'privacy-policy' && siteConfig?.legalPrivacyContent) ||
            (activeDoc === 'terms-and-conditions' && siteConfig?.legalTermsContent) ||
            (activeDoc === 'cancellation-policy' && siteConfig?.legalCancellationContent)) && (
            <div className="rounded-sm border border-forest/20 bg-ivory-paper p-6">
              <div className="text-xs font-semibold uppercase tracking-widest text-forest">
                Company Policy Overview
              </div>
              <p className="mt-2 text-sm leading-relaxed text-charcoal">
                {activeDoc === 'privacy-policy'
                  ? siteConfig?.legalPrivacyContent
                  : activeDoc === 'terms-and-conditions'
                  ? siteConfig?.legalTermsContent
                  : siteConfig?.legalCancellationContent}
              </p>
            </div>
          )}

          <div className="space-y-8 rounded-sm border border-ivory-border bg-ivory-paper p-7 sm:p-10">
            {doc.sections.map((s) => (
              <div key={s.heading}>
                <h2 className="font-serif text-2xl font-semibold text-forest">{s.heading}</h2>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default LegalPage;
