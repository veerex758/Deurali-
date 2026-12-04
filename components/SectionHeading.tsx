type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  light?: boolean;
  center?: boolean;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
  center = false
}: SectionHeadingProps) {
  return (
    <div className={["section-heading", light ? "is-light" : "", center ? "text-center" : ""].filter(Boolean).join(" ")}>
      {eyebrow ? <span className="eyebrow"><i />{eyebrow}</span> : null}
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
    </div>
  );
}
