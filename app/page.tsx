import Feed from "@/components/feed/feed";
import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <Card className="w-full py-0 gap-0 flex flex-col">
      <div className="flex w-full grow flex-col px-4 py-4 md:px-16">
        <Feed />
      </div>
    </Card>
  );
}
