import { act, renderHook, waitFor } from '@testing-library/react'
import { useAsync } from '@/hooks/useAsync'
import { it, expect, describe, vi } from 'vitest'

describe('useAsync', () => {
  const createDeferred = <T,>() => {
    let resolve: (value: T) => void
    let reject: (reason?: unknown) => void
    const promise = new Promise<T>((res, rej) => {
      resolve = res
      reject = rej
    })
    return { promise, resolve: resolve!, reject: reject! }
  }

  it('should handle successful async operation', async () => {
    const deferred = createDeferred<string>()
    const mockAsyncFn = vi.fn().mockReturnValue(deferred.promise)
    const onSuccess = vi.fn()

    const { result } = renderHook(() =>
      useAsync(mockAsyncFn, { onSuccess })
    )

    act(() => {
      void result.current.execute()
    })

    expect(result.current.loading).toBe(true)

    await act(async () => {
      deferred.resolve('success')
      await deferred.promise
    })

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.data).toBe('success')
    expect(result.current.error).toBe(null)
    expect(onSuccess).toHaveBeenCalledWith('success')
  })

  it('should handle async operation error', async () => {
    const error = new Error('Test error')
    const deferred = createDeferred<never>()
    const mockAsyncFn = vi.fn().mockReturnValue(deferred.promise)
    const onError = vi.fn()

    const { result } = renderHook(() =>
      useAsync(mockAsyncFn, { onError })
    )

    act(() => {
      void result.current.execute()
    })

    expect(result.current.loading).toBe(true)

    await act(async () => {
      deferred.reject(error)
      try {
        await deferred.promise
      } catch {
        // Expected rejection
      }
    })

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.data).toBe(null)
    expect(result.current.error).toBe(error)
    expect(onError).toHaveBeenCalledWith(error)
  })

  it('should call onFinally callback', async () => {
    const deferred = createDeferred<string>()
    const mockAsyncFn = vi.fn().mockReturnValue(deferred.promise)
    const onFinally = vi.fn()

    const { result } = renderHook(() =>
      useAsync(mockAsyncFn, { onFinally })
    )

    act(() => {
      void result.current.execute()
    })

    await act(async () => {
      deferred.resolve('success')
      await deferred.promise
    })

    await waitFor(() => {
      expect(onFinally).toHaveBeenCalled()
    })
  })
})