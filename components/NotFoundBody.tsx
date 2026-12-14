import Link from "next/link";
import { en } from "@/content/en";

/** The "page isn't here" message, shared by the site-wide and the public-pages not-found files. */
export function NotFoundBody() {
  return (
    <div className="page-x py-20 text-center">
      <h1 className="text-[34px] md:text-[48px]">{en.notFound.title}</h1>
      <p className="mx-auto mt-4 max-w-md">{en.notFound.text}</p>
      <Link href="/collection" className="btn btn-primary mt-8">
        {en.notFound.link}
      </Link>
    </div>
  );
}
