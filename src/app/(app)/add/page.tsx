import { AddConcertForm } from "@/components/AddConcertForm";
import { PageHeader } from "@/components/PageHeader";

export default function AddConcertPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PageHeader
        title="Add Concert"
        subtitle="Log the details, costs, and how much fun you had."
      />
      <AddConcertForm />
    </div>
  );
}
