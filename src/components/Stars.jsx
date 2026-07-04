export default function Stars({ n }) {
  return (
    <span style={{ color: "#f59e0b", fontSize: 14 }}>
      {"★".repeat(Math.round(n))}{"☆".repeat(5 - Math.round(n))}
    </span>
  );
}
