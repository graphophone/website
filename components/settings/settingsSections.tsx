"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Card, CardHeader } from "@/components/ui/card";

const settingsSections = [
  { label: "Profile", href: "/settings/profile" },
  { label: "Account management", href: "/settings/account" },
];

function SettingsSections() {
  const pathname = usePathname();

  return (
    <Card className="w-full pb-0">
      <CardHeader>
        <h1 className="text-lg md:text-xl">Settings</h1>
      </CardHeader>
      <div className="w-full flex items-center border-t overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {settingsSections.map(section => (
          <Link
            href={section.href}
            className={`flex-1 md:flex-none whitespace-nowrap text-center py-2 px-4 ${pathname === section.href ?
              'border-primary border-b-2' : 'hover:border-primary/25 hover:border-b-2'}`}
            key={section.href}
          >
            {section.label}
          </Link>
        ))}
      </div>
    </Card>
  );
}

export default SettingsSections;
