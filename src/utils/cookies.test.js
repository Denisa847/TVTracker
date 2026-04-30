import { describe, test, expect, beforeEach } from 'vitest'
import Cookies from 'js-cookie'
import {
  setPreferenceCookie,
  getPreferenceCookie,
  removePreferenceCookie,
} from './cookies'

describe('cookies utils', () => {
  beforeEach(() => {
    Cookies.remove('testCookie')
    Cookies.remove('numberCookie')
    Cookies.remove('stringCookie')
  })

  test('setPreferenceCookie stores a JSON value', () => {
    setPreferenceCookie('testCookie', { page: 1 })

    const rawValue = Cookies.get('testCookie')
    expect(rawValue).toBe(JSON.stringify({ page: 1 }))
  })

  test('getPreferenceCookie returns parsed object value', () => {
    Cookies.set('testCookie', JSON.stringify({ page: 2 }))

    const value = getPreferenceCookie('testCookie')
    expect(value).toEqual({ page: 2 })
  })

  test('getPreferenceCookie returns parsed number value', () => {
    Cookies.set('numberCookie', JSON.stringify(5))

    const value = getPreferenceCookie('numberCookie')
    expect(value).toBe(5)
  })

  test('getPreferenceCookie returns null when cookie does not exist', () => {
    const value = getPreferenceCookie('missingCookie')
    expect(value).toBeNull()
  })

  test('getPreferenceCookie returns plain string if value is not JSON', () => {
    Cookies.set('stringCookie', 'hello')

    const value = getPreferenceCookie('stringCookie')
    expect(value).toBe('hello')
  })

  test('removePreferenceCookie deletes the cookie', () => {
    Cookies.set('testCookie', JSON.stringify({ page: 1 }))

    removePreferenceCookie('testCookie')

    expect(Cookies.get('testCookie')).toBeUndefined()
  })
})