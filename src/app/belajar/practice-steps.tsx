import {workbook} from '@/lib/workbook';
export default function PracticeSteps({ title }: { title: string }) {
  const steps = workbook(title);
  if (!Array.isArray(steps)) return null;
  return (
    <>
      {steps.map(([label, body], i) => (
        <section key={label}>
          <h3>
            {i + 1}. {label}
          </h3>
          <p>{body}</p>
        </section>
      ))}
    </>
  );
}
