import Cookies from 'js-cookie'

export const setPreferenceCookie = (key, value, days = 7) => {
  Cookies.set(key, JSON.stringify(value), { expires: days })
}

export const getPreferenceCookie = (key) => {
  const value = Cookies.get(key)
  if (!value) return null

  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

export const removePreferenceCookie = (key) => {
  Cookies.remove(key)
}