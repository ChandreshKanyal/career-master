import { prisma } from "@/lib/db";
import { Chapter, Section } from "@/components/ui/Chapter";
import { EMPLOYER_SEGMENTS } from "@/lib/content";
import SalaryExplorer, { type CityBand } from "@/components/salary/SalaryExplorer";

export const metadata = { title: "Salary · AI/ML in India + Remote" };

const CITY_ORDER = ["blr", "mum", "hyd", "ncr", "remote"];

export default async function SalaryPage() {
  const [bands, cities, employers] = await Promise.all([
    prisma.salaryBand.findMany(),
    prisma.city.findMany({ orderBy: { order: "asc" } }),
    prisma.employer.findMany({ orderBy: { order: "asc" } }),
  ]);

  const byCity = new Map<string, CityBand>();
  for (const b of bands) {
    let entry = byCity.get(b.city);
    if (!entry) {
      entry = { city: b.city, label: b.label, col: b.col, edge: b.edge, bands: {} };
      byCity.set(b.city, entry);
    }
    entry.bands[b.exp] = [b.low, b.high];
  }
  const cityBands = [...byCity.values()].sort(
    (a, b) => CITY_ORDER.indexOf(a.city) - CITY_ORDER.indexOf(b.city),
  );

  const maxShare = Math.max(...cities.map((c) => c.share));

  return (
    <div>
      {/* hero */}
      <header className="border-b border-rule">
        <div className="mx-auto max-w-[1240px] px-6 py-16">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-wide text-indigo">
            What the work pays · India + remote-US
          </p>
          <h1 className="display max-w-[16ch] text-[clamp(34px,5.5vw,60px)] font-normal leading-[1.02]">
            What an AI/ML role <em className="font-light text-indigo">actually</em> pays.
          </h1>
          <p className="mt-5 max-w-[64ch] text-[16px] leading-relaxed text-ink-soft">
            Total CTC at product companies, startups and GCCs — the bands that actually hire ML engineers. Toggle
            cost-of-living to see real purchasing power relative to Bengaluru. IT-services &quot;ML&quot; roles sit 35–45% lower.
          </p>
        </div>
      </header>

      {/* explorer */}
      <Section id="explorer">
        <Chapter
          num="CH. 01 / EXPLORE"
          title="Salary explorer."
          intro="Pick a market and an experience band. The cost-of-living toggle restates pay as purchasing power against Bengaluru — that's what makes Hyderabad and remote-US roles look so different from their headline numbers."
        />
        <SalaryExplorer cities={cityBands} />
      </Section>

      {/* cities */}
      <Section id="cities">
        <Chapter
          num="CH. 02 / GEOGRAPHY"
          title="Where the jobs are, by city."
          intro="Share of India's AI/ML job postings, with the typical band each market pays. Mumbai is smaller than Bengaluru but pays a fintech premium — and it's your home market."
        />
        <div className="card overflow-hidden">
          <table className="w-full min-w-[640px] border-collapse text-[13px]">
            <thead>
              <tr className="text-left text-[11px] font-medium text-muted">
                <th className="border-b border-rule bg-paper px-4 py-3">City</th>
                <th className="border-b border-rule bg-paper px-4 py-3">Job share</th>
                <th className="border-b border-rule bg-paper px-4 py-3">Typical band</th>
                <th className="border-b border-rule bg-paper px-4 py-3">What drives it</th>
              </tr>
            </thead>
            <tbody>
              {cities.map((c) => (
                <tr key={c.id} className="border-b border-rule-soft last:border-b-0">
                  <td className="px-4 py-3 font-medium">
                    {c.name}
                    {c.pin && (
                      <span className="mono ml-2 rounded-md border border-indigo px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-indigo">
                        {c.pin}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-block h-1.5 rounded-sm bg-indigo" style={{ width: `${(c.share / maxShare) * 80}px` }} />
                      <span className="mono text-[12px]">{c.share}%</span>
                    </div>
                  </td>
                  <td className="mono px-4 py-3 text-[12px] text-ink-soft">{c.sal}</td>
                  <td className="px-4 py-3 text-[12.5px] text-ink-soft">{c.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* employers */}
      <Section id="employers">
        <Chapter
          num="CH. 03 / HIRING"
          title="Who's hiring, by segment."
          intro="Company type is the biggest salary lever — a 60–150% gap between IT services and top product companies at the same experience. Anthropic opened its first India office in Bengaluru in early 2026."
        />
        <div className="grid gap-3.5 md:grid-cols-3">
          {EMPLOYER_SEGMENTS.map((seg) => (
            <div key={seg.id} className="card p-5">
              <h4 className="mb-1 text-[15px] font-semibold text-ink">{seg.title}</h4>
              <p className="mb-3 text-[11px] text-muted">{seg.note}</p>
              <ul>
                {employers
                  .filter((e) => e.segment === seg.id)
                  .map((e) => (
                    <li key={e.id} className="flex justify-between gap-3 border-t border-rule-soft py-2 text-[13px] first:border-t-0">
                      <span>{e.name}</span>
                      <span className="mono text-[11px] text-muted">{e.role}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
