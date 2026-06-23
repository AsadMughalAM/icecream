import { createContext, useContext } from 'react'

/** Shared ref to the live IceCreamScene instance. */
export const SceneCtx = createContext(null)

/** Access the scene instance ref from any section. */
export const useScene = () => useContext(SceneCtx)
