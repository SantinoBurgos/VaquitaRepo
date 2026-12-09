import { useContext } from 'react'
import VaquitaContext from '../context/VaquitaContext.jsx'

export default function useVaquita() {
  return useContext(VaquitaContext)
}