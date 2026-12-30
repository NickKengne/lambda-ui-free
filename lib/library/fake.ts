import type { Issue } from "@/components/lambda/issue-list";
import type { Notification } from "@/components/lambda/notification-center";

/** Sample data shared by the previews. Every person and company here is made up. */
export const PEOPLE = ["Ana Silva", "Leo Park", "Maya Cole", "Tom Reed", "Ines Roy", "Sam Fox"];

/** Customers and more teammates, for the pages that need a crowd. */
export const OTHERS = ["Nora Blum", "Omar Haddad", "Priya Nair", "Jonas Weber", "Chloe Martin", "Kenji Mori", "Lucia Ferri", "Daniel Okoye", "Eva Lindqvist", "Marco Costa", "Zoe Adams", "Amina Diallo"];

/** Drawn for this site: nobody real. */
export const PHOTOS = Object.fromEntries([...PEOPLE, ...OTHERS].map((name) => [name, `/assets/people/${name.toLowerCase().replace(" ", "-")}.svg`]));

/** Previews are built ahead of time, so they live on a fixed day. */
export const TODAY = new Date(2026, 11, 21);

export const LABELS = [
  { value: "bug", label: "Bug", color: "#e5484d" },
  { value: "design", label: "Design", color: "#7c78e0" },
  { value: "feature", label: "Feature", color: "#2fb380" },
  { value: "performance", label: "Performance", color: "#f0b429" },
  { value: "docs", label: "Docs", color: "#8a8f98" },
];

const tag = (value: string) => {
  const { label, color } = LABELS.find((l) => l.value === value)!;
  return { name: label, color };
};

export const ISSUES: Issue[] = [
  { id: "LAM-142", title: "Paywall flashes before prices load", status: "progress", priority: 3, label: tag("bug"), assignee: "Ana Silva", date: "Dec 20" },
  { id: "LAM-139", title: "Offline mode for saved templates", status: "progress", priority: 2, label: tag("feature"), assignee: "Leo Park", date: "Dec 19" },
  { id: "LAM-137", title: "New onboarding illustrations", status: "review", priority: 2, label: tag("design"), assignee: "Maya Cole", date: "Dec 18" },
  { id: "LAM-135", title: "Cut cold start below one second", status: "review", priority: 3, label: tag("performance"), assignee: "Tom Reed", date: "Dec 17" },
  { id: "LAM-144", title: "Swipe to archive in the inbox", status: "todo", priority: 1, label: tag("feature"), date: "Dec 21" },
  { id: "LAM-143", title: "Explain how to restore a purchase", status: "todo", priority: 0, label: tag("docs"), assignee: "Ines Roy", date: "Dec 21" },
  { id: "LAM-140", title: "Keyboard covers the reply field on small phones", status: "todo", priority: 2, label: tag("bug"), assignee: "Sam Fox", date: "Dec 19" },
  { id: "LAM-131", title: "Haptics on the tab bar", status: "done", priority: 1, label: tag("design"), assignee: "Maya Cole", date: "Dec 15" },
  { id: "LAM-128", title: "Receipts in the customer's language", status: "done", priority: 2, label: tag("feature"), assignee: "Leo Park", date: "Dec 12" },
];

export const TEAMS = [
  { name: "Mobile", color: "#7c78e0" },
  { name: "Web", color: "#2fb380" },
  { name: "Growth", color: "#f0b429" },
];

export const NOTIFICATIONS: Notification[] = [
  { id: "1", person: "Ana Silva", action: "assigned you", subject: "Paywall flashes before prices load", time: "2m", unread: true },
  { id: "2", person: "Leo Park", action: "asked for a review", subject: "Offline mode for saved templates", time: "18m", unread: true },
  { id: "3", person: "Maya Cole", action: "mentioned you", subject: "New onboarding illustrations", time: "1h", unread: true },
  { id: "4", person: "Tom Reed", action: "closed the issue", subject: "Haptics on the tab bar", time: "5h" },
  { id: "5", person: "Ines Roy", action: "commented", subject: "Explain how to restore a purchase", time: "1d" },
];

export const INVOICES = [
  { id: "INV-0218", customer: "Northwind", status: "Paid", date: "Dec 18", amount: 1290 },
  { id: "INV-0217", customer: "Halcyon Labs", status: "Due", date: "Dec 16", amount: 480 },
  { id: "INV-0216", customer: "Fernhill", status: "Paid", date: "Dec 11", amount: 2150 },
  { id: "INV-0215", customer: "Brightside", status: "Overdue", date: "Nov 28", amount: 129 },
  { id: "INV-0214", customer: "Osprey", status: "Paid", date: "Nov 24", amount: 860 },
];
