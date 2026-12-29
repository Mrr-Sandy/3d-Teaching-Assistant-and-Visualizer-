import { createContext, useContext } from 'react'

export const NextTopicContext = createContext<(() => void) | undefined>(undefined)
export const useNextTopic = () => useContext(NextTopicContext)
