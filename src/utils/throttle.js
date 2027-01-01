/**
 * Leading and trailing throttle (same behavior as lodash.throttle with default options).
 * Every call site gets its own state, so two pickers on one page never throttle each other.
 */
export default function throttle(fn, wait) {
  let timer = null
  let lastCall = -Infinity
  let pending = null

  const run = (context, args) => {
    lastCall = Date.now()

    return fn.apply(context, args)
  }

  function throttled(...args) {
    const remaining = wait - (Date.now() - lastCall)

    if (remaining <= 0) {
      throttled.cancel()

      return run(this, args)
    }

    pending = [this, args]

    if (!timer) {
      timer = setTimeout(() => {
        const call = pending

        timer = null
        pending = null

        if (call) {
          run(call[0], call[1])
        }
      }, remaining)
    }

    return undefined
  }

  throttled.cancel = () => {
    clearTimeout(timer)
    timer = null
    pending = null
  }

  return throttled
}
