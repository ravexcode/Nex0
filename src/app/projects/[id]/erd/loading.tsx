import { CanvasSkeleton } from "@/components/screens/skeletons";

export default function Loading() {
  return <CanvasSkeleton label="Loading ERD" framed={false} toolbar={false} />;
}
