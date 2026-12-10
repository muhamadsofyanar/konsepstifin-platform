import { splitLandingCopy } from '@/lib/landing-sections';
export default function LandingCopy({ copy }: { copy: string }) {
  return <div className="lr-landing-copy">{splitLandingCopy(copy).map((section, index) => <section key={index}>{section.heading && <h2>{section.heading}</h2>}<p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{section.body}</p></section>)}</div>;
}
