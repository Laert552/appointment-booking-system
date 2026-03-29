"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { loginAction } from "@/app/actions/auth";
import Input from "@/app/components/ui/Input";
import Button from "@/app/components/ui/Button";
import { Card } from "@/app/components/ui/Card";

function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, {});
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");

  return (
    <Card className="w-full max-w-md" padding="lg">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">С возвращением</h1>
        <p className="text-gray-500 mt-1 text-sm">Войдите в аккаунт MediBook</p>
      </div>

      {registered === "doctor" && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
          <strong>Заявка получена!</strong> Аккаунт врача на проверке. После одобрения вы сможете
          работать в кабинете.
        </div>
      )}

      {state.error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-5">
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <Input
          label="Пароль"
          name="password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          required
        />

        <Button type="submit" isLoading={isPending} className="w-full" size="lg">
          {isPending ? "Вход…" : "Войти"}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Нет аккаунта?{" "}
        <Link href="/register" className="text-blue-600 font-medium hover:text-blue-800">
          Регистрация
        </Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
