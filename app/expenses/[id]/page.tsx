import ExpenseApp from "@/components/ExpenseApp";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function Page({ params }: Props) {
  const { id } = await params;

  return <ExpenseApp view="detail" id={id} />;
}
