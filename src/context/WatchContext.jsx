// import { createContext, useContext,useState } from "react";
// import { initialWatchItems } from '../data/initialWatchItems'



// const WatchContext=createContext()

// export function WatchProvider({ children }) {
//     const [watchItems, setWatchItems]=useState(initialWatchItems)

    
//     const addItem=(newItem)=>{
//         const itemWithId = {
//       ...newItem,
//       id: Date.now(),
//     }

//     setWatchItems((prev) => [...prev, itemWithId])
//     }


//     const updateItem = (updatedItem) => {
//     setWatchItems((prev) =>
//       prev.map((item) =>
//         item.id === updatedItem.id ? updatedItem : item
//       )
//     )
//   }  
//     const deleteItem = (id) => {
//   setWatchItems((prev) =>
//     prev.filter((item) => item.id !== Number(id))
//   )
// }
//     const getItemById=(id)=>{
//         return watchItems.find((item)=>item.id===Number(id))
//     }

//     return(
//         <WatchContext.Provider
//         value={{
//              watchItems,
//              addItem,
//              updateItem,
//              deleteItem,
//              getItemById,
//         }}
//         >{children}</WatchContext.Provider>
//     )

// }

// export function useWatch(){
//     return useContext(WatchContext)
// }


// import { createContext, useContext, useEffect, useState } from 'react'

// const WatchContext = createContext()

// const API_URL = 'http://localhost:3001/api'

// export function WatchProvider({ children }) {
//   const [watchItems, setWatchItems] = useState([])
//   const [currentPage, setCurrentPage] = useState(1)
//   const [totalPages, setTotalPages] = useState(1)
//   const [totalItems, setTotalItems] = useState(0)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')

//   const fetchWatchItems = async (page = 1, limit = 4) => {
//     try {
//       setLoading(true)
//       setError('')

//       const response = await fetch(
//         `${API_URL}/watch-items?page=${page}&limit=${limit}`
//       )

//       if (!response.ok) {
//         throw new Error('Failed to fetch watch items')
//       }

//       const data = await response.json()

//       setWatchItems(data.data)
//       setCurrentPage(data.page)
//       setTotalPages(data.totalPages)
//       setTotalItems(data.totalItems)
//     } catch (err) {
//       setError(err.message)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const getItemById = async (id) => {
//     const response = await fetch(`${API_URL}/watch-items/${id}`)

//     if (!response.ok) {
//       throw new Error('Failed to fetch item')
//     }

//     return await response.json()
//   }

//   const addItem = async (newItem) => {
//     const response = await fetch(`${API_URL}/watch-items`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(newItem),
//     })

//     if (!response.ok) {
//       const errorData = await response.json()
//       throw new Error(errorData.message || 'Failed to add item')
//     }

//     await fetchWatchItems(currentPage)
//   }

//   const updateItem = async (id, updatedItem) => {
//     const response = await fetch(`${API_URL}/watch-items/${id}`, {
//       method: 'PUT',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(updatedItem),
//     })

//     if (!response.ok) {
//       const errorData = await response.json()
//       throw new Error(errorData.message || 'Failed to update item')
//     }

//     await fetchWatchItems(currentPage)
//   }

//   const deleteItem = async (id) => {
//     const response = await fetch(`${API_URL}/watch-items/${id}`, {
//       method: 'DELETE',
//     })

//     if (!response.ok) {
//       const errorData = await response.json()
//       throw new Error(errorData.message || 'Failed to delete item')
//     }

//     const newPage = watchItems.length === 1 && currentPage > 1
//       ? currentPage - 1
//       : currentPage

//     await fetchWatchItems(newPage)
//   }

//   useEffect(() => {
//     fetchWatchItems(1)
//   }, [])

//   return (
//     <WatchContext.Provider
//       value={{
//         watchItems,
//         currentPage,
//         totalPages,
//         totalItems,
//         loading,
//         error,
//         fetchWatchItems,
//         getItemById,
//         addItem,
//         updateItem,
//         deleteItem,
//       }}
//     >
//       {children}
//     </WatchContext.Provider>
//   )
// }

// export function useWatch() {
//   return useContext(WatchContext)
// }

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { io } from 'socket.io-client'

const WatchContext = createContext()

const API_URL = 'http://localhost:3001/api'

export function WatchProvider({ children }) {
  const [watchItems, setWatchItems] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  //add this part for offline view, delete if does not work
  const [isOnline, setIsOnline] = useState(true)

const saveItemsToLocalStorage = (items) => {
  localStorage.setItem('offlineWatchItems', JSON.stringify(items))
}

const getItemsFromLocalStorage = () => {
  const savedItems = localStorage.getItem('offlineWatchItems')
  return savedItems ? JSON.parse(savedItems) : []
}

//queue state 
const [pendingOperations, setPendingOperations] = useState(() => {
  const saved = localStorage.getItem('pendingWatchOperations')
  return saved ? JSON.parse(saved) : []
})

const savePendingOperations = (operations) => {
  localStorage.setItem('pendingWatchOperations', JSON.stringify(operations))
  setPendingOperations(operations)
}

const getNextTempId = () => {
  return `temp-${Date.now()}`
}

const checkServerHealth = useCallback(async () => {
  try {
    const response = await fetch(`${API_URL}/health`)
    return response.ok
  } catch {
    return false
  }
}, [])
// ^
  
  // const fetchWatchItems = useCallback(async (page = 1, limit = 4) => {
  //   try {
  //     setLoading(true)
  //     setError('')

  //     const response = await fetch(
  //       `${API_URL}/watch-items?page=${page}&limit=${limit}`
  //     )

  //     if (!response.ok) {
  //       throw new Error('Failed to fetch watch items')
  //     }

  //     const data = await response.json()

  //     setWatchItems(data.data)
  //     setCurrentPage(data.page)
  //     setTotalPages(data.totalPages)
  //     setTotalItems(data.totalItems)
  //   } catch (err) {
  //     setError(err.message)
  //   } finally {
  //     setLoading(false)
  //   }
  // }, [])

  
  //offline
  const fetchAllWatchItems = useCallback(async () => {
  const response = await fetch(`${API_URL}/watch-items/all`)

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || 'Failed to fetch all watch items')
  }

  const data = await response.json()
  saveItemsToLocalStorage(data.data)
  return data.data
}, [])


  //offline handle
  const fetchWatchItems = useCallback(async (page = 1, limit = 4) => {
  try {
    setLoading(true)
    setError('')

    const response = await fetch(
      `${API_URL}/watch-items?page=${page}&limit=${limit}`
    )

    if (!response.ok) {
      throw new Error('Failed to fetch watch items')
    }

    const data = await response.json()

    setWatchItems(data.data)
    setCurrentPage(data.page)
    setTotalPages(data.totalPages)
    setTotalItems(data.totalItems)
    setIsOnline(true)

    const allItems = await fetchAllWatchItems()
    saveItemsToLocalStorage(allItems)
  } catch (err) {
    const savedItems = getItemsFromLocalStorage()

    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedItems = savedItems.slice(startIndex, endIndex)

    setWatchItems(paginatedItems)
    setCurrentPage(page)
    setTotalPages(Math.ceil(savedItems.length / limit) || 1)
    setTotalItems(savedItems.length)
    setIsOnline(false)
    //setError(savedItems.length ? 'Showing offline data' : 'Failed to fetch')
    setError(savedItems.length ? '' : 'Failed to fetch')
  } finally {
    setLoading(false)
  }
}, [fetchAllWatchItems])

//old
  // const getItemById = useCallback(async (id) => {
  //   const response = await fetch(`${API_URL}/watch-items/${id}`)

  //   if (!response.ok) {
  //     const errorData = await response.json().catch(() => ({}))
  //     throw new Error(errorData.message || 'Failed to fetch item')
  //   }

  //   return await response.json()
  // }, [])

  const getItemById = useCallback(async (id) => {
  try {
    const response = await fetch(`${API_URL}/watch-items/${id}`)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || 'Failed to fetch item')
    }

    return await response.json()
  } catch (err) {
    const localItems = getItemsFromLocalStorage()
    const localItem = localItems.find((item) => String(item.id) === String(id))

    if (localItem) {
      return localItem
    }

    throw new Error('Item not found')
  }
}, [])

  // const addItem = useCallback(async (newItem) => {
  //   const response = await fetch(`${API_URL}/watch-items`, {
  //     method: 'POST',
  //     headers: {
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify(newItem),
  //   })

  //   if (!response.ok) {
  //     const errorData = await response.json().catch(() => ({}))
  //     throw new Error(errorData.message || 'Failed to add item')
  //   }

  //   await fetchWatchItems(currentPage)
  // }, [currentPage, fetchWatchItems])


  //this should work for add offline(I hope) :)
  const addItem = useCallback(async (newItem) => {
  try {
    const response = await fetch(`${API_URL}/watch-items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newItem),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || 'Failed to add item')
    }

    await fetchWatchItems(currentPage)

    await fetchAllWatchItems()
  } catch (err) {
    const localItems = getItemsFromLocalStorage()

    const offlineItem = {
      ...newItem,
      id: getNextTempId(),
      offline: true,
    }

    const updatedLocalItems = [...localItems, offlineItem]
    saveItemsToLocalStorage(updatedLocalItems)

    const updatedOperations = [
      ...pendingOperations,
      {
        type: 'create',
        payload: newItem,
      },
    ]
    savePendingOperations(updatedOperations)

    const startIndex = (currentPage - 1) * 4
    const endIndex = startIndex + 4

    setWatchItems(updatedLocalItems.slice(startIndex, endIndex))
    setTotalItems(updatedLocalItems.length)
    setTotalPages(Math.ceil(updatedLocalItems.length / 4))
    setIsOnline(false)
  }
}, [currentPage, fetchWatchItems, fetchAllWatchItems, pendingOperations])


//sync 
// const syncPendingOperations = useCallback(async () => {
//   if (pendingOperations.length === 0) {
//     console.log('No pending operations to sync')
//     return
//   }


//   const serverIsAvailable = await checkServerHealth()
//   console.log('Server available for sync:', serverIsAvailable)
//   console.log('Pending operations:', pendingOperations)

//   if (!serverIsAvailable) return

//   try {
//     for (const operation of pendingOperations) {
//       console.log('Syncing operation:', operation)
//       if (operation.type === 'create') {
//         const response = await fetch(`${API_URL}/watch-items`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify(operation.payload),
//         })

//         if (!response.ok) {
//           const errorData = await response.json().catch(() => ({}))
//           throw new Error(errorData.message || 'Failed to sync create operation')
//         }

//         const createdItem = await response.json()
//         console.log('Created on server:', createdItem)
//       }
//     }


//     console.log('Clearing pending operations')
//     savePendingOperations([])
//     await fetchWatchItems(currentPage)
//   } catch (err) {
//     console.error('Sync failed:', err.message)
//   }
// }, [pendingOperations, checkServerHealth, currentPage, fetchWatchItems])

const syncPendingOperations = useCallback(async () => {
  if (pendingOperations.length === 0) return

  const serverIsAvailable = await checkServerHealth()
  if (!serverIsAvailable) return

  const remainingOperations = []

  try {
    for (const operation of pendingOperations) {
      if (operation.type === 'create') {
        const response = await fetch(`${API_URL}/watch-items`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(operation.payload),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))

          if (
            errorData.message === 'An item with the same title and type already exists'
          ) {
            console.log('Skipping duplicate create operation:', operation)
            continue
          }

          remainingOperations.push(operation)
          continue
        }
      
      }

      if (operation.type === 'update') {
  const response = await fetch(`${API_URL}/watch-items/${operation.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(operation.payload),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))

    if (errorData.message === 'Item not found') {
      continue
    }

    remainingOperations.push(operation)
    continue
  }
}
       if (operation.type === 'delete') {
        const response = await fetch(`${API_URL}/watch-items/${operation.id}`, {
          method: 'DELETE',
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))

          if (errorData.message === 'Item not found') {
            continue
          }

          remainingOperations.push(operation)
          continue
        }
      }
    }

    savePendingOperations(remainingOperations)
    await fetchWatchItems(currentPage)
    await fetchAllWatchItems()
  } catch (err) {
    console.error('Sync failed:', err.message)
  }
}, [
  pendingOperations,
  checkServerHealth,
  currentPage,
  fetchWatchItems,
  fetchAllWatchItems,
])
const updateItem = useCallback(async (id, updatedItem) => {
  try {
    const response = await fetch(`${API_URL}/watch-items/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updatedItem),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || 'Failed to update item')
    }

    await fetchWatchItems(currentPage)
    await fetchAllWatchItems()
  } catch (err) {
    const localItems = getItemsFromLocalStorage()

    const updatedLocalItems = localItems.map((item) =>
      String(item.id) === String(id)
        ? { ...item, ...updatedItem, offline: true }
        : item
    )

    saveItemsToLocalStorage(updatedLocalItems)

    const existingItem = localItems.find(
      (item) => String(item.id) === String(id)
    )

    let updatedOperations = [...pendingOperations]

    if (existingItem) {
      if (String(existingItem.id).startsWith('temp-')) {
        updatedOperations = updatedOperations.map((operation) => {
          if (
            operation.type === 'create' &&
            operation.payload.title === existingItem.title &&
            operation.payload.type === existingItem.type
          ) {
            return {
              ...operation,
              payload: {
                ...operation.payload,
                ...updatedItem,
              },
            }
          }

          return operation
        })
      } else {
        const existingUpdateIndex = updatedOperations.findIndex(
          (operation) =>
            operation.type === 'update' &&
            String(operation.id) === String(id)
        )

        if (existingUpdateIndex !== -1) {
          updatedOperations[existingUpdateIndex] = {
            ...updatedOperations[existingUpdateIndex],
            payload: {
              ...updatedOperations[existingUpdateIndex].payload,
              ...updatedItem,
            },
          }
        } else {
          updatedOperations.push({
            type: 'update',
            id,
            payload: updatedItem,
          })
        }
      }
    }

    savePendingOperations(updatedOperations)

    const startIndex = (currentPage - 1) * 4
    const endIndex = startIndex + 4

    setWatchItems(updatedLocalItems.slice(startIndex, endIndex))
    setTotalItems(updatedLocalItems.length)
    setTotalPages(Math.ceil(updatedLocalItems.length / 4) || 1)
    setIsOnline(false)
  }
}, [
  currentPage,
  fetchWatchItems,
  fetchAllWatchItems,
  pendingOperations,
])

//old
  // const updateItem = useCallback(async (id, updatedItem) => {
  //   const response = await fetch(`${API_URL}/watch-items/${id}`, {
  //     method: 'PUT',
  //     headers: {
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify(updatedItem),
  //   })

  //   if (!response.ok) {
  //     const errorData = await response.json().catch(() => ({}))
  //     throw new Error(errorData.message || 'Failed to update item')
  //   }

  //   await fetchWatchItems(currentPage)
  // }, [currentPage, fetchWatchItems])


  // const fetchAllWatchItems = useCallback(async () => {
  //   const response = await fetch(`${API_URL}/watch-items/all`)

  //   if (!response.ok) {
  //     const errorData = await response.json().catch(() => ({}))
  //     throw new Error(errorData.message || 'Failed to fetch all watch items')
  //   }

  //   const data = await response.json()
  //   return data.data
  // }, [])


  //better version but not delete in case the next one does not work
//   const deleteItem = useCallback(async (id) => {
//   const itemToDelete = watchItems.find((item) => item.id === id)

//   const response = await fetch(`${API_URL}/watch-items/${id}`, {
//     method: 'DELETE',
//   })

//   if (!response.ok) {
//     const errorData = await response.json().catch(() => ({}))
//     throw new Error(errorData.message || 'Failed to delete item')
//   }

//   if (itemToDelete) {
//     const filteredOperations = pendingOperations.filter((operation) => {
//       if (operation.type !== 'create') return true

//       return !(
//         operation.payload.title === itemToDelete.title &&
//         operation.payload.type === itemToDelete.type
//       )
//     })

//     savePendingOperations(filteredOperations)
//   }

//   const newPage =
//     watchItems.length === 1 && currentPage > 1
//       ? currentPage - 1
//       : currentPage

//   await fetchWatchItems(newPage)
//   await fetchAllWatchItems()
// }, [
//   watchItems,
//   currentPage,
//   fetchWatchItems,
//   fetchAllWatchItems,
//   pendingOperations,
// ])

const deleteItem = useCallback(async (id) => {
  const itemToDelete = getItemsFromLocalStorage().find(
    (item) => String(item.id) === String(id)
  )

  try {
    const response = await fetch(`${API_URL}/watch-items/${id}`, {
      method: 'DELETE',
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || 'Failed to delete item')
    }

    if (itemToDelete) {
      const filteredOperations = pendingOperations.filter((operation) => {
        if (operation.type !== 'create') return true

        return !(
          operation.payload.title === itemToDelete.title &&
          operation.payload.type === itemToDelete.type
        )
      })

      savePendingOperations(filteredOperations)
    }

    const newPage =
      watchItems.length === 1 && currentPage > 1
        ? currentPage - 1
        : currentPage

    await fetchWatchItems(newPage)
    await fetchAllWatchItems()
  } catch (err) {
    const localItems = getItemsFromLocalStorage()
    const updatedLocalItems = localItems.filter(
      (item) => String(item.id) !== String(id)
    )

    saveItemsToLocalStorage(updatedLocalItems)

    let updatedOperations = pendingOperations

    if (itemToDelete) {
      if (String(itemToDelete.id).startsWith('temp-')) {
        updatedOperations = pendingOperations.filter((operation) => {
          if (operation.type !== 'create') return true

          return !(
            operation.payload.title === itemToDelete.title &&
            operation.payload.type === itemToDelete.type
          )
        })
      } else {
        updatedOperations = [
          ...pendingOperations,
          {
            type: 'delete',
            id,
          },
        ]
      }
    }

    savePendingOperations(updatedOperations)

    const newPage =
      watchItems.length === 1 && currentPage > 1
        ? currentPage - 1
        : currentPage

    const startIndex = (newPage - 1) * 4
    const endIndex = startIndex + 4

    setWatchItems(updatedLocalItems.slice(startIndex, endIndex))
    setTotalItems(updatedLocalItems.length)
    setTotalPages(Math.ceil(updatedLocalItems.length / 4) || 1)
    setCurrentPage(newPage)
    setIsOnline(false)
  }
}, [
  watchItems,
  currentPage,
  pendingOperations,
  fetchWatchItems,
  fetchAllWatchItems,
])


  // const deleteItem = useCallback(async (id) => {
  //   const response = await fetch(`${API_URL}/watch-items/${id}`, {
  //     method: 'DELETE',
  //   })

  //   if (!response.ok) {
  //     const errorData = await response.json().catch(() => ({}))
  //     throw new Error(errorData.message || 'Failed to delete item')
  //   }

  //   const newPage = watchItems.length === 1 && currentPage > 1
  //     ? currentPage - 1
  //     : currentPage

  //   await fetchWatchItems(newPage)
  // }, [watchItems.length, currentPage, fetchWatchItems])

  // useEffect(() => {
  //   fetchWatchItems(1)
  // }, [fetchWatchItems])


  //I added this for sockets, delete if does not work
  useEffect(() => {
  const socket = io('http://localhost:3001', {
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 3000,
})

  socket.on('connect', () => {
    console.log('Connected to socket server')
  })

  socket.on('watchItemCreated', () => {
    fetchWatchItems(currentPage)
  })

  socket.on('watchItemUpdated', () => {
    fetchWatchItems(currentPage)
  })

  socket.on('watchItemDeleted', () => {
    fetchWatchItems(currentPage)
  })

   socket.on('watchItemsBatchCreated', () => {
    fetchWatchItems(currentPage)
  })

  return () => {
    socket.disconnect()
  }
}, [currentPage, fetchWatchItems])


//here here
useEffect(() => {
  const trySync = async () => {
    const serverIsAvailable = await checkServerHealth()

    if (serverIsAvailable) {
      setIsOnline(true)
      await syncPendingOperations()
    } else {
      setIsOnline(false)
    }
  }

  trySync()

  const interval = setInterval(trySync, 5000)

  return () => clearInterval(interval)
}, [checkServerHealth, syncPendingOperations])

  return (
    <WatchContext.Provider
      value={{
        watchItems,
        currentPage,
        totalPages,
        totalItems,
        loading,
        error,
        isOnline,
        pendingOperations,
        fetchWatchItems,
        fetchAllWatchItems,
        getItemById,
        addItem,
        updateItem,
        deleteItem,
      }}
    >
      {children}
    </WatchContext.Provider>
  )
}

export function useWatch() {
  return useContext(WatchContext)
}