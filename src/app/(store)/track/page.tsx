import type { Metadata } from "next";
import TrackForm from "@/components/TrackForm";

export const metadata: Metadata = {
  title: "تتبعي طلبك | ضَمّة",
  description: "اعرفي وين وصل طلبك من ضَمّة",
};

export default function TrackPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12 md:py-16">
      <h1 className="text-3xl font-bold md:text-4xl">تتبعي طلبك</h1>
      <p className="mt-3 leading-8 text-muted">
        رقم الطلب ظهرلك بعد ما أكدتي الطلب.
      </p>
      <TrackForm />
    </main>
  );
}
