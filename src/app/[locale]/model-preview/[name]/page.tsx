import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Model3d from "@component/model3d/Model3d";
import { MODEL_NAME } from "@component/model3d/modelName";

export const metadata: Metadata = { title: "3D", robots: { index: false, follow: false } };

/** Предпросмотр для сотрудника: модель до нажатия «На сайт» (ссылка из CRM). */
export default async function ModelPreviewPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!MODEL_NAME.test(name)) notFound();
  return (
    <main style={{ position: "relative", height: "100dvh" }}>
      <Model3d src={`/api/model3d/${name}`} title="3D" />
    </main>
  );
}
