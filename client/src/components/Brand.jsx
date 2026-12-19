export function BrandMark({ small = false }) {
  return <svg className="brand-mark" width={small ? 27 : 36} height={small ? 27 : 36} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M20 2 37 11.5v17L20 38 3 28.5v-17L20 2Z" fill="#8D74FF"/>
    <path d="m20 2 17 9.5-17 9.7L3 11.5 20 2Z" fill="#C4B6FF"/>
    <path d="M20 21.2 37 11.5v17L20 38V21.2Z" fill="#7052E8"/>
    <path d="m10 12 10-5.5 10 5.5-10 5.6L10 12Z" fill="#322768"/>
    <path d="M8 19.5 16 24v6.8l-8-4.5v-6.8Z" fill="#E1D9FF"/>
  </svg>;
}
