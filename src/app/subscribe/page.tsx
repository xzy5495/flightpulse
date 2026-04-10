import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function SubscribePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-primary">订阅提醒</h1>
      <p className="mt-2 text-muted-foreground">
        留下邮箱与偏好航线，降价时第一时间通知（后端联调开发中）。
      </p>
      <Card className="mt-8 max-w-md">
        <CardHeader>
          <CardTitle>邮件订阅</CardTitle>
          <CardDescription>仅用于航线与价格提醒，可随时退订。</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Input type="email" placeholder="you@example.com" className="flex-1" />
          <Button type="button" className="shrink-0">
            订阅
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
