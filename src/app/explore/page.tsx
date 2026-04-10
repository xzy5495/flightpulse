import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ExplorePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-primary">探索航线</h1>
      <p className="mt-2 text-muted-foreground">
        按目的地、预算与日期发现灵感航线（数据接入开发中）。
      </p>
      <Card className="mt-8 border-dashed">
        <CardHeader>
          <CardTitle>航线雷达</CardTitle>
          <CardDescription>即将接入搜索与筛选能力。</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
