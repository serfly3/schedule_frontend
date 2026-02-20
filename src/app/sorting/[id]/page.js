import { PageSort } from "@/app/Components/PageSort/PageSort";

export default async function Home(props) {
  const params = await props.params;

  return (
    // Передаем params в PageSort
    <PageSort params={params} />
  );
}
