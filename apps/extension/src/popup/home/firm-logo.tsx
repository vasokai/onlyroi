import { FIRM_LOGOS } from '@onlyroi/assets';

export function FirmLogo({ slug, name }: { slug: string; name: string }) {
  const logo = FIRM_LOGOS[slug];
  if (!logo) {
    return (
      <span
        aria-hidden="true"
        className="grid size-7 flex-none place-items-center rounded-md bg-white/8 text-xs font-semibold text-accent"
      >
        {name.slice(0, 1)}
      </span>
    );
  }
  return <img src={logo} alt="" width={28} height={28} className="size-7 flex-none rounded-md" />;
}
