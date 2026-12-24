import { useEffect, useState } from 'react'
import { load, save } from './utils.js'

// Как useState, но значение хранится в localStorage и переживает перезагрузку страницы.
export function usePersisted(key, initial) {
  const [value, setValue] = useState(() =>
    load(key, typeof initial === 'function' ? initial() : initial),
  )

  useEffect(() => {
    save(key, value)
  }, [key, value])

  return [value, setValue]
}

// Удалить сохранённые значения с этим префиксом (например, состояние прошлой игры).
export function clearPersisted(prefix) {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* хранилище недоступно */
  }
}
