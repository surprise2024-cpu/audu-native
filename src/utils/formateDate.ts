export function formatDate(value: string): string {
  const date = new Date(value);

  const dayAndMonth = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

  const year = date.getFullYear();

  const formattedTime = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return `${dayAndMonth}, ${year} · ${formattedTime}`;
}
