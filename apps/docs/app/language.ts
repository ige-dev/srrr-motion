export type Language = "en" | "ko";

export function translate(lang: Language) {
  return (english: string, korean: string) => (lang === "ko" ? korean : english);
}

export function href(lang: Language, slug = "") {
  if (lang === "en") return "/" + slug;
  return slug ? "/ko/" + slug : "/ko";
}
