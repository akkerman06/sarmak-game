import { useId, useState, type FormEvent } from 'react'
import { isApiError } from '@/shared/api'
import eyeIcon from '@/shared/assets/screens/login/icon-eye@2x.png'
import lockIcon from '@/shared/assets/screens/login/icon-lock@2x.png'
import mailIcon from '@/shared/assets/screens/login/icon-mail@2x.png'
import vkIcon from '@/shared/assets/screens/login/icon-vk@2x.png'
import yandexIcon from '@/shared/assets/screens/login/icon-yandex@2x.png'
import panelImage from '@/shared/assets/ui/frame/desktop-panel@2x.png'
import { env } from '@/shared/config/env'
import { Button } from '@/shared/ui'
import styles from './LoginForm.module.css'
import { useLogin } from './useLogin'

interface LoginFormProps {
  onSuccess: () => void
}

/** Действия, которые есть в макете, но в демо ещё не работают. */
const NOT_IN_DEMO = 'В демо недоступно'

/** Панель «Вход» из макета «Вход · Форма»: слой 473×593 в точке 483,235. */
export function LoginForm({ onSuccess }: LoginFormProps) {
  const login = useLogin()
  const [passwordShown, setPasswordShown] = useState(false)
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
      <div className={styles.blur} />
      <img className={styles.panel} src={panelImage} alt="" draggable={false} />

      <h1 className={styles.title}>Добро пожаловать!</h1>
      <p className={styles.subtitle}>Войдите, чтобы продолжить путешествие</p>

      <p id={errorId} className={styles.error} role="alert">
        {login.isError ? describeError(login.error) : null}
      </p>

      <div className={`${styles.field} ${styles.email}`}>
        <img className={styles.fieldIcon} src={mailIcon} alt="" />
        <input
          id={emailId}
          className={styles.input}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Электронная почта"
          aria-label="Электронная почта"
          required
        />
      </div>

      <div className={`${styles.field} ${styles.password}`}>
        <img className={styles.fieldIcon} src={lockIcon} alt="" />
        <input
          id={passwordId}
          className={styles.input}
          name="password"
          type={passwordShown ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Пароль"
          aria-label="Пароль"
          minLength={6}
          required
        />
        <button
          type="button"
          className={styles.eye}
          aria-label="Показать пароль"
          aria-pressed={passwordShown}
          onClick={() => setPasswordShown((shown) => !shown)}
        >
          <img src={eyeIcon} alt="" />
        </button>
      </div>

      <button type="button" className={styles.forgot} aria-disabled="true" title={NOT_IN_DEMO}>
        Забыли пароль?
      </button>

      <Button type="submit" pending={login.isPending} className={styles.submit}>
        {login.isPending ? 'Входим…' : 'Войти'}
      </Button>

      <p className={styles.or}>или</p>

      <button
        type="button"
        className={`${styles.social} ${styles.yandex}`}
        aria-disabled="true"
        title={NOT_IN_DEMO}
      >
        <img src={yandexIcon} alt="" width={21} height={21} />
        Войти через Яндекс
      </button>
      <button
        type="button"
        className={`${styles.social} ${styles.vk}`}
        aria-disabled="true"
        title={NOT_IN_DEMO}
      >
        <img src={vkIcon} alt="" width={29} height={29} />
        Войти через VK
      </button>

      <p className={styles.noAccount}>Нет аккаунта?</p>
      <Button
        variant="secondary"
        className={styles.create}
        aria-disabled="true"
        title={NOT_IN_DEMO}
      >
        Создать аккаунт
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
