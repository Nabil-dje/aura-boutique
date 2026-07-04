export default function HeadphoneSVG({ color = "#2563eb", size = 200 }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ width: size, height: size }}>
      <path d="M30 110 C30 55 170 55 170 110" stroke={color} strokeWidth="10" strokeLinecap="round"/>
      <rect x="12" y="108" width="40" height="60" rx="18" fill={color} opacity="0.85"/>
      <rect x="20" y="116" width="24" height="44" rx="12" fill="white" opacity="0.15"/>
      <rect x="148" y="108" width="40" height="60" rx="18" fill={color} opacity="0.85"/>
      <rect x="156" y="116" width="24" height="44" rx="12" fill="white" opacity="0.15"/>
      <path d="M30 110 C30 55 170 55 170 110" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.15"/>
    </svg>
  );
}
