import Image from "next/image";

export function PageHeader({
  eyebrow,
  title,
  text,
  image,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  image: string;
}) {
  return (
    <section className="relative flex min-h-[52vh] items-end overflow-hidden pt-28">
      <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/45 to-ink-950/20" />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 sm:px-8">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-sun-400">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-tight text-white sm:text-6xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg text-white/85">{text}</p>}
      </div>
    </section>
  );
}
