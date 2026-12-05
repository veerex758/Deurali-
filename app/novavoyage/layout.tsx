import "./novavoyage.css";

export const metadata = {
  title: "NovaVoyage | Travel, Curated Around You",
  description: "A concept travel agency experience by NovaVoyage. Explore inspiring destinations and chat with our travel assistant."
};

export default function NovaVoyageLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="nova-site">{children}</div>;
}
