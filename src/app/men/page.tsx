import { ForWhom, forWhom } from "@/components/ForWhom";

export const metadata = forWhom("men");

export default function MenPage() {
  return <ForWhom who="men" />;
}
