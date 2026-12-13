import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";
import { en } from "@/content/en";

export default function NotFound() {
  return (
    <SiteChrome>
    <div className="page-x py-20 text-center">
      <h1 className="text-[34px] md:text-[48px]">{en.notFound.title}</h1>
      <p className="mx-auto mt-4 max-w-md">{en.notFound.text}</p>
      <Link href="/collection" className="btn btn-primary mt-8">
        {en.notFound.link}
      </Link>
    </div>
    </SiteChrome>
  );
}
