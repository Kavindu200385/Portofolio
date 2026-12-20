import { useImageFailed } from "./ui";

/** Logos are either an image URL/path or a single emoji typed in the admin. */
export function Logo({ logo }: { logo: string }) {
  const value = logo.trim();
  const isImage = /^(https?:|\/|data:image)/i.test(value);
  const { failed, onError } = useImageFailed(value);
  if (!value || (isImage && failed)) return null;
  if (isImage) return <img className="tlogo" src={value} alt="" loading="lazy" onError={onError} />;
  return <span className="tlogo emo" aria-hidden="true">{value}</span>;
}
