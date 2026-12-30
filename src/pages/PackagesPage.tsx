import { ArrowRight, Check, Info } from 'lucide-react';
import type { PageRoute, StudioContent } from '../data/studioData';

interface PackagesPageProps {
  content: StudioContent;
  onNavigate: (route: PageRoute, preset?: { service?: string; packageName?: string }) => void;
}

export function PackagesPage({ content, onNavigate }: PackagesPageProps) {
  return (
    <div className="w-full">
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-16 pb-12 lg:pt-24 lg:pb-16 border-b border-[#E2DDD3]">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A6844E] mb-4">
          Investment
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h1 className="font-serif-display balance-text text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.1] text-[#171717]">
            Packages &amp; Pricing
          </h1>
          <p className="text-sm text-[#5C5952] max-w-md leading-relaxed">
            Transparent session tiers designed for portraits, celebrations, and editorial campaigns. All displayed prices are sample/demo figures editable in Studio Editor or WordPress Admin.
          </p>
        </div>

        <div className="mt-8 inline-flex items-center gap-2.5 text-xs text-[#333333] bg-[#F2EFE8] border border-[#E2DDD3] px-4 py-2.5">
          <Info className="w-4 h-4 text-[#A6844E] shrink-0" />
          <span>
            Sample / demo pricing active. Click{' '}
            <button
              type="button"
              onClick={() => onNavigate('wordpress')}
              className="underline underline-offset-4 hover:text-[#A6844E] cursor-pointer"
            >
              WordPress Kit → Studio Editor
            </button>{' '}
            to customize rates live and export them inside your theme ZIP.
          </span>
        </div>
      </section>

      {/* Three Package Tiers */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {content.packages.map((pkg) => (
            <article
              key={pkg.id}
              className={`p-8 sm:p-10 flex flex-col justify-between border ${
                pkg.highlight
                  ? 'bg-[#171717] text-[#F7F5F0] border-[#C5A46D]'
                  : 'bg-white/75 text-[#171717] border-[#E2DDD3]'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <p className={`text-xs tracking-[0.08em] uppercase ${pkg.highlight ? 'text-[#C5A46D]' : 'text-[#A6844E]'}`}>
                    {pkg.subtitle}
                  </p>
                  {pkg.highlight && (
                    <span className="text-xs font-medium text-[#C5A46D]">
                      Recommended
                    </span>
                  )}
                </div>

                <h2 className={`font-serif-display text-3xl mb-5 ${pkg.highlight ? 'text-[#F7F5F0]' : 'text-[#171717]'}`}>
                  {pkg.name}
                </h2>

                <div className="flex items-baseline gap-2">
                  <span className="font-serif-display text-5xl tabular-nums">
                    {pkg.currency}{pkg.price}
                  </span>
                  <span className={`text-xs ${pkg.highlight ? 'text-[#F7F5F0]/60' : 'text-[#5C5952]'}`}>
                    sample / demo
                  </span>
                </div>

                <p className={`text-xs mt-2 pb-6 border-b ${pkg.highlight ? 'text-[#F7F5F0]/75 border-[#F7F5F0]/15' : 'text-[#5C5952] border-[#E2DDD3]'}`}>
                  {pkg.duration} · {pkg.editedPhotos} edited photographs
                </p>

                <ul className="py-7 space-y-3.5 text-sm">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3 leading-snug">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${pkg.highlight ? 'text-[#C5A46D]' : 'text-[#A6844E]'}`}
                        strokeWidth={2}
                      />
                      <span className={pkg.highlight ? 'text-[#F7F5F0]/88' : 'text-[#333333]'}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 space-y-3">
                <button
                  type="button"
                  onClick={() => onNavigate('contact', { packageName: pkg.name })}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors cursor-pointer ${
                    pkg.highlight
                      ? 'bg-[#C5A46D] text-[#171717] hover:bg-[#d3b581]'
                      : 'bg-[#171717] text-[#F7F5F0] hover:bg-[#333333]'
                  }`}
                >
                  <span>Book {pkg.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <p className={`text-[11px] text-center ${pkg.highlight ? 'text-[#F7F5F0]/55' : 'text-[#5C5952]'}`}>
                  {pkg.deliveryNote}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="mt-20 pt-14 border-t border-[#E2DDD3]">
          <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717] mb-8">
            Package Comparison
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#171717] text-xs uppercase tracking-[0.08em] text-[#5C5952]">
                  <th className="py-4 pr-6 font-medium">Deliverable</th>
                  {content.packages.map((p) => (
                    <th key={p.id} className="py-4 px-4 font-medium text-[#171717] whitespace-nowrap">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD3] text-[#333333]">
                <tr>
                  <td className="py-4 pr-6">Sample Price (Editable)</td>
                  {content.packages.map((p) => (
                    <td key={p.id} className="py-4 px-4 font-medium tabular-nums">
                      {p.currency}{p.price}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-6">Session Duration</td>
                  {content.packages.map((p) => (
                    <td key={p.id} className="py-4 px-4">
                      {p.duration}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-6">Edited High-Res Photographs</td>
                  {content.packages.map((p) => (
                    <td key={p.id} className="py-4 px-4 tabular-nums">
                      {p.editedPhotos} images
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 pr-6">Digital Gallery Delivery</td>
                  <td className="py-4 px-4">Included</td>
                  <td className="py-4 px-4">Included + Web Set</td>
                  <td className="py-4 px-4">12-Month Archive</td>
                </tr>
                <tr>
                  <td className="py-4 pr-6">Printed Heirloom Album</td>
                  <td className="py-4 px-4 text-[#5C5952]">Optional Add-on</td>
                  <td className="py-4 px-4 text-[#5C5952]">Optional Add-on</td>
                  <td className="py-4 px-4 font-medium text-[#A6844E]">20-Page Linen Album</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
