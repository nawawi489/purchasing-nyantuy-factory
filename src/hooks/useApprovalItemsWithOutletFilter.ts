import { useEffect, useRef, useState } from 'react'
import { ApprovalItem } from '../types'
import { fetchApprovalItems } from '../services/approval'

type UseApprovalItemsResult = {
  items: ApprovalItem[]
  loading: boolean
  error: string | null
  outletFilter: string
  setOutletFilter: (value: string) => void
  loadData: (forceRefresh?: boolean) => Promise<void>
}

export function useApprovalItemsWithOutletFilter(defaultErrorMessage: string): UseApprovalItemsResult {
  const [items, setItems] = useState<ApprovalItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [outletFilter, setOutletFilter] = useState('')
  const [dataCache, setDataCache] = useState<Record<string, ApprovalItem[]>>({})
  const latestRequestIdRef = useRef(0)

  const loadData = async (forceRefresh = false) => {
    const requestedOutlet = outletFilter

    if (!forceRefresh && dataCache[requestedOutlet] !== undefined) {
      setItems(dataCache[requestedOutlet])
      return
    }

    const requestId = latestRequestIdRef.current + 1
    latestRequestIdRef.current = requestId

    setLoading(true)
    setError(null)
    try {
      const data = await fetchApprovalItems(requestedOutlet)
      if (requestId !== latestRequestIdRef.current) {
        return
      }
      setItems(data)
      setDataCache((prev) => ({
        ...prev,
        [requestedOutlet]: data,
      }))
    } catch (e) {
      if (requestId !== latestRequestIdRef.current) {
        return
      }
      setError(defaultErrorMessage)
    } finally {
      if (requestId !== latestRequestIdRef.current) {
        return
      }
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [outletFilter])

  return {
    items,
    loading,
    error,
    outletFilter,
    setOutletFilter,
    loadData,
  }
}

