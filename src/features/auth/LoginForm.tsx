import { useId, type FormEvent } from 'react'
import { isApiError } from '@/shared/api'
import { env } from '@/shared/config/env'
import { Button } from '@/shared/ui'
import styles from './LoginForm.module.css'
import { useLogin } from './useLogin'

interface LoginFormProps {
  onSuccess: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const login = useLogin()
  const emailId = useId()
  const passwordId = useId()
  const errorId = useId()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    login.mutate(
      {
        email: String(data.get('email') ?? '').trim(),
        password: String(data.get('password') ?? ''),
      },
      { onSuccess },
    )
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-describedby={errorId}>
      <h1 className={styles.title}>Добро пожаловать!</h1>
      <p className={styles.subtitle}>Войдите, чтобы продолжить путешествие</p>

      <label className={styles.field} htmlFor={emailId}>
        <span className={styles.label}>Электронная почта</span>
        <input
          id={emailId}
          className={styles.input}
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </label>

      <label className={styles.field} htmlFor={passwordId}>
        <span className={styles.label}>Пароль</span>
        <input
          id={passwordId}
          className={styles.input}
          name="password"
          type="password"
          autoComplete="current-password"
          minLength={6}
          required
        />
      </label>

      <p id={errorId} className={styles.error} role="alert">
        {login.isError ? describeError(login.error) : null}
      </p>

      <Button type="submit" pending={login.isPending} className={styles.submit}>
        {login.isPending ? 'Входим…' : 'Войти'}
      </Button>

      {env.apiMode === 'mock' ? (
        <p className={styles.hint}>Демо-режим: подойдёт любая почта и пароль от 6 символов</p>
      ) : null}
    </form>
  )
}

function describeError(error: unknown): string {
  if (isApiError(error)) {
    if (error.code === 'invalid_credentials') return 'Неверная почта или пароль'
    if (error.code === 'network') return 'Нет соединения. Проверьте интернет и попробуйте снова'
  }
  return 'Не удалось войти. Попробуйте ещё раз'
}
